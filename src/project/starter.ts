import type { Project } from './types';
import { newId } from './ids';

export const BLINK_SKETCH = `// Blink: turns the LED on pin 13 on and off every second.

const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Blink started");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED on");
  delay(1000);
  digitalWrite(LED_PIN, LOW);
  Serial.println("LED off");
  delay(1000);
}
`;

/** Uno, 220 Ω resistor and red LED: pin 13 → R1 → LED anode, cathode → GND. */
export function starterProject(): Project {
  const uno = newId();
  const r1 = newId();
  const d1 = newId();
  const sketch = newId();
  return {
    version: 1,
    name: 'Blink',
    parts: [
      { id: uno, type: 'arduino-uno', label: 'U1', x: 100, y: 160, rotation: 0, attrs: {} },
      { id: r1, type: 'resistor', label: 'R1', x: 420, y: 100, rotation: 0, attrs: { value: '220' } },
      { id: d1, type: 'led', label: 'D1', x: 580, y: 60, rotation: 0, attrs: { color: 'red' } },
    ],
    wires: [
      { id: newId(), from: { partId: uno, pin: '13' }, to: { partId: r1, pin: '1' }, color: '#1b9e1b' },
      { id: newId(), from: { partId: r1, pin: '2' }, to: { partId: d1, pin: 'A' }, color: '#1b9e1b' },
      { id: newId(), from: { partId: d1, pin: 'C' }, to: { partId: uno, pin: 'GND.1' }, color: '#000000' },
    ],
    files: [{ id: sketch, name: 'Blink.ino', content: BLINK_SKETCH }],
    mainFileId: sketch,
  };
}

export function emptyProject(): Project {
  const sketch = newId();
  return {
    version: 1,
    name: 'Untitled',
    parts: [],
    wires: [],
    files: [{ id: sketch, name: 'sketch.ino', content: 'void setup() {\n}\n\nvoid loop() {\n}\n' }],
    mainFileId: sketch,
  };
}
