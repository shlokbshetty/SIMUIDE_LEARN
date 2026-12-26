// Counts a rotary encoder with an interrupt, reads a joystick and shows a "1" on a 7-segment display.
volatile int count = 0;
void turned() { count += digitalRead(3) == HIGH ? 1 : -1; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  pinMode(4, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), turned, FALLING);
  pinMode(6, OUTPUT);
  pinMode(7, OUTPUT);
  digitalWrite(6, HIGH);
  digitalWrite(7, HIGH);
}
void loop() {
  Serial.print(count);
  Serial.print(' ');
  Serial.print(analogRead(A0));
  Serial.print(' ');
  Serial.print(analogRead(A1));
  Serial.print(' ');
  Serial.println(digitalRead(4));
  delay(50);
}
