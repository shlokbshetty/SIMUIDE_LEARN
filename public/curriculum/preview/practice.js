import { attachPartDrag } from './part-drag.js';

const parts = [
  {
    id: 'led', title: 'LED', tile: [1, 0], colors: ['#ffe7d4', '#402314', '#39271f'],
    question: 'Which LED leg is positive?',
    choices: ['Long leg', 'Short leg'], correct: 0,
    hint: 'Look at the ends of the two metal legs.',
    feedback: [
      'Yes! The long leg is the anode (+). The short leg is the cathode (−).',
      'The short leg is the cathode (−). Try the longer leg for positive.'
    ]
  },
  {
    id: 'resistor', title: 'Resistor', tile: [0, 1], colors: ['#f8edc9', '#403114', '#332e20'],
    question: 'What does a resistor do in an LED circuit?',
    choices: ['Stores charge', 'Limits current'], correct: 1,
    hint: 'Imagine connecting an LED directly across a battery.',
    feedback: [
      'A capacitor stores charge. A resistor slows the flow of charge.',
      'Yes! A resistor in series limits the current that flows through the LED.'
    ]
  },
  {
    id: 'uno', title: 'Arduino Uno', tile: [0, 0], colors: ['#d6eeea', '#103e3c', '#183531'],
    question: 'Which Arduino function repeats?',
    choices: ['setup()', 'loop()'], correct: 1,
    hint: 'Think about the code that keeps an LED blinking.',
    feedback: [
      'setup() runs once after a reset. Which function runs again and again?',
      'Yes! loop() repeats. Put the LED on and off commands there to keep it blinking.'
    ]
  },
  {
    id: 'esp', title: 'ESP32', tile: [1, 1], colors: ['#e1e6fa', '#1e2d52', '#242b42'],
    question: 'What logic voltage does an ESP32 use?',
    choices: ['3.3 V', '5 V'], correct: 0,
    hint: 'Think about the signal pins, also called GPIO pins.',
    feedback: [
      'Yes! ESP32 pins use 3.3 V logic. A 5 V signal can damage them.',
      '5 V is too high for an ESP32 input. Try the lower voltage.'
    ]
  }
];

const practice = document.querySelector('#practice');
const view = practice.querySelector('#partView');
const prompt = practice.querySelector('#practiceTitle');
const buttons = [...practice.querySelectorAll('.pin-quiz button')];
const reply = practice.querySelector('#reply');
const pico = practice.querySelector('.pico');
const answers = new Map();
let index = 0;

function showAnswer() {
  const part = parts[index];
  const answer = answers.get(part.id);
  // Leave room for the LED polarity labels after the learner answers.
  view.querySelector('.drag-hint').hidden = part.id === 'led' && answers.has(part.id);
  buttons.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === answer));
    button.toggleAttribute('data-correct', i === answer && i === part.correct);
  });
  reply.textContent = part.feedback[answer] || part.hint;
}

function select(next) {
  index = next;
  const part = parts[index];
  document.querySelector('#partName').textContent = `${part.title}, ${index + 1} of ${parts.length}. `;
  prompt.textContent = part.question;
  buttons.forEach((button, i) => { button.textContent = part.choices[i]; });
  delete pico.dataset.mood;
  showAnswer();
}

// The photo and its heading share one texture, keeping the lens independent of
// the live quiz controls. Use the same local sprite as the learning path.
const sheet = new Image();
sheet.src = new URL('./assets/parts.png', import.meta.url).href;
function paint(canvas, n) {
  const part = parts[n];
  const { width: w, height: h } = canvas;
  const ctx = canvas.getContext('2d');
  const dark = document.documentElement.dataset.theme === 'dark';
  const [paper, ink, night] = part.colors;
  const light = ctx.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .6);
  light.addColorStop(0, dark ? '#364051' : '#fffdf6');
  light.addColorStop(1, dark ? night : paper);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = dark ? '#f8f9ff' : ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const size = Math.min(h * .21, w * .12);
  ctx.font = `800 ${size}px Manrope, sans-serif`;
  ctx.letterSpacing = `${-size * .05}px`;
  ctx.fillText(part.title, w / 2, h * .215, w * .8);
  if (!sheet.naturalWidth) return;

  const led = part.id === 'led';
  const tile = sheet.naturalWidth / 2;
  const side = Math.min(h * (led ? .65 : .78), w * .62);
  const crop = led ? .18 : 0;
  const x = w / 2, y = h * .62;
  ctx.save();
  ctx.translate(x - (led ? side * .033 : 0), y);
  ctx.rotate((led ? -24 : part.id === 'resistor' ? 13 : -6) * Math.PI / 180);
  ctx.shadowColor = '#16192536';
  ctx.shadowBlur = h * .04;
  ctx.shadowOffsetY = h * .04;
  ctx.drawImage(sheet, (part.tile[0] + crop) * tile, part.tile[1] * tile, (1 - crop) * tile, tile,
    (crop - .5) * side, -side / 2, (1 - crop) * side, side);
  ctx.restore();

  if (led && answers.has(part.id)) {
    // Point to the two lead ends after the learner tries the polarity check.
    ctx.font = `650 ${h * .053}px "DM Sans", sans-serif`;
    ctx.letterSpacing = '0px';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = h * .004;
    for (const dir of [-1, 1]) {
      const tip = x + dir * side * .046;
      const baseline = y + side * (dir === -1 ? .486 : .384);
      const end = tip + dir * w * .12;
      ctx.beginPath();
      ctx.arc(tip, baseline, h * .012, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tip, baseline);
      ctx.lineTo(end, baseline);
      ctx.stroke();
      ctx.textAlign = dir < 0 ? 'right' : 'left';
      ctx.fillText(dir < 0 ? 'Anode (+)' : 'Cathode (−)', end + dir * w * .018, baseline);
    }
  }
}

select(0);
const slides = attachPartDrag(view, parts.length, paint, select);
sheet.addEventListener('load', slides.invalidate);
document.fonts.ready.then(slides.invalidate);
new MutationObserver(slides.invalidate).observe(document.documentElement, {
  attributes: true, attributeFilter: ['data-theme']
});

buttons.forEach((button, i) => button.addEventListener('click', () => {
  const part = parts[index];
  answers.set(part.id, i);
  showAnswer();
  if (part.id === 'led') slides.invalidate();
  Pico.react(pico, i === part.correct ? 'pass' : 'think');
}));

document.querySelector('#prevPart').onclick = () => slides.go(-1);
document.querySelector('#nextPart').onclick = () => slides.go(1);
practice.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    slides.go(event.key === 'ArrowRight' ? 1 : -1);
  }
});
for (const link of document.querySelectorAll('.scene [data-part]')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    slides.jump(parts.findIndex(part => part.id === link.dataset.part));
    view.focus({ preventScroll: true });
  });
}
