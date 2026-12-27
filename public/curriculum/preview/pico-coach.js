// The simulator validates pins and answers. Pico presents the current instruction.
(() => {
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n,hi));

  function name(ref, prompt = '') {
    const [part, pin] = ref.split(':');
    const label = prompt.replace(/^(click|select|tap)\s+/i,'').replace(/\s*\([^)]*:[^)]*\)$/,'');
    if (label && !label.includes(':') && !/^uno GND/i.test(label)) return label;
    if (/^r\d+$/.test(part)) return 'resistor ' + part.toUpperCase() + ', lead ' + pin;
    if (/^led/i.test(part)) return part.replace(/^led/i,'LED ') + (pin === 'A' ? ', the positive leg' : pin === 'C' ? ', the short leg' : ', ' + pin);
    if (part === 'uno') return /^GND/.test(pin) ? 'Uno ground ' + (pin.split('.')[1] || '') : 'Uno pin ' + pin;
    return label || part + ' pin ' + pin;
  }

  function pronounce(text) {
    return text.replace(/\x60/g,'').replace(/Ω/g,' ohm').replace(/\bGND\.?(\d*)/gi,'ground $1')
      .replace(/\b([DR])(\d+)\b/g,'$1 $2').replace(/\bLED\b/g,'L E D')
      .replace(/(\d)\s*mA\b/g,'$1 milliamps').replace(/(\d)\s*V\b/g,'$1 volts')
      .replace(/\(\+\)/g,'positive').replace(/\([−-]\)/g,'negative')
      .replace(/\b3V3\b/g,'3 point 3 volts').replace(/\s+/g,' ').trim();
  }

  function direction(step, from, index, tries=0, hit='') {
    const source = name(step.from,step.fromPrompt), end = name(step.to,step.toPrompt);
    if (tries) return (hit ? 'That’s ' + name(hit) + '. ' : 'A little closer. ') +
      (tries > 1 ? 'Click the center of the bright ring on ' : 'Try ') + (from ? source : end) + '.';
    if (!from) return 'Now connect it to ' + end + '.';
    return (index ? 'Next, start at ' : 'Start at ') + source + '. Then go to ' + end + '.';
  }

  const predictionTips = {
    'm0-l1': 'Count one connected strip. Stop at the center gap.',
    'm0-l2': 'With the button closed, subtract the LED drop before using Ohm’s law.',
    'm0-l3': 'Add both series resistances before dividing the remaining voltage.',
    'm1-l1': 'Subtract the voltage across the LED before dividing by the resistance.',
    'm1-l2': 'Add the time spent in each color once, including yellow.',
    'm1-l3': 'Multiply one LED’s on time by the number of LEDs in a single pass.',
    'm2-l1': 'Follow the closed switch from D2 to ground. The pull-up is weak.',
    'm2-l2': 'Add the duration to the starting timestamp. Keep both in milliseconds.',
    'm2-l3': 'Count both the slow phase and the walk phase.',
    'm3-l1': 'Multiply the fraction of the supply voltage by 1023, then round.',
    'm3-l2': 'Divide the PWM value by 255 and convert that fraction to a percentage.',
    'm3-l3': 'Subtract the lower switching threshold from the upper one.',
    'm4-l1': 'Divide the milliseconds in one second by the frequency.',
    'm4-l2': 'Map the midpoint of the input to the midpoint of the servo travel.',
    'm4-l3': 'The echo travels out and back. Divide the pulse length in microseconds by 58.',
    'm5-l1': 'Multiply the Celsius value by nine fifths, then add 32.',
    'm5-l2': 'Count all columns in both display rows.',
    'm5-l3': 'Multiply width by height, then divide by eight pixels per byte.',
    'm6-l1': 'Each beep includes the quiet interval. Multiply the rate by the duration.',
    'm6-l2': 'Each position has ten choices, including leading zeroes. Multiply the choices.',
    'm6-l3': 'Use the LED branch voltage with the relay contact closed.',
    'm7-l1': 'Each left shift doubles the original value. Start at one.',
    'm7-l2': 'The timer starts at zero. Subtract one from the ticks per second.',
    'm7-l3': 'Divide one billion nanoseconds by the number of clock cycles per second.',
    'm8-l1': 'Use the ESP32’s 3.3 volt supply. Subtract the LED drop before dividing.',
    'm8-l2': 'Multiply the supply by the lower resistance divided by the total resistance.',
    'm8-l3': 'There are two to the power of twelve levels. The first one is zero.',
    'm9-l1': 'Use the default gateway of the ESP32 access point, written as four numbers separated by dots.',
    'm9-l2': 'Multiply width by height, then multiply by the number of bytes per pixel.',
    'm9-l3': 'Divide the seconds in one minute by the interval between messages.'
  };

  function prediction(lesson, raw, expected, correct) {
    const key = lesson.id.split('-').slice(0,2).join('-');
    const unit = lesson.calculate?.unit || '';
    if (correct) return 'Yes, ' + raw + (unit ? ' ' + unit : '') + ' fits. Now test your prediction on the circuit.';
    const tip = predictionTips[key] || 'Review the formula in Theory, then try again.';
    if (typeof expected !== 'number') return tip;
    const high = Number(raw) > expected;
    const feedback = high ? 'That estimate is high. ' : 'That estimate is low. ';
    if (unit === 'mA' && !high && Number(raw) > 0 && Number(raw) < expected / 100) {
      return feedback + 'You may have calculated amps. Multiply by a thousand to get milliamps.';
    }
    return feedback + tip;
  }

  // Choose a nearby perch with room for the caption, both pin labels and the wire.
  function place(width,height,target,partner,size,bw,bh) {
    const m = 8;
    let best;
    for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]) {
      const x = clamp(target.x+dx*90-size/2,m,width-size-m);
      const y = clamp(target.y+dy*108-size/2,m,height-size-m);
      for (const side of ['left','right','above','below']) {
        const horizontal = side === 'left' || side === 'right';
        const bx = horizontal ? (side === 'left' ? x-bw-8 : x+size+8) : clamp(x+(size-bw)/2,m,width-bw-m);
        const by = horizontal ? clamp(y+(size-bh)/2,m,height-bh-m) : (side === 'above' ? y-bh-8 : y+size+8);
        if (bx<m || by<m || bx+bw>width-m || by+bh>height-m) continue;
        let cost = Math.abs(dy)*8 + (horizontal ? 0 : 7);
        for (const [left,top,w,h] of [[x,y,size,size],[bx,by,bw,bh]]) {
          for (const pin of [target,partner]) {
            const gx = Math.max(0,left-pin.x,pin.x-left-w), gy = Math.max(0,top-pin.y,pin.y-top-h);
            if (gx<47 && gy<62) cost += 250;
            if (Math.hypot(gx,gy)<36) cost += 10000;
          }
          for (const t of [.25,.5,.75]) {
            const px = target.x + (partner.x-target.x)*t, py = target.y + (partner.y-target.y)*t - 55*t*(1-t);
            if (px>=left && px<=left+w && py>=top && py<=top+h) cost += 40;
          }
        }
        if (!best || cost<best.cost) best = {x,y,bx,by,side,cost};
      }
    }
    return best;
  }

  function makeVoice(button,replay,box,status) {
    let enabled = localStorage.getItem('simuide-pico-voice') !== 'off';
    let last = '', sequence = 0, cloud = true, request, audio, utterance, timer, retryAfter = 0;
    const synth = window.speechSynthesis;
    const clipCache = new Map();
    const inflightClips = new Map();
    async function fetchAriaBlob(spokenText, signal) {
      const key = pronounce(spokenText).slice(0,400);
      if (!key) return null;
      if (clipCache.has(key)) return clipCache.get(key);
      if (inflightClips.has(key) && !signal) return inflightClips.get(key);
      const req = (async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
          const result = await fetch('/api/tutor/speech',{
            method:'POST',headers:{'content-type':'application/json'},
            body:JSON.stringify({text:key}),signal
          });
          if (result.status === 429 && attempt === 0) {
            await new Promise(r => setTimeout(r, 250));
            continue;
          }
          if (!result.ok) {
            const err = new Error('Voice unavailable');
            err.status = result.status;
            throw err;
          }
          const blob = await result.blob();
          if (clipCache.size >= 40) clipCache.delete(clipCache.keys().next().value);
          clipCache.set(key, blob);
          return blob;
        }
        throw new Error('Voice unavailable');
      })();
      if (!signal) inflightClips.set(key, req);
      try { return await req; } finally { inflightClips.delete(key); }
    }
    function prefetch(text) {
      if (!enabled || !cloud || !text) return;
      const key = pronounce(text).slice(0,400);
      if (!key || clipCache.has(key) || inflightClips.has(key)) return;
      fetchAriaBlob(text).catch(() => {});
    }
    function paint(label) {
      button.setAttribute('aria-pressed',String(enabled));
      button.title = enabled ? 'Mute Pico' : 'Unmute Pico';
      button.setAttribute('aria-label',button.title);
      status.textContent = label || (enabled ? 'Voice on' : 'Muted');
      replay.disabled = !last;
    }
    function stop() {
      sequence++;
      clearTimeout(timer);
      request?.abort();
      if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); audio = null; }
      if (utterance) { utterance = null; synth?.cancel(); }
      box.classList.remove('speaking');
      paint();
    }
    function speak(text) {
      stop();
      last = text;
      paint();
      if (!enabled || !text || document.hidden) return;
      const ticket = sequence;
      const current = () => sequence === ticket;
      const started = () => {
        if (!current()) return;
        clearTimeout(timer);
        box.classList.add('speaking');
        paint('Speaking');
      };
      const done = () => { if (current()) stop(); };
      const blocked = () => { if (current()) { stop(); paint('Tap replay'); } };
      function local() {
        if (!current()) return;
        if (!synth || !window.SpeechSynthesisUtterance) { paint('No voice'); return; }
        const line = new SpeechSynthesisUtterance(pronounce(text));
        applyFemaleVoice(line, synth, 'en-US');
        line.onstart = started;
        line.onend = done;
        line.onerror = blocked;
        utterance = line;
        timer = setTimeout(blocked,3500);
        try { synth.speak(line); } catch { blocked(); }
      }
      // Never let a delayed cloud response speak over the next instruction.
      async function remote() {
        const controller = new AbortController();
        request = controller;
        const timeout = setTimeout(() => controller.abort(),9000);
        try {
          const wav = await fetchAriaBlob(text, controller.signal);
          if (!current()) return;
          audio = new Audio(URL.createObjectURL(wav));
          audio.onplaying = started;
          audio.onended = done;
          await audio.play();
          if (current()) audio.onerror = blocked;
        } catch (err) {
          if (!current()) return;
          if (err?.status === 503) retryAfter = Date.now()+1500;
          if (audio) { URL.revokeObjectURL(audio.src); audio = null; }
          local();
        } finally { clearTimeout(timeout); }
      }
      if (cloud && Date.now() > retryAfter) { paint('Loading'); remote(); }
      else local();
    }
    function repeat() {
      enabled = true;
      localStorage.setItem('simuide-pico-voice','on');
      speak(last);
    }
    button.addEventListener('click',() => {
      enabled = !enabled;
      localStorage.setItem('simuide-pico-voice',enabled ? 'on' : 'off');
      if (enabled) speak(last);
      else stop();
    });
    replay.addEventListener('click',repeat);
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',() => { if (document.hidden) stop(); });
    paint();
    return {stop,speak,prefetch,repeat,setCloud(value) { cloud = value; },remember(text) { last = text; paint(); }};
  }

  function mount() {
    const get = id => document.getElementById(id);
    const board = get('canvasBoard'), box = get('companion'), face = get('pet').querySelector('.pico');
    const bubble = box.querySelector('.companion-bubble'), caption = get('petText');
    const voice = makeVoice(get('picoSound'),get('picoRepeat'),box,get('picoVoiceState'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let current = '', tries = 0, original = '', moving, reason = '';
    get('picoWhy').addEventListener('click', () => {
      if (reason) {
        Pico.react(face,'talk');
        voice.speak(reason);
      }
    });
    function tell(text,mood) {
      caption.textContent = text;
      Pico.react(face,mood);
      voice.speak(text);
    }
    function follow({step,index,from,target,partner}) {
      const key = index + (from ? ':from' : ':to');
      const changed = key !== current;
      reason = step.why;
      get('picoWhy').title = reason || 'Why this wire?';
      box.classList.add('following');
      if (changed) {
        current = key;
        tries = 0;
        tell(direction(step,from,index),from && index ? 'pass' : 'talk');
        if (from) voice.prefetch(direction(step,false,index));
        if (reason) voice.prefetch(reason);
      }
      const size = get('pet').offsetWidth;
      const best = place(board.clientWidth,board.clientHeight,target,partner,size,bubble.offsetWidth,bubble.offsetHeight);
      if (!best) return;
      box.style.setProperty('--x',Math.round(best.x)+'px');
      box.style.setProperty('--y',Math.round(best.y)+'px');
      bubble.style.setProperty('--bx',Math.round(best.bx-best.x)+'px');
      bubble.style.setProperty('--by',Math.round(best.by-best.y)+'px');
      bubble.dataset.side = best.side;
      face.style.setProperty('--look-x',(target.x > best.x+size/2 ? 40 : -40)+'px');
      face.style.setProperty('--look-y',clamp((target.y-best.y-size/2)*.5,-35,35)+'px');
      if (changed && !reduced.matches) {
        moving?.cancel();
        const tilt = target.x > best.x+size/2 ? -8 : 8;
        moving = get('pet').animate([
          {transform:'none'}, {transform:'translateY(-13px) rotate('+tilt+'deg)',offset:.43},
          {transform:'translateY(2px) rotate('+(-tilt/3)+'deg)',offset:.81}, {transform:'none'}
        ],{duration:565,easing:'ease-in-out'});
        bubble.animate([{opacity:.25,scale:'.97'},{opacity:1,scale:'1'}],{duration:290,easing:'ease-out'});
      }
    }
    function leave() {
      current = '';
      tries = 0;
      moving?.cancel();
      voice.stop();
      box.classList.remove('following');
      box.style.removeProperty('left');
      box.style.removeProperty('top');
      if (original) caption.textContent = original;
      voice.remember(caption.textContent);
    }
    return {
      follow,leave,voice,tell,
      intro(text) { original = text; voice.remember(text); },
      wrong(step,from,hit) {
        const correction = direction(step,from,0,++tries,hit);
        tell(correction,'fail');
      },
      predict(lesson,raw,expected,ok) {
        const text = prediction(lesson,raw,expected,ok);
        tell(text,ok ? 'pass' : 'think');
        return text;
      }
    };
  }
  const MALE_VOICE_RE = /\b(David|Mark|Guy|Ryan|Andrew|Brian|Christopher|Eric|Roger|Steffan|Daniel|George|Thomas|Oliver|Liam|William|James|Arthur|Ravi|Prabhat|Rishi|Male)\b/i;
  const FEMALE_VOICE_RANKS = [
    [/\bAria\b.*(Natural|Online)/i, 125],
    [/\bAva\b.*(Natural|Online)|AvaMultilingual/i, 118],
    [/\bJenny\b.*(Natural|Online)/i, 116],
    [/\bEmma\b.*(Natural|Online)/i, 114],
    [/\bSonia\b.*(Natural|Online)/i, 110],
    [/\bLibby\b.*(Natural|Online)/i, 108],
    [/\b(Neerja|Natasha|Clara|Molly)\b.*(Natural|Online)/i, 105],
    [/Google UK English Female/i, 95],
    [/Google US English/i, 88],
    [/\b(Samantha|Karen|Victoria|Serena|Allison|Tessa|Moira|Fiona|Veena)\b/i, 80],
    [/(Natural|Online)/i, 65],
    [/\b(Zira|Hazel|Susan|Catherine|Heera)\b/i, 50],
  ];
  function pickFemaleVoice(voices) {
    if (!voices || !voices.length) return null;
    const en = voices.filter(v => /^en([-_]|$)/i.test(v.lang || ''));
    const pool = en.length ? en : voices;
    const nonMale = pool.filter(v => !MALE_VOICE_RE.test(v.name || ''));
    const list = nonMale.length ? nonMale : pool;
    let best = null, bestScore = -1;
    for (const v of list) {
      let score = /^en[-_]US/i.test(v.lang || '') ? 10 : /^en[-_]GB/i.test(v.lang || '') ? 8 : 5;
      for (const [re, pts] of FEMALE_VOICE_RANKS) {
        if (re.test(v.name || '')) { score += pts; break; }
      }
      if (score > bestScore) { bestScore = score; best = v; }
    }
    return best;
  }
  function applyFemaleVoice(utt, synthObj, fallbackLang) {
    const s = synthObj || (typeof window !== 'undefined' ? window.speechSynthesis : null);
    const voices = typeof s?.getVoices === 'function' ? s.getVoices() : [];
    const picked = pickFemaleVoice(voices);
    if (picked) {
      utt.voice = picked;
      utt.lang = picked.lang || fallbackLang || 'en-US';
    } else {
      utt.lang = fallbackLang || 'en-US';
    }
    const natural = picked ? /(Natural|Online|Google|Samantha|Karen|Victoria|Serena)/i.test(picked.name || '') : false;
    utt.rate = natural ? 1.0 : 1.02;
    utt.pitch = natural ? 1.0 : 1.04;
    return picked;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis?.getVoices) {
    window.speechSynthesis.getVoices();
  }
  globalThis.PicoCoach = {mount,place,direction,prediction,pronounce,pickVoice:pickFemaleVoice,applyVoice:applyFemaleVoice};
})();

