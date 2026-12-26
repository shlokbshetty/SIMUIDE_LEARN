# SimuIDE Zero-to-Hero IoT Course Syllabus & UI Contract

> **Mission:** Take engineering students and hardware returners from zero electronics knowledge (reading LED legs and breadboard holes) to writing C, Bare-Metal Registers, Assembly, MicroPython, and ESP32 Wi-Fi/MQTT IoT firmware—guided by a deterministic physics checker and a Socratic AI Lab Tutor.

---

## 1. Split-Pane Lesson Window UX Contract (For Frontend & AI Tutor Team)

Every lesson JSON under `curriculum/lessons/` is explicitly structured for a **fixed 2-pane split layout**:

| Region | Behavior | Contents |
| --- | --- | --- |
| **Left Pane (Always Visible — Never Toggled Away)** | Scrollable coaching column (~38–42% width) | 1. **Lesson Question & Acceptance Target** (`leftPane.questionPrompt`)<br/>2. **Component Terminal Anatomy Cards** (physical leg/notch cues + exact pin table)<br/>3. **7-Step Guided Lab Stepper** (Theory → Calculate → Build → Measure → Explain → Fix Fault → Challenge)<br/>4. **"How to Tackle It" 4-Level Hint Drawer** + **Run Checker** button<br/>5. **Embedded AI Tutor Chat** explaining *how* the learner is doing based on deterministic checker feedback (never overrides physics!) |
| **Right Pane (Single Workspace Toggle: `Canvas` ↔ `Code`)** | Toggle switch in pane header (`[ Simulation Canvas \| Code Editor ]`) | • **Canvas Mode (Default):** Microcontroller board, breadboard, allowed lesson components, live probes (voltmeter/ammeter), and Start/Stop simulation.<br/>• **Code Mode (Right-Side Toggle Only):** Multi-language code window (`Arduino C++`, `Bare-Metal Embedded C`, `AVR Assembly`, `ESP-IDF C`, `MicroPython`) where students write and compile firmware for the components on the canvas while keeping Left Pane hints & AI tutor visible. |

---

## 2. SimuIDE 7-Step Pedagogical Loop & 4-Level Hint Ladder

Adapting the pedagogy defined in `message-1.txt`:

1. **Theory:** Concise concept + single governing formula ($V = I \cdot R$, $V_{\text{out}} = V_{\text{in}} \frac{R_2}{R_1+R_2}$, $d = \frac{t \cdot 0.0343}{2}$).
2. **Calculate:** Student enters predicted value (e.g., `13.6 mA` or `2.5 V`) **before** powering on.
3. **Build:** Student wires components on the right-pane Canvas and toggles to the Code window to write/adapt firmware.
4. **Measure:** Student runs simulation and reads voltmeter/ammeter/serial values.
5. **Explain:** Student accounts for any gap between prediction and measurement (e.g., forgetting the 2.0 V LED forward drop).
6. **Fix a Fault:** Simulator loads `faultDiagram` / broken code (e.g., reversed LED, missing resistor, floating pin, wrong breadboard row); student diagnoses and repairs it.
7. **Challenge:** Open-ended adaptation with no step-by-step guide, graded by deterministic `checkerRules`.

### 4-Level Escalating AI Tutor Hints (`leftPane.hints`)
- **Level 1 (Ask Expected):** *"What voltage/current did you expect at `led1:A`, and why?"*
- **Level 2 (Point):** *"Inspect `led1:C` and `uno:GND.1` — trace whether current has a return path."*
- **Level 3 (Explain Concept):** *"An LED only conducts from Anode (`+`, longer leg) to Cathode (`-`, flat edge)."*
- **Level 4 (Show Fix + Variant):** Exact wiring/code fix (locked in Graded/Exam mode if `maxAutoHintLevel: 2`), followed by a similar mini-challenge.

---

## 3. Master 10-Module / 30-Lab Curriculum Map

### Wave 1 — Hackathon 30h Runnable Core (Arduino Uno / `avr8js` + 8 Core Parts + Wave 1.5 LDR/RGB)
*Target components: `wokwi-arduino-uno`, `wokwi-breadboard-half`, `wokwi-resistor`, `wokwi-led`, `wokwi-pushbutton`, `wokwi-potentiometer`, `wokwi-buzzer`, `wokwi-servo` (+ optional Wave 1.5 `wokwi-photoresistor-sensor`, `wokwi-rgb-led`, `wokwi-slide-switch`).*

