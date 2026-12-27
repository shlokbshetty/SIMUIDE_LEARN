// React Bits Liquid Drag, adapted for SimuIDE's static hardware practice card.
// Copyright (c) 2026 David Haz. See vendor/REACT-BITS-LICENSE.txt.
// https://github.com/DavidHDev/react-bits/blob/7b3b7c299dcb84a213443be19245cbdf9df617a4/src/content/Components/LiquidDrag/LiquidDrag.jsx
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;
uniform sampler2D photoA, photoB;
uniform float progress, velocity, pointerY;
const vec3 effects = vec3(1.0, 0.72, 0.92);

float bell(float x) { return exp(-x * x); }

vec3 slide(vec2 p, float offset, sampler2D photo, float split) {
  p.x += offset * mix(0.20, 0.28, p.y);
  vec2 spread = vec2(split, 0.0);
  return vec3(texture(photo, p - spread).r, texture(photo, p).g, texture(photo, p + spread).b);
}

void main() {
  float amount = smoothstep(0.0, 0.18, min(progress, 1.0 - progress));
  float speed = clamp(velocity, -3.0, 3.0);
  float y = uv.y - pointerY;
  float bow = bell(y * 3.45);
  float curl = cos(uv.y * 6.28 - 0.45) * 0.017;
  float edge = 1.125 - 1.25 * progress + amount * (curl + 0.035 * speed - 0.185 * tanh(speed * 0.62) * bow);
  float d = uv.x - edge;
  float w = 1.0 + 0.08 * sin(uv.y * 5.4 - progress * 4.0) - 0.16 * bow;
  float x = d / w;
  float lens = bell(x * (14.0 + 2.0 * bow));
  float band = bell(x * 6.2);
  vec2 p = uv;
  p.x += (x * 1.22 * lens - 0.004 * sin(x * 48.0) * band + 0.012 * speed * band) * amount * effects.x;
  p.y += (y * 0.023 * lens + 0.013 * sin(uv.y * 7.5 + x * 21.0) * band) * amount * effects.x;
  float split = (0.006 * lens + 0.0018 * band) * effects.y * amount;
  float mixEdge = smoothstep(-0.014, 0.014, d);
  vec3 color;
  if (mixEdge < 1.0) color = slide(p, progress, photoA, split);
  if (mixEdge > 0.0) {
    vec3 other = slide(p, progress - 1.0, photoB, split);
    color = mixEdge == 1.0 ? other : mix(color, other, mixEdge);
  }
  float ridge = x + 0.023 * cos(uv.y * 6.28) + 0.008 + 0.008 * sin(uv.y * 14.0);
  float glint = smoothstep(-1.25, 1.25, speed);
  float gleam = 0.19 * bell(ridge * 63.0) + 0.095 * bell(ridge * 34.0);
  gleam += mix(0.23, 0.035, glint) * bell((ridge + 0.083) * 90.0);
  gleam += mix(0.052, 0.223, glint) * bell((ridge - 0.134) * 92.0);
  gleam += 0.075 * bell((ridge - 0.207) * 52.0) + 0.061 * bell((ridge + 0.174) * 44.0);
  color += amount * effects.z * (gleam * (1.0 - color * 0.62) + 0.13 * band * (0.53 - color));
  fragColor = vec4(color, 1.0);
}`;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
function makeProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  return program;
}

// The lab artwork and heading are painted together. Only the two sides of the
// moving lens need textures, regardless of the number of practice questions.
function makeLens(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = makeProgram(gl);
  if (!program) return null;
  const uniform = name => gl.getUniformLocation(program, name);
  const progress = uniform('progress'), velocity = uniform('velocity'), pointerY = uniform('pointerY');
  const textures = new Map();
  gl.uniform1i(uniform('photoA'), 0);
  gl.uniform1i(uniform('photoB'), 1);

  function bind(photo, unit) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (textures.has(photo)) {
      gl.bindTexture(gl.TEXTURE_2D, textures.get(photo));
      return;
    }
    const texture = gl.createTexture();
    textures.set(photo, texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  }
  return {
    clear() {
      textures.forEach(texture => gl.deleteTexture(texture));
      textures.clear();
    },
    draw(a, b, t, speed, y) {
      if (canvas.width !== a.width || canvas.height !== a.height) {
        canvas.width = a.width;
        canvas.height = a.height;
        gl.viewport(0, 0, a.width, a.height);
      }
      bind(a, 0);
      bind(b, 1);
      gl.uniform1f(progress, t);
      gl.uniform1f(velocity, speed);
      gl.uniform1f(pointerY, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}

export function attachPartDrag(host, count, paint, select) {
  const photo = host.querySelector('#partPhoto');
  const overlay = host.querySelector('#partLens');
  const ctx = photo.getContext('2d', { alpha: false });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const at = n => ((n % count) + count) % count;
  const cache = new Map();
  let lens, frame, last = 0, active = false;
  let selected = 0, position = 0, target = 0, velocity = 0, pointerY = .5;
  let drag = null, tween = null;

  function slide(n) {
    const i = at(n);
    if (!cache.has(i)) {
      const buffer = document.createElement('canvas');
      buffer.width = photo.width;
      buffer.height = photo.height;
      paint(buffer, i);
      cache.set(i, buffer);
    }
    return cache.get(i);
  }

  function refresh() {
    if (active && !frame) frame = requestAnimationFrame(tick);
  }

  function invalidate() {
    cache.clear();
    lens?.clear();
    refresh();
  }

  // Without WebGL, track the same gesture using a two-image slide.
  function render() {
    const base = Math.floor(position);
    const t = position - base;
    const a = slide(base);
    if (t && lens && !motion.matches) {
      lens.draw(a, slide(base + 1), t, velocity, pointerY);
      overlay.hidden = false;
    } else {
      overlay.hidden = true;
      const x = Math.round(-photo.width * t);
      ctx.drawImage(a, x, 0);
      if (t) ctx.drawImage(slide(base + 1), photo.width + x, 0);
    }
  }

  function tick(now) {
    frame = 0;
    const dt = clamp((now - last) / 1000, .001, .05);
    last = now;
    if (motion.matches) {
      tween = null;
      position = selected;
      if (!drag) target = selected;
      velocity = 0;
    } else if (drag) {
      const offset = position - target;
      const decay = Math.exp(-22 * dt);
      const travel = (velocity + 22 * offset) * dt;
      position = target + (offset + travel) * decay;
      velocity = (velocity - 22 * travel) * decay;
      if (Math.abs(target - position) < .0001 && Math.abs(velocity) < .001) {
        position = target;
        velocity = 0;
      } else refresh();
    } else if (tween) {
      const t = clamp((now - tween.start) / tween.length, 0, 1);
      const ease = tween.release ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t);
      const before = position;
      position = tween.from + (target - tween.from) * ease;
      velocity += ((position - before) / dt - velocity) * (1 - Math.exp(-dt / .035));
      if (t === 1) {
        position = target = selected;
        tween = null;
        velocity = 0;
      } else refresh();
    }
    render();
  }

  function animate(to, release) {
    target = to;
    if (selected !== at(to)) {
      selected = at(to);
      select(selected);
    }
    const distance = Math.min(1, Math.abs(target - position));
    tween = distance ? {
      from: position, start: performance.now(), release,
      length: release ? 370 : 620 * Math.sqrt(distance)
    } : null;
    refresh();
  }

  function go(step) {
    if (drag) return;
    pointerY = .5;
    const next = target + step;
    if (motion.matches) jump(at(next));
    else if (Math.abs(next - position) <= 2) animate(next, false);
  }

  function jump(n) {
    if (n < 0) return;
    tween = drag = null;
    delete host.dataset.held;
    position = target = selected = n;
    select(selected);
    refresh();
  }

  host.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    const bounds = host.getBoundingClientRect();
    host.setPointerCapture(event.pointerId);
    host.dataset.held = '';
    drag = { id: event.pointerId, x: event.clientX, origin: position, time: event.timeStamp, speed: 0, bounds };
    tween = null;
    velocity = 0;
    target = position;
    pointerY = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
  });
  host.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const { bounds, origin, x } = drag;
    const delta = (x - event.clientX) / bounds.width;
    const next = clamp(origin + delta, Math.ceil(origin) - 1, Math.floor(origin) + 1);
    const speed = (next - target) * 1000 / Math.max(8, event.timeStamp - drag.time);
    drag.speed = .4 * drag.speed + .6 * speed;
    drag.time = event.timeStamp;
    pointerY = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
    target = next;
    refresh();
  });
  function up(event) {
    if (drag?.id !== event.pointerId) return;
    const { origin, speed, time } = drag;
    const delta = target - origin;
    const flick = event.timeStamp - time < 100 && Math.abs(speed) > .55 && Math.abs(delta) > .025;
    const advance = event.type === 'pointerup' && (Math.abs(delta) > .15 || flick);
    drag = null;
    delete host.dataset.held;
    animate(advance ? (delta > 0 ? Math.floor(origin) + 1 : Math.ceil(origin) - 1) : selected, true);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) host.addEventListener(type, up);
  overlay.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lens = null;
    refresh();
  });
  overlay.addEventListener('webglcontextrestored', () => {
    lens = makeLens(overlay);
    refresh();
  });

  function resize() {
    if (!active) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    photo.width = Math.round(host.clientWidth * dpr);
    photo.height = Math.round(host.clientHeight * dpr);
    invalidate();
  }
  new ResizeObserver(resize).observe(host);
  motion.addEventListener('change', () => {
    if (active && !motion.matches && !lens) lens = makeLens(overlay);
    refresh();
  });
  const nearby = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearby.disconnect();
    active = true;
    resize();
    if (!motion.matches) lens = makeLens(overlay);
  }, {rootMargin:'240px'});
  nearby.observe(host);
  return {go, jump, invalidate};
}
