// Optional speech rendering for short, verified instructions. The key never
// reaches the browser. Unavailable or slow responses fall back to Web Speech.
const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';
let pending = 0;
export const speechEnabled = () => Boolean(process.env.GEMINI_API_KEY) && process.env.PICO_CLOUD_VOICE !== 'off';

export async function renderSpeech(input, send = fetch) {
  const text = input?.text;
  if (typeof text !== 'string' || !text.trim() || text.length > 400) return { status: 400 };
  if (!speechEnabled()) return { status: 503 };
  if (pending >= 3) return { status: 429 };
  pending++;
  try {
    const response = await send(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(4500),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        model: process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts',
        input: [{ type: 'user_input', content: [{
          type: 'text', text: text.trim(),
          annotations: [{ type: 'speech_metadata', style: 'Warm, clear electronics tutor. Speak naturally and pronounce each pin number carefully.' }]
        }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: 'Kore' }] }
      })
    });
    if (!response.ok) return { status: 502 };
    const data = await response.json();
    const clip = data.steps?.filter(step => step.type === 'model_output')
      .flatMap(step => step.content || []).find(part => part.type === 'audio');
    if (!clip?.data) return { status: 502 };
    const wav = Buffer.from(clip.data, 'base64');
    if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') return { status: 502 };
    return { status: 200, wav };
  } catch {
    return { status: 502 };
  } finally {
    pending--;
  }
}

export async function sendSpeech(res, body) {
  const { status, wav } = await renderSpeech(body);
  res.writeHead(status, { 'Content-Type': wav ? 'audio/wav' : 'text/plain', 'Cache-Control': 'no-store' });
  res.end(wav);
}