| Module | Lab ID | Title | Key Hardware & Terminal Focus | Code Languages Covered |
| --- | --- | --- | --- | --- |
| **M0: Zero-Start** | `m0-l1` | Breadboard Anatomy & Continuity | Vertical power rails (`tp`/`tn`) vs. 5-hole terminal strips & center gap | Hardware-only (No MCU code) |
| **M0: Zero-Start** | `m0-l2` | Component Legs, Bands & Polarity | LED long leg/flat rim (`A`/`C`), Resistor non-polarized, Diode band, Cap stripe | Hardware-only + Inspection quiz |
| **M1: DC Circuits** | `m1-l1` | Pick a Resistor & Measure LED Current | Ohm's Law, KVL, $I = (5\text{V} - V_f)/R$, `220 Ω` vs `1 kΩ` | Arduino C++ (5V pin), Bare-Metal C |
| **M1: DC Circuits** | `m1-l2` | Series vs. Parallel LEDs & Magic Smoke | Shared vs. per-LED resistors, Red vs. Blue $V_f$ mismatch | Arduino C++, Bare-Metal C |
| **M1: DC Circuits** | `m1-l3` | RGB LED Color Mixing *(Wave 1.5)* | 4-pin longest leg `COM` (Anode vs Cathode), 3 resistors | Arduino C++, Bare-Metal C |
| **M2: Digital Out** | `m2-l1` | Blink & Smart Traffic Light | `pinMode`, `digitalWrite`, `delay`, safe pin current (<20 mA) | Arduino C++, Bare-Metal C, AVR ASM |
| **M2: Digital Out** | `m2-l2` | Under the Hood: C Registers & Assembly | `DDRB`, `PORTB`, bitwise `\|=` / `&= ~`, `avr-gcc` → `SBI`/`CBI`/`RJMP` | Arduino C++, Bare-Metal C, AVR ASM |
| **M2: Digital Out** | `m2-l3` | Active vs. Passive Buzzer | `wokwi-buzzer` (`2`=`+`, `1`=`-`), `tone()` square wave vs DC HIGH | Arduino C++, Bare-Metal C, AVR ASM |
| **M3: Digital In** | `m3-l1` | Pushbutton Anatomy & Floating Pins | `1.l/1.r` vs `2.l/2.r` diagonal rule, floating pin electromagnetic noise | Arduino C++, Bare-Metal C |
| **M3: Digital In** | `m3-l2` | Pull-Ups (`INPUT_PULLUP`) & Debouncing | External `10 kΩ` pull-down vs internal pull-up, `PINB`/`PIND`, state-change + `millis` debounce | Arduino C++, Bare-Metal C, AVR ASM |
| **M4: Analog In** | `m4-l1` | Potentiometer & 10-Bit ADC Math | `GND/SIG/VCC` wiper, `analogRead` (0–1023 → 0–5.0 V), `Serial.begin` | Arduino C++, Bare-Metal C (`ADMUX`) |
| **M4: Analog In** | `m4-l2` | Servo Dial Control & PWM Intro | `wokwi-servo` (`GND/V+/PWM`), `Servo.h` 50 Hz pulses (`1–2 ms`) | Arduino C++, Bare-Metal C (`Timer1`) |
| **M4: Analog In** | `m4-l3` | Photoresistor (LDR) Voltage Divider *(Wave 1.5)* | `AO` vs `DO`, $V_{\text{out}}$ divider formula, automatic night light | Arduino C++, Bare-Metal C |

### Wave 2 — Full Engineering IoT Expansion (Modules 5–7, 10 Labs)
- **M5 (Timing, Actuators & Drivers):**
  - `m5-l1`: Non-blocking `millis()` multitasking + External Hardware Interrupts (`INT0` Pin 2, `ISR`, `volatile`)
  - `m5-l2`: Hardware PWM Dimming (`analogWrite` / Timer0/1 duty cycle) + RGB color mixing
  - `m5-l3`: High-Load Switching — `2N2222` NPN Transistor (`E-B-C`), Relay Module (`VCC/GND/IN` active-LOW + `COM/NO/NC`), `1N4007` Flyback Diode, L298N & A4988 Stepper
- **M6 (Popular IoT Sensors):**
  - `m6-l1`: HC-SR04 Ultrasonic Parking Sensor (`TRIG`/`ECHO`, `pulseIn`, `us / 58` cm)
  - `m6-l2`: DHT22 Temp & Humidity (`VCC/SDA/NC/GND`, pull-up resistor, CRC timing)
  - `m6-l3`: PIR Motion (`HC-SR501`), MQ-2 Gas (`wokwi-gas-sensor`), Soil Moisture (anti-corrosion pulsed reading), IR Receiver (`TSOP38238`) + Remote
