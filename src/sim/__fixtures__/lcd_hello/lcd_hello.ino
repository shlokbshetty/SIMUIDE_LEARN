#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
byte heart[8] = {0b00000, 0b01010, 0b11111, 0b11111, 0b01110, 0b00100, 0b00000, 0b10000};
void setup() {
  lcd.createChar(1, heart);
  lcd.begin(16, 2);
  lcd.print("Hello, world!");
  lcd.setCursor(3, 1);
  lcd.write((byte)1);
  lcd.print("ok");
}
void loop() {}
