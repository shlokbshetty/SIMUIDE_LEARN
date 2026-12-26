# Wave 2 Lesson Plan: Timing, Actuators, Sensors & Serial Protocols (Modules 5–7)

> **Engine Scope:** Targets **Arduino Uno (`wokwi-arduino-uno`)** once teammates expand component behavior models beyond the first 8 Wave-1 parts (sensors, I2C displays, relays, drivers, SPI modules).

---

## Module 5: Non-Blocking Timing, Interrupts, PWM & Heavy Loads

### Lab `m5-l1`: `delay()` vs. `millis()` Multitasking & External Interrupts (`INT0`)
- **Left Pane Question:** Blink an LED at `500 ms` while reading an emergency stop pushbutton instantly via Pin `2` (`INT0`) without ever missing a press during a wait loop.
- **Key Concepts:**
  - Non-blocking `unsigned long prev = millis();` pattern.
  - External Hardware Interrupt (`attachInterrupt(digitalPinToInterrupt(2), onStop, FALLING)`) vs Bare-Metal `EICRA`/`EIMSK` (`ISR(INT0_vect)`).
  - Why shared ISR flags MUST be declared `volatile bool emergencyStop = false;`.
- **Fix Fault:** `emergencyStop` not marked `volatile` → compiler caches register and `loop()` never sees button press.

### Lab `m5-l2`: Hardware PWM & Smooth RGB / Buzzer Effects
- **Left Pane Question:** Fade an LED smoothly from `0–255` on PWM Pin `9` (`~`) and inspect how Timer1 duty cycle changes average voltage without dropping peak 5 V.
- **Bare-Metal Track:** Compare `analogWrite(9, 128)` vs configuring `TCCR1A` / `OCR1A` directly on ATmega328P.

### Lab `m5-l3`: Switching Heavy Loads — NPN Transistor, Relay & Flyback Diode
- **Left Pane Question:** Drive a `5V` relay module (`wokwi-relay-module`) safely to switch an external LED/lamp on `COM` and `NO`, and learn the `2N2222` + `1N4007` flyback diode rule for raw inductive coils.
- **Terminal Cards:**
  - `wokwi-relay-module`: Control (`VCC`, `GND`, `IN` — **Active-LOW** `npn` default!), Load (`COM`, `NO`, `NC`).
  - `2N2222` NPN: Flat face toward you, L→R = `E (GND)`, `B (1 kΩ ← GPIO)`, `C (Load -)`.
  - `1N4007` Flyback Diode: Silver band (`Cathode -`) toward `+VCC`, unmarked `Anode (+)` toward Collector `C`.
- **Fix Fault:** Wiring `COM` + `NC` instead of `COM` + `NO` makes the lamp stay ON when off and turn OFF when triggered!

---

## Module 6: Popular Engineering IoT Sensors

### Lab `m6-l1`: HC-SR04 Ultrasonic Parking Assistant (`wokwi-hc-sr04`)
- **Left Pane Question:** Measure distance in centimeters using `TRIG` (Pin `9`) and `ECHO` (Pin `10`), compute $d = \frac{t_{\mu s} \times 0.0343}{2}$, and beep a buzzer faster as obstacles approach `< 30 cm`.
- **Terminal & Safety Note:** `VCC→5V`, `TRIG→Pin 9`, `ECHO→Pin 10`, `GND→GND`. Includes explicit warning: **on 3.3V ESP32 boards, `ECHO` requires a 1 kΩ + 2 kΩ voltage divider!**
- **Fix Fault:** `TRIG` and `ECHO` pins swapped in code → `pulseIn()` always times out returning `0 cm`.

### Lab `m6-l2`: DHT22 Temperature & Humidity Node (`wokwi-dht22`)
- **Left Pane Question:** Wire `wokwi-dht22` (`VCC`, `SDA→Pin 2`, `NC` left empty, `GND`) with a `10 kΩ` pull-up resistor between `SDA` and `VCC` and print readings every `2000 ms`.
- **Fix Fault:** Polling DHT22 faster than `2000 ms` or wiring to `NC` (Pin 3) returns `NaN`.

### Lab `m6-l3`: Smart Security & Environmental Sensor Array
- **Components Covered:**
  - **PIR Motion (`wokwi-pir-motion-sensor`):** `VCC (5V)`, `OUT (Pin 4)`, `GND`.
  - **MQ-2 Gas (`wokwi-gas-sensor`):** `VCC (5V)`, `GND`, `AOUT (A0)`, `DOUT (Pin 5)`.
  - **IR Receiver (`wokwi-ir-receiver`, TSOP38238) + Remote:** `DAT (Pin 6)`, `GND`, `VCC` — **polarity reversal destroys IC immediately**.
  - **Soil Moisture (Real Hardware):** Power `VCC` from a digital GPIO pin during read only (`50 ms` ON → `analogRead` → OFF) to prevent galvanic probe corrosion!

---

## Module 7: Displays & Industry Serial Protocols (UART, I2C, SPI)

### Lab `m7-l1`: Shift Register (`74HC595`) & 7-Segment Counter
- **Left Pane Question:** Drive an 8-LED or `wokwi-7segment` display (`A–G, DP, COM`) using only 3 Arduino pins (`DS` Data `11`, `SHCP` Clock `12`, `STCP` Latch `8`) via `shiftOut()`.
- **Terminal Trap:** Check `common: "cathode"` vs `"anode"` on `wokwi-7segment`; put resistors on segments `A–G`, never a single shared resistor on `COM`.

### Lab `m7-l2`: I2C Bus — LCD 16×2 (`0x27`) & SSD1306 OLED (`0x3C`)
- **Left Pane Question:** Connect `board-ssd1306` (`VCC`, `GND`, `SCL→A5`, `SDA→A4`) or `wokwi-lcd1602` (`pins: "i2c"`) to display live temperature & distance readings on the same 2-wire I2C bus.
- **Theory:** Open-drain `SDA`/`SCL` lines with pull-up resistors, 7-bit I2C addressing (`0x27` LCD, `0x3C` OLED), running an I2C address scanner (`Wire.beginTransmission(addr)`).
- **Fix Fault:** Swapping `SDA` (`A4`) and `SCL` (`A5`) hangs I2C discovery (`No I2C devices found`).

### Lab `m7-l3`: Multi-Slave I2C (`MPU6050` + `DS1307`), 4×4 Keypad & KY-040 Encoder
- **Left Pane Question:** Share `A4`/`A5` between `wokwi-ds1307` (`0x68`) and `wokwi-mpu6050` (`0x68` default → tie `AD0` to `VCC` to shift to `0x69`!), and capture PIN entry via `wokwi-membrane-keypad` (`R1–R4`, `C1–C4`) or menu scroll via `wokwi-ky-040` (`CLK/DT/SW`).

### Lab `m7-l4`: SPI Bus — MFRC522 RFID (`3.3V`!) & MicroSD Data Logger
- **Left Pane Question:** Wire SPI (`MOSI=11`, `MISO=12`, `SCK=13`, `CS/SS=10`) to `wokwi-microsd-card` or `board-mfrc522` to log RFID badge taps to a CSV file.
- **Critical Hardware Hazard:** `board-mfrc522` **`VCC` MUST connect to `3.3V` ONLY** (`5V` fries the chip), and multiple SPI devices share `MOSI/MISO/SCK` while requiring **separate Chip Select (`CS`/`SDA`) pins** (e.g., `10` for SD, `9` for RFID).
