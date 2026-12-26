import { BLINK_SKETCH } from './starter';

export interface ExampleSketch {
  name: string;
  description: string;
  content: string;
}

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
