// Primary Aria Neural TTS (via local edge-tts) with Gemini TTS & Web Speech fallback.
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { TONES, VOICES } from '../core/voices.mjs';

const execFileAsync = promisify(execFile);
let pending = 0;
let edgeTtsAvailable = null;
const ariaCache = new Map();
const ariaInflight = new Map();

export const speechEnabled = () =>
  process.env.PICO_CLOUD_VOICE !== 'off' && (Boolean(process.env.GEMINI_API_KEY) || edgeTtsAvailable !== false);

export async function renderAriaEdgeSpeech(text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 400) return { status: 400 };
  if (process.env.PICO_CLOUD_VOICE === 'off' || edgeTtsAvailable === false) return null;
  const clean = text.trim();
  const voice = process.env.PICO_ARIA_VOICE || 'en-US-AriaNeural';
  const cacheKey = `${voice}:${clean}`;
  const cached = ariaCache.get(cacheKey);
  if (cached) return { status: 200, audio: cached, contentType: 'audio/mpeg' };
  if (ariaInflight.has(cacheKey)) return ariaInflight.get(cacheKey);
  if (pending >= 8) return { status: 429 };

  const task = (async () => {
    pending++;
    const dir = await mkdtemp(join(tmpdir(), 'simuide-aria-'));
    const out = join(dir, 'pico.mp3');
    try {
      await execFileAsync(
        process.env.PYTHON || 'python',
        ['-m', 'edge_tts', '--voice', voice, '--text', clean, '--write-media', out],
        { timeout: 9000, windowsHide: true }
      );
      const mp3 = await readFile(out);
      if (!mp3 || mp3.length === 0) return null;
      edgeTtsAvailable = true;
      if (ariaCache.size >= 300) ariaCache.delete(ariaCache.keys().next().value);
      ariaCache.set(cacheKey, mp3);
      return { status: 200, audio: mp3, contentType: 'audio/mpeg' };
    } catch (err) {
      if (err && (err.code === 'ENOENT' || /No module named edge_tts/i.test(String(err.stderr || err.message || '')))) {
        edgeTtsAvailable = false;
      }
      return null;
    } finally {
      pending--;
      ariaInflight.delete(cacheKey);
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  })();
  ariaInflight.set(cacheKey, task);
  return task;
}

/** Wrap raw 16-bit signed little-endian PCM in a 44-byte RIFF/WAVE header. */
export function pcm16ToWav(pcmBuffer, sampleRate = 24000, channels = 1) {
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function parseSampleRate(mimeType) {
  const m = /rate=(\d+)/i.exec(String(mimeType || ''));
  const parsed = m ? Number(m[1]) : 24000;
  return Number.isFinite(parsed) && parsed >= 8000 && parsed <= 96000 ? parsed : 24000;
}

export async function renderSpeech(input, send = fetch) {
  const text = input?.text;
  if (typeof text !== 'string' || !text.trim() || text.length > 400) return { status: 400 };
  if (!speechEnabled()) return { status: 503 };
  if (pending >= 3) return { status: 429 };
  // Only known values reach the prompt.
  const style = (TONES[input.tone] ?? TONES.warm).style;
  const voiceName = VOICES.includes(input.voice) ? input.voice : process.env.GEMINI_TTS_VOICE || VOICES[0];
  pending++;
  const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  try {
    const response = await send(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(6000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${style} as an electronics tutor, pronouncing pin numbers carefully: ${text.trim()}`
          }]
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } }
          }
        }
      })
    });
    if (!response.ok) return { status: 502 };
    const data = await response.json();
    const inlinePart = data.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
    const clip = inlinePart?.inlineData || data.steps?.filter((step) => step.type === 'model_output')
      .flatMap((step) => step.content || []).find((part) => part.type === 'audio');
    if (!clip?.data) return { status: 502 };
    const raw = Buffer.from(clip.data, 'base64');
    if (raw.length >= 12 && raw.toString('ascii', 0, 4) === 'RIFF' && raw.toString('ascii', 8, 12) === 'WAVE') {
      return { status: 200, wav: raw };
    }
    const mime = String(clip.mimeType || '');
    if (raw.length > 0 && (!mime || /pcm|l16/i.test(mime))) {
      return { status: 200, wav: pcm16ToWav(raw, parseSampleRate(mime), 1) };
    }
    return { status: 502 };
  } catch {
    return { status: 502 };
  } finally {
    pending--;
  }
}

export async function sendSpeech(res, body) {
  const aria = await renderAriaEdgeSpeech(body?.text);
  if (aria?.status === 200 && aria.audio) {
    res.writeHead(200, { 'Content-Type': aria.contentType, 'Cache-Control': 'no-store' });
    res.end(aria.audio);
    return;
  }
  const { status, wav } = await renderSpeech(body);
  res.writeHead(status, { 'Content-Type': wav ? 'audio/wav' : 'text/plain', 'Cache-Control': 'no-store' });
  res.end(wav);
}
