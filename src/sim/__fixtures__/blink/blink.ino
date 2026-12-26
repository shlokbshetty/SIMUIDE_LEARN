// Pin 13 on for 100 ms, off for 100 ms.
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(115200);
  Serial.println("ready");
}

void loop() {
  digitalWrite(13, HIGH);
  delay(100);
  digitalWrite(13, LOW);
  delay(100);
}
