import type { Part } from './types';

const PREFIX: Record<string, string> = {
  'arduino-uno': 'U', 'arduino-nano': 'U', 'arduino-mega': 'U', esp32: 'U',
  resistor: 'R', potentiometer: 'RV', capacitor: 'C',
  led: 'D', 'led-green': 'D', 'led-blue': 'D', 'led-yellow': 'D', 'rgb-led': 'D',
  pushbutton: 'SW', 'slide-switch': 'SW', buzzer: 'BZ', servo: 'SRV',
  'dip-switch-8': 'SW', 'membrane-keypad': 'KP', 'analog-joystick': 'JS', 'rotary-encoder': 'ENC',
  '7seg': 'DS', 'led-bar-graph': 'DS', 'lcd-16x2': 'DS', 'lcd-20x4': 'DS', ssd1306: 'DS', neopixel: 'NP', 'neopixel-matrix': 'NP',
  'photoresistor-sensor': 'S', 'ntc-sensor': 'S', 'gas-sensor': 'S', 'flame-sensor': 'S', 'sound-sensor': 'S', pir: 'S',
  hcsr04: 'S', dht22: 'S', mpu6050: 'S', ds1307: 'RTC',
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
