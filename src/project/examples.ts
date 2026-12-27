import { BLINK_SKETCH } from './starter';
import type { Part, Wire } from './types';

export interface ExampleSketch {
  name: string;
  description: string;
  content: string;
  parts?: Part[];
  wires?: Wire[];
}

/** Pre-wired runnable starter templates + code examples. */
export const EXAMPLE_SKETCHES: ExampleSketch[] = [
  {
    name: 'Blink',
    description: 'Pre-wired Arduino Uno + 220 Ω resistor + red LED on D13',
    content: BLINK_SKETCH,
    parts: [
      { id: 'tpl-uno', type: 'arduino-uno', label: 'U1', x: 80, y: 120, rotation: 0, attrs: {} },
      { id: 'tpl-r1', type: 'resistor', label: 'R1', x: 410, y: 140, rotation: 0, attrs: { value: '220' } },
      { id: 'tpl-led1', type: 'led', label: 'D1', x: 560, y: 120, rotation: 0, attrs: { color: 'red' } },
    ],
    wires: [
      { id: 'tw-1', from: { partId: 'tpl-uno', pin: '13' }, to: { partId: 'tpl-r1', pin: '1' }, color: '#f97316' },
      { id: 'tw-2', from: { partId: 'tpl-r1', pin: '2' }, to: { partId: 'tpl-led1', pin: 'A' }, color: '#f97316' },
      { id: 'tw-3', from: { partId: 'tpl-led1', pin: 'C' }, to: { partId: 'tpl-uno', pin: 'GND.1' }, color: '#1e293b' },
    ],
  },
  {
    name: 'Button',
    description: 'Pre-wired pushbutton on D2 (INPUT_PULLUP) + LED on D13',
    parts: [
      { id: 'tpl-uno', type: 'arduino-uno', label: 'U1', x: 80, y: 120, rotation: 0, attrs: {} },
      { id: 'tpl-btn', type: 'pushbutton', label: 'SW1', x: 410, y: 210, rotation: 0, attrs: {} },
      { id: 'tpl-r1', type: 'resistor', label: 'R1', x: 410, y: 120, rotation: 0, attrs: { value: '220' } },
      { id: 'tpl-led1', type: 'led', label: 'D1', x: 560, y: 100, rotation: 0, attrs: { color: 'green' } },
    ],
    wires: [
      { id: 'tw-1', from: { partId: 'tpl-uno', pin: '2' }, to: { partId: 'tpl-btn', pin: '1.l' }, color: '#2563eb' },
      { id: 'tw-2', from: { partId: 'tpl-btn', pin: '2.r' }, to: { partId: 'tpl-uno', pin: 'GND.1' }, color: '#1e293b' },
      { id: 'tw-3', from: { partId: 'tpl-uno', pin: '13' }, to: { partId: 'tpl-r1', pin: '1' }, color: '#16a34a' },
      { id: 'tw-4', from: { partId: 'tpl-r1', pin: '2' }, to: { partId: 'tpl-led1', pin: 'A' }, color: '#16a34a' },
      { id: 'tw-5', from: { partId: 'tpl-led1', pin: 'C' }, to: { partId: 'tpl-uno', pin: 'GND.2' }, color: '#1e293b' },
    ],
    content: `// Button: lights the LED on pin 13 while the button is pressed.

const int BUTTON_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  // With INPUT_PULLUP the pin reads LOW while the button is pressed.
  digitalWrite(LED_PIN, digitalRead(BUTTON_PIN) == LOW ? HIGH : LOW);
}
`,
  },
  {
    name: 'Analog Read',
    description: 'Pre-wired potentiometer on A0 + Serial Monitor readout',
    parts: [
      { id: 'tpl-uno', type: 'arduino-uno', label: 'U1', x: 80, y: 120, rotation: 0, attrs: {} },
      { id: 'tpl-pot', type: 'potentiometer', label: 'RV1', x: 420, y: 150, rotation: 0, attrs: {} },
    ],
    wires: [
      { id: 'tw-1', from: { partId: 'tpl-uno', pin: '5V' }, to: { partId: 'tpl-pot', pin: 'VCC' }, color: '#dc2626' },
      { id: 'tw-2', from: { partId: 'tpl-uno', pin: 'GND.1' }, to: { partId: 'tpl-pot', pin: 'GND' }, color: '#1e293b' },
      { id: 'tw-3', from: { partId: 'tpl-pot', pin: 'SIG' }, to: { partId: 'tpl-uno', pin: 'A0' }, color: '#ca8a04' },
    ],
    content: `// Analog Read: prints the voltage on A0 twice a second.

void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(A0);
  Serial.print("A0 = ");
  Serial.print(reading * 5.0 / 1023.0);
  Serial.println(" V");
  delay(500);
}
`,
  },
  {
    name: 'Serial Echo',
    description: 'Serial Monitor only',
    content: `// Serial Echo: type in the Serial Monitor and the board answers.

void setup() {
  Serial.begin(9600);
  Serial.println("Say something!");
}

void loop() {
  if (Serial.available() > 0) {
    String line = Serial.readStringUntil('\\n');
    Serial.print("You said: ");
    Serial.println(line);
  }
}
`,
  },
];
