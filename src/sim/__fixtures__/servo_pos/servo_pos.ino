// Servo on pin 9: 45 degrees for the first second, then 135.
#include <Servo.h>
Servo servo;

void setup() {
  servo.attach(9);
  servo.write(45);
}

void loop() {
  if (millis() > 1000) servo.write(135);
}
