import type { Part } from '../../project/types';
import type { SimView } from '../../sim/engine';
import { OLED_HEIGHT, OLED_WIDTH } from '../../sim/devices';
import { BAR_SEGMENTS, isLed, keypadChannel, SEVEN_SEGMENTS } from '../../sim/parts';

/** The properties the Wokwi elements take and give; each element has only some of them. */
type WokwiEl = HTMLElement & Record<string, unknown>;
type SetInput = (partId: string, value: number, channel?: string) => void;
type Handler = (e: Event) => void;

const POT_MAX = 1023;

/** The events each part sends to the simulation, by event name. */
function inputHandlers(part: Part, el: WokwiEl, setInput: SetInput): Record<string, Handler> {
  const set = (value: number, channel?: string) => setInput(part.id, value, channel);
  switch (part.type) {
    case 'pushbutton':
      return { 'button-press': () => set(1), 'button-release': () => set(0) };
    case 'potentiometer':
      return { input: () => set(Number(el.value ?? 0) / POT_MAX) };
    case 'slide-switch':
      return { input: () => set(el.value ? 1 : 0) };
    case 'dip-switch-8':
      return { 'switch-change': () => set((el.values as number[]).reduce((bits, on, i) => bits | (on ? 1 << i : 0), 0)) };
    case 'analog-joystick':
      return {
        // The element gives -1, 0 or 1 on each axis; up and left are positive.
        input: () => { set((Number(el.xValue) + 1) / 2, 'x'); set((Number(el.yValue) + 1) / 2, 'y'); },
        'button-press': () => set(1, 'sel'),
        'button-release': () => set(0, 'sel'),
      };
    case 'rotary-encoder':
      return {
        'rotate-cw': () => set(1, 'turn'),
        'rotate-ccw': () => set(-1, 'turn'),
        'button-press': () => set(1, 'SW'),
        'button-release': () => set(0, 'SW'),
      };
    case 'membrane-keypad': {
      const key = (value: number): Handler => (e) => {
        const { row, column } = (e as CustomEvent<{ row: number; column: number }>).detail;
        set(value, keypadChannel(row, column));
      };
      return { 'button-press': key(1), 'button-release': key(0) };
    }
    case 'ir-remote':
      return {
        'button-press': (e: Event) => {
          const code = (e as CustomEvent<{ code?: number }>).detail?.code ?? 1;
          set(code, 'code');
        },
        'button-release': () => set(0, 'code'),
      };
    default:
      return {};
  }
}

/** Events that also carry a position, which the simulation needs from the start. */
const POSITION_EVENTS = ['input', 'switch-change'];

/** Send a part's switches and knobs to the simulation. Returns how to stop. */
export function bindInputs(part: Part, element: HTMLElement, setInput: SetInput): () => void {
  const el = element as WokwiEl;
  const handlers = Object.entries(inputHandlers(part, el, setInput));
  for (const [name, handler] of handlers) {
    if (POSITION_EVENTS.includes(name)) handler(new Event(name));
    el.addEventListener(name, handler);
  }
  return () => handlers.forEach(([name, handler]) => el.removeEventListener(name, handler));
}

/** What was last drawn on the elements that are slow to redraw. */
const drawn = new WeakMap<HTMLElement, string>();
function redrawIfNew(el: HTMLElement, content: string, draw: () => void): void {
  if (drawn.get(el) === content) return;
  draw();
  drawn.set(el, content);
}

const channels = (rgb: number) => ({ r: ((rgb >> 16) & 0xff) / 255, g: ((rgb >> 8) & 0xff) / 255, b: (rgb & 0xff) / 255 });
/** The elements number a row's pixels from the left, the chip from the right. */
const flipRow = (bits: number) => [0, 1, 2, 3, 4].reduce((out, i) => out | (((bits >> i) & 1) << (4 - i)), 0);
const OLED_LIT = [190, 230, 255];

