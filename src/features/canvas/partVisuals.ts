/**
 * How each part type is drawn. Parts with a Wokwi element use it; the
 * breadboard is drawn in SVG. Types not listed here are drawn as a grey
 * "not supported yet" box and are left out of the simulation.
 */
export interface WokwiVisual {
  tag: string;
  width: number;
  height: number;
  attrs?: Record<string, string>;
}

export const WOKWI_MAP: Record<string, WokwiVisual> = {
  'arduino-uno':   { tag: 'wokwi-arduino-uno',  width: 280, height: 200 },
  'arduino-nano':  { tag: 'wokwi-arduino-nano', width: 170, height: 68 },
  'arduino-mega':  { tag: 'wokwi-arduino-mega', width: 388, height: 192 },
  esp32:           { tag: 'wokwi-esp32-devkit-v1', width: 107, height: 204 },
  resistor:        { tag: 'wokwi-resistor',     width: 120, height: 25, attrs: { value: '220' } },
  relay:           { tag: 'wokwi-ks2e-m-dc5',   width: 80,  height: 38 },
  led:             { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'red' } },
  'led-green':     { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'green' } },
  'led-blue':      { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'blue' } },
  'led-yellow':    { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'yellow' } },
  pushbutton:      { tag: 'wokwi-pushbutton',   width: 60,  height: 60 },
  potentiometer:   { tag: 'wokwi-potentiometer', width: 80, height: 80 },
  buzzer:          { tag: 'wokwi-buzzer',       width: 60,  height: 60 },
  servo:           { tag: 'wokwi-servo',        width: 120, height: 80 },
  'slide-switch':  { tag: 'wokwi-slide-switch', width: 32,  height: 35 },
  'dip-switch-8':  { tag: 'wokwi-dip-switch-8', width: 83,  height: 55 },
  'rgb-led':       { tag: 'wokwi-rgb-led',      width: 42,  height: 73 },
  '7seg':          { tag: 'wokwi-7segment',     width: 47,  height: 83 },
  'led-bar-graph': { tag: 'wokwi-led-bar-graph', width: 38, height: 96, attrs: { color: 'red' } },
  'analog-joystick': { tag: 'wokwi-analog-joystick', width: 103, height: 120 },
  'rotary-encoder': { tag: 'wokwi-ky-040',      width: 116, height: 70 },
  'membrane-keypad': { tag: 'wokwi-membrane-keypad', width: 266, height: 344, attrs: { connector: 'true' } },
  'photoresistor-sensor': { tag: 'wokwi-photoresistor-sensor', width: 174, height: 61 },
  'ntc-sensor':    { tag: 'wokwi-ntc-temperature-sensor', width: 135, height: 72 },
  'gas-sensor':    { tag: 'wokwi-gas-sensor',   width: 137, height: 63 },
  'flame-sensor':  { tag: 'wokwi-flame-sensor', width: 200, height: 61 },
  'sound-sensor':  { tag: 'wokwi-small-sound-sensor', width: 133, height: 50 },
  pir:             { tag: 'wokwi-pir-motion-sensor', width: 91, height: 92 },
  hcsr04:          { tag: 'wokwi-hc-sr04',      width: 170, height: 94 },
  dht22:           { tag: 'wokwi-dht22',        width: 57,  height: 117 },
  neopixel:        { tag: 'wokwi-neopixel',     width: 21,  height: 19 },
  'neopixel-matrix': { tag: 'wokwi-neopixel-matrix', width: 198, height: 181 },
  'lcd-16x2':      { tag: 'wokwi-lcd1602',      width: 302, height: 136 },
  'lcd-20x4':      { tag: 'wokwi-lcd2004',      width: 355, height: 180 },
  ssd1306:         { tag: 'wokwi-ssd1306',      width: 150, height: 116 },
  ds1307:          { tag: 'wokwi-ds1307',       width: 98,  height: 84 },
  mpu6050:         { tag: 'wokwi-mpu6050',      width: 82,  height: 61 },
  'ir-recv':       { tag: 'wokwi-ir-receiver',  width: 61,  height: 89 },
  'ir-remote':     { tag: 'wokwi-ir-remote',    width: 151, height: 316 },
  'stepper-motor': { tag: 'wokwi-stepper-motor', width: 164, height: 180 },
  hx711:           { tag: 'wokwi-hx711',        width: 80,  height: 125 },
  microsd:         { tag: 'wokwi-microsd-card', width: 82,  height: 77 },
};

export const BREADBOARD_SIZES: Record<string, { cols: number; width: number; height: number }> = {
  breadboard:        { cols: 63, width: 478, height: 160 },
  'breadboard-half': { cols: 30, width: 240, height: 160 },
};

export const CUSTOM_PART_SIZES: Record<string, { width: number; height: number }> = {
  battery:   { width: 72,  height: 96 },
  capacitor: { width: 64,  height: 48 },
  relay:     { width: 112, height: 76 },
};

/** Settings that change how an element looks. */
const LOOKS = new Set(['color', 'lightColor', 'label', 'value', 'connector', 'columns', 'xray', 'background']);

/**
 * The settings to put on a part's element. Projects come from other people,
 * and React passes names like "onclick" on to these elements, so everything
 * else stays off the page. Settings that move the pins stay off it too,
 * because pin positions are kept per part type.
 */
export function elementAttrs(attrs: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(attrs).filter(([name]) => LOOKS.has(name)));
}

export const UNSUPPORTED_SIZE = { width: 80, height: 50 };

export function partSize(type: string): { width: number; height: number } {
  return WOKWI_MAP[type] ?? BREADBOARD_SIZES[type] ?? CUSTOM_PART_SIZES[type] ?? UNSUPPORTED_SIZE;
}

/**
 * Drawings that are clearly smaller or larger than their `partSize`. That size
 * stays as it is because parts turn around its center: changing it would move
 * rotated parts in saved projects.
 */
const DRAWN_SIZES: Record<string, { width: number; height: number }> = {
  resistor: { width: 59, height: 11 },
  pushbutton: { width: 67, height: 45 },
  buzzer: { width: 64, height: 91 },
  servo: { width: 170, height: 120 },
  'stepper-motor': { width: 220, height: 235 },
  hx711: { width: 219, height: 163 },
};

/** The size a part is seen at, from its top-left corner. */
export function drawnSize(type: string): { width: number; height: number } {
  return DRAWN_SIZES[type] ?? partSize(type);
}

export function isDrawable(type: string): boolean {
  return type in WOKWI_MAP || type in BREADBOARD_SIZES || type in CUSTOM_PART_SIZES;
}

/** Glow of a lit LED by colour. White is warm, so it shows on a light canvas. */
export const LED_GLOW: Record<string, string> = {
  red: '#ff3333', green: '#33ff33', blue: '#3388ff', yellow: '#ffcc00', white: '#ffe9b0',
};
