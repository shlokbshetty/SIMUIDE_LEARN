import type { Part } from './types';

const PREFIX: Record<string, string> = {
  'arduino-uno': 'U', 'arduino-nano': 'U', 'arduino-mega': 'U', esp32: 'U',
  resistor: 'R', potentiometer: 'RV', capacitor: 'C',
  led: 'D', 'led-green': 'D', 'led-blue': 'D', 'led-yellow': 'D', 'rgb-led': 'D',
  pushbutton: 'SW', 'slide-switch': 'SW', buzzer: 'BZ', servo: 'SRV',
  breadboard: 'BB', 'breadboard-half': 'BB',
};

export function labelPrefix(type: string): string {
  return PREFIX[type] ?? 'X';
}

/** Next free label for a type, e.g. "R3" when R1 and R2 exist. */
export function nextLabel(type: string, parts: Part[]): string {
  const prefix = labelPrefix(type);
  const re = new RegExp(`^${prefix}(\\d+)$`);
  let max = 0;
  for (const p of parts) {
    const m = re.exec(p.label);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${max + 1}`;
}
