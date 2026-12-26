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
  resistor:        { tag: 'wokwi-resistor',     width: 120, height: 25, attrs: { value: '220' } },
  led:             { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'red' } },
  'led-green':     { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'green' } },
  'led-blue':      { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'blue' } },
  'led-yellow':    { tag: 'wokwi-led',          width: 40,  height: 50, attrs: { color: 'yellow' } },
  pushbutton:      { tag: 'wokwi-pushbutton',   width: 60,  height: 60 },
  potentiometer:   { tag: 'wokwi-potentiometer', width: 80, height: 80 },
  buzzer:          { tag: 'wokwi-buzzer',       width: 60,  height: 60 },
  servo:           { tag: 'wokwi-servo',        width: 120, height: 80 },
};

export const BREADBOARD_SIZES: Record<string, { cols: number; width: number; height: number }> = {
  breadboard:        { cols: 63, width: 478, height: 160 },
  'breadboard-half': { cols: 30, width: 240, height: 160 },
};

export const UNSUPPORTED_SIZE = { width: 80, height: 50 };

export function partSize(type: string): { width: number; height: number } {
  return WOKWI_MAP[type] ?? BREADBOARD_SIZES[type] ?? UNSUPPORTED_SIZE;
}

export function isDrawable(type: string): boolean {
  return type in WOKWI_MAP || type in BREADBOARD_SIZES;
}

export const LED_GLOW: Record<string, string> = {
  led: '#ff3333', 'led-green': '#33ff33', 'led-blue': '#3388ff', 'led-yellow': '#ffcc00',
};
