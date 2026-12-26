#include <DHT.h>
DHT dht(7, DHT22);
void setup() {
  Serial.begin(9600);
  dht.begin();
}
void loop() {
  delay(300);
  float h = dht.readHumidity(), t = dht.readTemperature();
  Serial.print(h, 1);
  Serial.print(' ');
  Serial.println(t, 1);
  delay(1800);
}
