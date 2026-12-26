#include <Adafruit_NeoPixel.h>
// One pixel, then an 8x8 matrix on its DOUT.
Adafruit_NeoPixel strip(65, 6, NEO_GRB + NEO_KHZ800);
void setup() {
  strip.begin();
  strip.setPixelColor(0, strip.Color(255, 0, 0));
  strip.setPixelColor(1, strip.Color(0, 128, 0));
  strip.setPixelColor(64, strip.Color(1, 2, 3));
  strip.show();
}
void loop() {
  delay(20);
  strip.show();
}
