import { BLINK_SKETCH } from './starter';
import type { Part, Wire } from './types';

export interface ExampleSketch {
  name: string;
  description: string;
  content: string;
}

export interface CircuitTemplate {
  name: string;
  description: string;
  parts: Part[];
  wires: Wire[];
  code: string;
}

const p = (id: string, type: string, label: string, x: number, y: number, attrs: Record<string, string> = {}): Part => ({
  id, type, label, x, y, rotation: 0, attrs,
});
const w = (id: string, fromPart: string, fromPin: string, toPart: string, toPin: string, color = '#1b9e1b'): Wire => ({
  id,
  from: { partId: fromPart, pin: fromPin },
  to: { partId: toPart, pin: toPin },
  color,
});

/** Pre-wired starter circuits paired with matching runnable Arduino sketches. */
export const CIRCUIT_TEMPLATES: CircuitTemplate[] = [
  {
    name: 'Blink LED (D13)',
    description: 'Arduino Uno, 220 Ω resistor, and red LED on D13',
    parts: [
      p('tpl-uno', 'arduino-uno', 'UNO1', 60, 120),
      p('tpl-r1', 'resistor', 'R1', 420, 140, { value: '220' }),
      p('tpl-led1', 'led', 'LED1', 590, 125, { color: 'red' }),
    ],
    wires: [
      w('w1', 'tpl-uno', '13', 'tpl-r1', '1', '#1b9e1b'),
      w('w2', 'tpl-r1', '2', 'tpl-led1', 'A', '#1b9e1b'),
      w('w3', 'tpl-led1', 'C', 'tpl-uno', 'GND.1', '#000000'),
    ],
    code: BLINK_SKETCH,
  },
  {
    name: 'Button Pull-up LED',
    description: 'Pushbutton on D2 (INPUT_PULLUP) controlling green LED on D13',
    parts: [
      p('tpl-uno', 'arduino-uno', 'UNO1', 60, 120),
      p('tpl-btn', 'pushbutton', 'BTN1', 430, 260),
      p('tpl-r1', 'resistor', 'R1', 420, 130, { value: '220' }),
      p('tpl-led1', 'led-green', 'LED1', 590, 115, { color: 'green' }),
    ],
    wires: [
      w('w1', 'tpl-uno', '2', 'tpl-btn', '1.l', '#2563eb'),
      w('w2', 'tpl-btn', '2.l', 'tpl-uno', 'GND.2', '#000000'),
      w('w3', 'tpl-uno', '13', 'tpl-r1', '1', '#1b9e1b'),
      w('w4', 'tpl-r1', '2', 'tpl-led1', 'A', '#1b9e1b'),
      w('w5', 'tpl-led1', 'C', 'tpl-uno', 'GND.1', '#000000'),
    ],
    code: `// Button Pull-up: lights the LED on pin 13 while the button is pressed.

const int BUTTON_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, digitalRead(BUTTON_PIN) == LOW ? HIGH : LOW);
}
`,
  },
  {
    name: 'Potentiometer ADC to Serial',
    description: '10 kΩ potentiometer wired to A0 for live Serial Plotter / Monitor readings',
    parts: [
      p('tpl-uno', 'arduino-uno', 'UNO1', 60, 120),
      p('tpl-pot', 'potentiometer', 'POT1', 440, 160, { resistance: '10k' }),
    ],
    wires: [
      w('w1', 'tpl-uno', '5V', 'tpl-pot', 'VCC', '#ff0000'),
      w('w2', 'tpl-uno', 'GND.1', 'tpl-pot', 'GND', '#000000'),
      w('w3', 'tpl-pot', 'SIG', 'tpl-uno', 'A0', '#eab308'),
    ],
    code: `// Potentiometer ADC: prints raw A0 values for the Serial Plotter.

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(analogRead(A0));
  delay(100);
}
`,
  },
  {
    name: 'Traffic Light (3 LEDs)',
    description: 'Red (D13), Yellow (D12), and Green (D11) LEDs with 220 Ω resistors',
    parts: [
      p('tpl-uno', 'arduino-uno', 'UNO1', 60, 140),
      p('tpl-r1', 'resistor', 'R1', 410, 90, { value: '220' }),
      p('tpl-r2', 'resistor', 'R2', 410, 170, { value: '220' }),
      p('tpl-r3', 'resistor', 'R3', 410, 250, { value: '220' }),
      p('tpl-led1', 'led', 'RED', 575, 75, { color: 'red' }),
      p('tpl-led2', 'led-yellow', 'YLW', 575, 155, { color: 'yellow' }),
      p('tpl-led3', 'led-green', 'GRN', 575, 235, { color: 'green' }),
    ],
    wires: [
      w('w1', 'tpl-uno', '13', 'tpl-r1', '1', '#ef4444'),
      w('w2', 'tpl-r1', '2', 'tpl-led1', 'A', '#ef4444'),
      w('w3', 'tpl-led1', 'C', 'tpl-uno', 'GND.1', '#000000'),
      w('w4', 'tpl-uno', '12', 'tpl-r2', '1', '#eab308'),
      w('w5', 'tpl-r2', '2', 'tpl-led2', 'A', '#eab308'),
      w('w6', 'tpl-led2', 'C', 'tpl-uno', 'GND.1', '#000000'),
      w('w7', 'tpl-uno', '11', 'tpl-r3', '1', '#16a34a'),
      w('w8', 'tpl-r3', '2', 'tpl-led3', 'A', '#16a34a'),
      w('w9', 'tpl-led3', 'C', 'tpl-uno', 'GND.1', '#000000'),
    ],
    code: `// Traffic Light: cycles Red (D13), Green (D11), and Yellow (D12).

const int RED = 13;
const int YLW = 12;
const int GRN = 11;

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YLW, OUTPUT);
  pinMode(GRN, OUTPUT);
}

void loop() {
  digitalWrite(RED, HIGH);
  digitalWrite(YLW, LOW);
  digitalWrite(GRN, LOW);
  delay(2000);

  digitalWrite(RED, LOW);
  digitalWrite(GRN, HIGH);
  delay(2000);

  digitalWrite(GRN, LOW);
  digitalWrite(YLW, HIGH);
  delay(1000);
}
`,
  },
  {
    name: 'Servo Sweep',
    description: 'SG90 servo motor powered from 5V/GND and driven by D9',
    parts: [
      p('tpl-uno', 'arduino-uno', 'UNO1', 60, 120),
      p('tpl-srv', 'servo', 'SRV1', 420, 150),
    ],
    wires: [
      w('w1', 'tpl-uno', '5V', 'tpl-srv', 'V+', '#ff0000'),
      w('w2', 'tpl-uno', 'GND.1', 'tpl-srv', 'GND', '#000000'),
      w('w3', 'tpl-uno', '9', 'tpl-srv', 'PWM', '#f97316'),
    ],
    code: `// Servo Sweep: sweeps an SG90 servo between 0 and 180 degrees.
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);
}

void loop() {
  servo.write(0);
  delay(600);
  servo.write(90);
  delay(600);
  servo.write(180);
  delay(600);
}
`,
  },
];

/** Sketches that need nothing beyond the parts named in the description. */
export const EXAMPLE_SKETCHES: ExampleSketch[] = [
  { name: 'Blink', description: 'LED on pin 13', content: BLINK_SKETCH },
  {
    name: 'Button',
    description: 'Button from pin 2 to GND, LED on pin 13',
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
    description: 'Potentiometer on A0, Serial Monitor',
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