- **M7 (Displays & Serial Protocols — UART, I2C, SPI):**
  - `m7-l1`: `74HC595` Shift Register + 7-Segment Display (`COM` Anode/Cathode)
  - `m7-l2`: I2C Bus (`A4 SDA`, `A5 SCL`) — 16×2 LCD I2C (`0x27`) & SSD1306 OLED (`board-ssd1306`, `0x3C`) Weather Dashboard
  - `m7-l3`: Multi-Device I2C (`MPU6050` `0x68` + `AD0` `0x69` + `DS1307`), 4×4 Matrix Keypad & KY-040 Rotary Encoder
  - `m7-l4`: SPI Bus (`10–13`) — MFRC522 RFID (**strictly 3.3 V!**) & MicroSD Data Logger

### Wave 3 — ESP32, Multi-Language IoT & Cloud Capstones (Modules 8–9, 7 Labs)
- **M8 (ESP32 Hardware & Firmware Foundations):**
  - `m8-l1`: ESP32 3.3V Safety, Strapping Pins (`0/2/5/12/15`), Input-Only (`34–39`), Flash Pins (`6–11` Do-Not-Use), ADC1 vs. ADC2 Wi-Fi Trap, HC-SR04 `5V→3.3V` Divider *(Languages: Arduino C++, ESP-IDF C, MicroPython)*
  - `m8-l2`: ESP32 LEDC PWM, Remappable I2C (`GPIO 21/22`), FreeRTOS Dual-Core Tasks *(Languages: Arduino C++, ESP-IDF C, MicroPython)*
- **M9 (Connected Cloud IoT & Capstones):**
  - `m9-l1`: Wi-Fi Station/AP Scanner (`Wokwi-GUEST`) & Local HTTP Control Web Server *(Arduino C++, ESP-IDF C, MicroPython)*
  - `m9-l2`: HTTP REST Client, JSON Payloads & NTP Real-Time Clock *(Arduino C++, MicroPython)*
  - `m9-l3`: MQTT Telemetry Pub/Sub (`PubSubClient` / `umqtt.simple`) + Bidirectional Relay/LED Control + Deep Sleep & OTA concepts *(Arduino C++, ESP-IDF C, MicroPython)*
  - `m9-l4`: **3 Final Capstones:** (1) Smart Weather Telemetry Node, (2) Automated Smart Irrigation Controller, (3) Smart RFID/Keypad Door Lock + Cloud Alert

---

## 4. Pre-Module Skip Quizzes (3-Question Diagnostic Gate)

Students with prior electronics experience can pass a 3-question check to unlock the next module immediately:
- **Skip M0/M1:** (1) Identify LED Anode vs. Cathode without a multimeter; (2) Explain why two resistor leads in `1t.a` and `1t.e` short out; (3) Calculate $R$ for a 2.0 V LED at 15 mA on a 5 V pin ($200\text{ }\Omega \rightarrow 220\text{ }\Omega$).
- **Skip M2:** (1) Write `DDRB`/`PORTB` equivalent of `pinMode(13, OUTPUT); digitalWrite(13, HIGH);`; (2) Contrast active vs. passive buzzer; (3) Explain why `delay(1000)` blocks button polling.
- **Skip M3:** (1) Predict `digitalRead()` output on an unpressed floating button vs `INPUT_PULLUP`; (2) Wire a 4-pin button across a breadboard trench without shorting; (3) Fix bounce glitches using `millis()`.
- **Skip M4:** (1) Convert `analogRead()` `512` at 5.0 V Vref to volts (`2.50 V`); (2) Identify the wiper pin on a potentiometer; (3) Compute LDR voltage divider output when $R_{\text{LDR}} = 10\text{ k}\Omega$ and $R_{\text{fixed}} = 10\text{ k}\Omega$.
- **Skip M5–M7:** Explain `volatile` in ISRs, flyback diode orientation across a relay coil, I2C address conflict resolution (`MPU6050 AD0`), and why MFRC522 fails/fries on 5 V.
- **Skip M8:** Name 3 ESP32 strapping pins, explain why `GPIO 34` cannot drive an LED or use `INPUT_PULLUP`, and explain why `ADC2` fails during `WiFi.begin()`.