function showLcd(part: Part, el: WokwiEl, view: SimView): void {
  const lcd = view.lcds[part.id];
  redrawIfNew(el, lcd ? JSON.stringify(lcd) : '', () => {
    el.characters = lcd?.characters ?? [];
    el.cursor = lcd?.cursor ?? false;
    el.blink = lcd?.blink ?? false;
    el.cursorX = lcd?.cursorX ?? 0;
    el.cursorY = lcd?.cursorY ?? 0;
    if (!lcd) return;
    const font = (el.font as Uint8Array).slice();
    // Codes 0–7 and 8–15 are both the custom characters.
    lcd.custom.forEach((row, i) => { font[i] = font[64 + i] = flipRow(row); });
    el.font = font;
  });
}

function showOled(part: Part, el: WokwiEl, view: SimView): void {
  const oled = view.oleds[part.id];
  redrawIfNew(el, oled ? String(oled.version) : '', () => {
    const image = new ImageData(OLED_WIDTH, OLED_HEIGHT);
    for (let i = 0; i < OLED_WIDTH * OLED_HEIGHT; i++) {
      if (oled?.pixels[i]) image.data.set(OLED_LIT, i * 4);
      image.data[i * 4 + 3] = 255;
    }
    el.imageData = image;
  });
}

function showMatrix(part: Part, el: WokwiEl, view: SimView): void {
  // The element throws if its pixels are set before it has drawn them, as when it has only just been placed.
  if (!el.shadowRoot?.querySelector('.pixel')) return;
  const colors = view.pixels[part.id];
  redrawIfNew(el, colors?.join() ?? '', () => {
    const setPixel = el.setPixel as (row: number, col: number, rgb: { r: number; g: number; b: number }) => void;
    for (let i = 0; i < 64; i++) setPixel.call(el, i >> 3, i & 7, channels(colors?.[i] ?? 0));
  });
}

/** Draw what the simulation says about a part on its element. */
export function showOutputs(part: Part, element: HTMLElement, view: SimView): void {
  const el = element as WokwiEl;
  if (isLed(part.type)) {
    const b = view.leds[part.id] ?? 0;
    el.value = b > 0;
    el.brightness = b > 0 ? Math.max(0.15, b) : 0;
    return;
  }
  const segments = view.segments[part.id] ?? {};
  const lit = (names: string[]) => names.map((s) => ((segments[s] ?? 0) > 0 ? 1 : 0));
  const module = view.modules[part.id];
  switch (part.type) {
    case 'servo':
      if (view.servos[part.id] !== undefined) el.angle = view.servos[part.id];
      break;
    case 'buzzer':
      el.hasSignal = (view.buzzers[part.id] ?? 0) > 0;
      break;
    case 'arduino-uno':
    case 'arduino-nano': {
      const u = view.unos[part.id];
      el.ledPower = Boolean(u?.power);
      el.led13 = Boolean(u?.l);
      el.ledTX = Boolean(u?.tx);
      el.ledRX = Boolean(u?.rx);
      break;
    }
    case 'rgb-led':
      el.ledRed = segments.R ?? 0;
      el.ledGreen = segments.G ?? 0;
      el.ledBlue = segments.B ?? 0;
      break;
    case '7seg':
    case 'led-bar-graph': {
      const values = lit(part.type === '7seg' ? SEVEN_SEGMENTS : BAR_SEGMENTS);
      redrawIfNew(el, values.join(), () => { el.values = values; });
      break;
    }
    case 'photoresistor-sensor':
      el.ledPower = Boolean(module?.power);
      el.ledDO = Boolean(module?.active);
      break;
    case 'gas-sensor':
      el.ledPower = Boolean(module?.power);
      el.ledD0 = Boolean(module?.active);
      break;
    case 'flame-sensor':
    case 'sound-sensor':
      el.ledPower = Boolean(module?.power);
      el.ledSignal = Boolean(module?.active);
      break;
    case 'mpu6050':
      el.led1 = Boolean(module?.power);
      break;
    case 'neopixel':
      Object.assign(el, channels(view.pixels[part.id]?.[0] ?? 0));
      break;
    case 'neopixel-matrix': showMatrix(part, el, view); break;
    case 'lcd-16x2':
    case 'lcd-20x4': showLcd(part, el, view); break;
    case 'ssd1306': showOled(part, el, view); break;
  }
}
