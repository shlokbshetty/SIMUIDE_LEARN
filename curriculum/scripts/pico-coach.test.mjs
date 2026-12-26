import test from 'node:test';
import assert from 'node:assert/strict';
import '../../public/curriculum/preview/pico-coach.js';
import { renderSpeech } from '../../server/services/pico-speech.mjs';
import { createCompilerAppServer } from '../../server/services/compiler-server.mjs';

const { prediction, direction, pronounce, place } = globalThis.PicoCoach;
const wire = { from:'uno:13', to:'r1:1', fromPrompt:'Click Uno D13', toPrompt:'Click r1:1' };

test('Pico addresses the current terminal and distinguishes a mistaken pin', () => {
  assert.match(direction(wire,true,0), /D13.*resistor R1, lead 1/);
  assert.doesNotMatch(direction(wire,false,0), /D13/);
  assert.match(direction(wire,false,0,1,'uno:12'), /Uno pin 12.*R1/);
  assert.match(pronounce('D13, 220Ω, 13.6 mA'), /D 13, 220 ohm, 13.6 milliamps/);
});

test('Pico uses the prediction, unit, and lesson to choose a tip', () => {
  const blink = { id:'m1-l1-blink-external-led', calculate:{unit:'mA'} };
  assert.match(prediction(blink,'0.0136',13.6,false), /milliamps/);
  assert.match(prediction(blink,'20',13.6,false), /high.*LED/);
  assert.match(prediction({id:'m7-l2-timers-interrupts'},'15625',15624,false), /zero/);
  assert.match(prediction(blink,'13.6',13.6,true), /13.6 mA/);
});

test('Pico and the speech bubble fit around both endpoints on phone and laptop', () => {
  for (const [w,h,size,bw,bh] of [[390,490,52,170,115],[930,540,66,206,105],[980,675,66,206,105]]) {
    for (const [a,b] of [[.16,.7],[.4,.1],[.5,.5],[.78,.84],[.9,.4]]) {
      const active = { x:w*a, y:h*b }, other = { x:w*(1-a), y:h*(1-b) };
      const best = place(w,h,active,other,size,bw,bh);
      assert.ok(best);
      for (const [x,y,width,height] of [[best.x,best.y,size,size],[best.bx,best.by,bw,bh]]) {
        assert.ok(x >= 0 && y >= 0 && x+width <= w && y+height <= h);
        for (const pin of [active,other]) {
          const gapX = Math.max(0,x-pin.x,pin.x-x-width);
          const gapY = Math.max(0,y-pin.y,pin.y-y-height);
          assert.ok(Math.hypot(gapX,gapY) >= 32);
        }
      }
    }
  }
});

test('Speech route is offline without a key and serves only audio with a configured provider', async t => {
  const previous = process.env.GEMINI_API_KEY, setting = process.env.PICO_CLOUD_VOICE;
  t.after(() => {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
    if (setting === undefined) delete process.env.PICO_CLOUD_VOICE;
    else process.env.PICO_CLOUD_VOICE = setting;
  });
  delete process.env.GEMINI_API_KEY;
  const server = createCompilerAppServer();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const request = { text:'Click D13.' };
  const url = 'http://127.0.0.1:' + server.address().port + '/api/tutor/speech';
  const response = await fetch(url, { method:'POST', body:JSON.stringify(request), headers:{'Content-Type':'application/json'} });
  assert.equal(response.status,503);
  process.env.GEMINI_API_KEY = 'mock-provider';
  delete process.env.PICO_CLOUD_VOICE;
  const pcm = Buffer.alloc(4800, 1);
  const result = await renderSpeech(request, async (endpoint, opts) => {
    assert.equal(opts.headers['x-goog-api-key'], 'mock-provider');
    assert.ok(!endpoint.includes('mock-provider'));
    assert.match(endpoint, /:generateContent$/);
    const body = JSON.parse(opts.body);
    assert.match(body.contents[0].parts[0].text, /Click D13\./);
    assert.deepEqual(body.generationConfig.responseModalities, ['AUDIO']);
    return {
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: pcm.toString('base64') } }] } }]
      })
    };
  });
  assert.equal(result.status, 200);
  assert.equal(result.wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(result.wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(result.wav.length, 44 + pcm.length);
  assert.equal((await renderSpeech(request, async () => ({ ok: false }))).status, 502);
  assert.equal((await renderSpeech({ text: 'x'.repeat(401) })).status, 400);
});

