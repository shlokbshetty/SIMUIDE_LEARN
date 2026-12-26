#include <Wire.h>
#include <RTClib.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
RTC_DS1307 rtc;
Adafruit_MPU6050 mpu;
void setup() {
  Serial.begin(115200);
  Serial.println(rtc.begin() ? "rtc" : "no rtc");
  Serial.println(rtc.isrunning() ? "running" : "stopped");
  rtc.adjust(DateTime(2024, 2, 28, 23, 59, 58));
  // 0x69: AD0 is wired to 5V.
  Serial.println(mpu.begin(0x69) ? "mpu" : "no mpu");
  mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
}
void loop() {
  DateTime t = rtc.now();
  char text[] = "YYYY-MM-DD hh:mm:ss";
  Serial.println(t.toString(text));
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Serial.print(a.acceleration.x / 9.80665, 2);
  Serial.print(' ');
  Serial.print(a.acceleration.z / 9.80665, 2);
  Serial.print(' ');
  Serial.print(g.gyro.y * 57.2958, 0);
  Serial.print(' ');
  Serial.println(temp.temperature, 1);
  delay(1000);
}
