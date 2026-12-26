# IoT Component & Terminal Encyclopedia (Zero-to-Pro Hardware Guide)

> **Purpose:** Teach complete beginners and returning engineers how every popular IoT component works physically—how to identify its pins/legs, polarity, voltage limits, breadboard placement, and common failure modes—mapped 1-to-1 to exact Wokwi / SimuIDE tags and pin names.
>
> **Open-Source Asset Licensing Note (For SimuIDE Builders):**
> - **`@wokwi/elements` (`v1.9.2`, MIT License):** Open source (`github.com/wokwi/wokwi-elements`). Includes visual web components (`wokwi-arduino-uno`, `wokwi-esp32-devkit-v1`, `wokwi-led`, `wokwi-resistor`, `wokwi-pushbutton`, `wokwi-potentiometer`, `wokwi-buzzer`, `wokwi-servo`, `wokwi-dht22`, `wokwi-hc-sr04`, `wokwi-ssd1306`, `wokwi-lcd1602`, `wokwi-gas-sensor`, `wokwi-pir-motion-sensor`, `wokwi-mpu6050`, `wokwi-7segment`, `wokwi-ks2e-m-dc5`, etc.) — **free to download and bundle locally**.
> - **`wokwi/wokwi-boards` (No OSI Open-Source License):** Assets like `board-esp32-devkit-c-v4`, `board-ssd1306`, and `board-mfrc522` carry no MIT/Apache license in the repo. For production distribution, prefer MIT-licensed `@wokwi/elements` equivalents (`wokwi-esp32-devkit-v1`, `wokwi-ssd1306`) or custom team-drawn SVGs (like breadboards and `wokwi-relay-module` graphics).

---

## 1. Breadboard Internal Wiring (The Foundation)

Before plugging in a single component, you must know which holes inside a breadboard are connected by hidden metal clips underneath the plastic:

| Region | Label | Internal Connection | Common Mistake |
| --- | --- | --- | --- |
| **Power Rails (Side Columns)** | `+` (Red) & `-` (Blue/Black) | Connected **vertically** top-to-bottom. *(Check full-size 830 boards: some split the rails at row 30 — look for a break in the red/blue line!)* | Assuming `+` and `-` rails connect across left/right sides automatically (you must bridge them with jumper wires if using both sides). |
| **Terminal Strips (Center Grid)** | Rows `1–63`, Columns `a–e` & `f–j` | Each group of 5 holes (`a–e` on left, `f–j` on right) is connected **horizontally**. | Plugging both legs of a resistor or LED into the **same 5-hole row** shorts the component out! |
| **Center Ravine (Gap)** | Divider between `e` and `f` | **No electrical connection** crosses the center channel. | Putting a chip or 4-pin button entirely on one side shorts its opposite pins together. Always straddle DIP ICs and 4-pin buttons across the gap. |

### Wokwi vs. Legacy Repo Breadboard Pin Naming
> **Teammate Alignment Note:** Live Wokwi and the legacy `gemini-hackathoinf` `CircuitCanvas.tsx` format breadboard pin IDs differently:
> - **Live Wokwi (`wokwi-breadboard`, 830 pts):** Terminal holes `1t.a`–`63t.e` (top), `1b.f`–`63b.j` (bottom); Power rails `tp.1`–`tp.50`, `tn.1`–`tn.50`, `bp.1`–`bp.50`, `bn.1`–`bn.50`. (`wokwi-breadboard-half`: 30 cols / 25 rail pins; `wokwi-breadboard-mini`: 17 cols / no rails).
> - **Legacy `CircuitCanvas.tsx`:** `a1`–`e63`, `f1`–`j63`, `tp1`–`tp63`, `tn1`–`tn63`. All lesson JSONs in `curriculum/lessons/` use canonical live Wokwi naming (`1t.a`, `tp.1`) and note legacy aliases where relevant.

---

## 2. Passives, Polarity & Protection Parts

### 1. Resistor (`wokwi-resistor`)
- **Polarity:** **Non-polarized** (works identically in either orientation).
- **Physical Anatomy:** 2 axial metal leads; body painted with 4 or 5 color bands.
  - **220 Ω** (Red-Red-Brown-Gold): Standard LED current limiter at 5 V.
  - **330 Ω** (Orange-Orange-Brown-Gold): Safe LED limiter at 5 V / 3.3 V.
  - **1 kΩ** (Brown-Black-Red-Gold): Transistor base resistor / dim LED indicator.
  - **10 kΩ** (Brown-Black-Orange-Gold): Standard pull-up/pull-down resistor & voltage divider partner.
- **Wokwi Pins:** `1`, `2`.

### 2. Capacitor (Ceramic vs. Electrolytic)
- **Ceramic Disk / MLCC:** **Non-polarized** (either leg works; used for `100 nF` decoupling across `VCC`/`GND`).
- **Aluminum Electrolytic:** **Strictly Polarized!**
  - **Positive (`+` / Anode):** **Longer** leg.
  - **Negative (`-` / Cathode):** **Shorter** leg + vertical **grey/white stripe with minus (`-`) signs** printed on the cylinder.
  - **Hazard:** Reverse voltage or overvoltage heats the electrolyte and can pop/vent the can.

### 3. Diode (`1N4007` Rectifier / Flyback)
- **Polarity:** **Strictly Polarized** (one-way current valve from Anode to Cathode).
- **Physical Identification:** Small black cylinder with a **silver/white painted ring (band)** near one end.
  - **Anode (`+`):** Unmarked end (current enters here).
  - **Cathode (`-`):** **Banded end** (current exits here).
- **IoT Rule (Flyback Protection):** Always wire a `1N4007` **reverse-parallel** across inductive loads (relay coils, DC motors, solenoids): **Cathode (silver band) → `+VCC`**, **Anode → switching transistor collector/drain**. Without it, collapsing magnetic fields spike >50 V and reset or kill the MCU.

### 4. Tactile Pushbutton (`wokwi-pushbutton`, `wokwi-pushbutton-6mm`)
- **Polarity:** Non-polarized, **but internal pin pairing trips up 80% of beginners.**
- **Physical Anatomy (4 pins):** Two internal metal rails run underneath:
  - `1.l` is **permanently shorted** to `1.r`.
  - `2.l` is **permanently shorted** to `2.r`.
  - Pressing the button bridges side `1` to side `2`.
- **Golden Wiring Rule:** Wire to **diagonally opposite corners** (e.g., `1.l` and `2.r`) or place straddling the breadboard center trench so you can never accidentally short the permanently connected side.
- **Wokwi Pins:** `1.l`, `1.r`, `2.l`, `2.r`.

### 5. SPDT Slide Switch (`wokwi-slide-switch`) & DIP Switch (`wokwi-dip-switch-8`)
- **Slide Switch Pins (3 legs):**
  - `1`: Left throw
  - `2`: **Common (center pin)** — connects to `1` when slid left, or `3` when slid right.
  - `3`: Right throw
- **DIP Switch (`wokwi-dip-switch-8`):** 8 independent SPST toggle switches (`1a..8a` to `1b..8b`); pair with `INPUT_PULLUP` or 10 kΩ pull-downs.

---

## 3. LEDs, Displays & Audio Indicators

### 6. Standard 5mm LED (`wokwi-led`)
- **Polarity:** **Strictly Polarized** (lights only when forward-biased).
- **3 Ways to Spot Positive vs. Negative on a Real LED:**
  1. **Leg Length:** **Longer rod/leg = Anode (`+`)**; **Shorter rod/leg = Cathode (`-`)**.
  2. **Plastic Rim Notch:** Look at the circular base rim of the plastic dome — there is a **flat edge** on the **Cathode (`-`)** side (helpful if someone cut the legs equal!).
  3. **Inside the Clear Dome:** Look through the plastic lens — the **larger triangular metal flag (anvil)** inside holds the LED die and is the **Cathode (`-`)**; the smaller post is the **Anode (`+`)**.
- **Electrical Spec:** Forward voltage $V_f \approx 1.8\text{–}2.2\text{ V}$ (Red/Yellow/Green) or $3.0\text{–}3.3\text{ V}$ (Blue/White). Typical safe current: $5\text{–}20\text{ mA}$.
- **Hazard:** Connecting an LED straight from `5V` or a GPIO pin to `GND` without a series resistor causes a near-short (>100 mA) and burns out the LED or the microcontroller pin.
- **Wokwi Pins:** `A` (Anode `+`), `C` (Cathode `-`).

### 7. RGB LED (`wokwi-rgb-led`)
- **Polarity:** **Strictly Polarized** (4 legs: Red, Green, Blue, plus one Common).
- **Physical Identification:** The **longest leg is ALWAYS `COM` (Common)**.
  - **Common Cathode (`common: "cathode"`):** `COM` goes to `GND`; drive `R`, `G`, `B` pins `HIGH` (or PWM) through **3 separate 220 Ω resistors** (never share 1 resistor on `COM`, or colors dim unevenly!).
  - **Common Anode (Wokwi default!):** `COM` goes to `5V`/`3V3`; drive `R`, `G`, `B` pins `LOW` (`255 - val` in PWM) to turn colors ON.
- **Wokwi Pins:** `R`, `G`, `B`, `COM`.

### 8. Addressable NeoPixel / WS2812B (`wokwi-neopixel`)
- **Polarity:** **Strictly Polarized** (3 active connections + 1 chain out).
- **Wokwi Pins:** `VDD` (`+5V`), `VSS` (`GND`), `DIN` (Data In from MCU via optional 330 Ω–470 Ω signal resistor), `DOUT` (Data Out to next LED's `DIN`).
- **Rule:** Never wire `DOUT` to the Arduino — signal flows strictly `MCU → DIN → DOUT → next DIN`.

### 9. Piezo Buzzer (`wokwi-buzzer`)
- **Polarity:** Active buzzers are **Strictly Polarized** (passive piezo discs tolerate reversal briefly, but always honor markings).
- **Physical Identification:** `+` printed on top housing, **Red wire / longer leg = Positive**; **Black wire / shorter leg = Negative**.
  - **Active Buzzer:** Contains internal oscillator — apply `5V` (`digitalWrite(pin, HIGH)`) and it beeps at a fixed pitch.
  - **Passive Buzzer:** Needs an oscillating square wave (`tone(pin, freq_hz)`) to play melodies.
- **Wokwi Pins:** `1` = **Negative (Black)**, `2` = **Positive (Red)**. *(Watch out: pin `1` is negative in Wokwi!)*

### 10. 7-Segment Display (`wokwi-7segment`)
- **Terminals:** 8 LED segments (`A` top, `B` top-right, `C` bottom-right, `D` bottom, `E` bottom-left, `F` top-left, `G` middle, `DP` decimal point) + `COM` (or `DIG1`–`DIG4`).
- **Common Cathode vs. Common Anode:** Just like RGB LEDs, Wokwi defaults to `common: "anode"` unless `common: "cathode"` is set. Always put current-limiting resistors (220 Ω–330 Ω) on each segment pin `A–G`, not a single shared resistor on `COM`.

### 11. 16×2 Character LCD (`wokwi-lcd1602`)
- **Two Modes in Engineering Kits:**
  - **Parallel Mode (`pins: "full"`, 16 pins):** `VSS` (`GND`), `VDD` (`5V`), `V0` (contrast pot wiper), `RS` (Register Select), `RW` (`GND` for write), `E` (Enable), `D4–D7` (4-bit data), `A` (backlight `+`), `K` (backlight `-`). Uses 6+ MCU pins.
  - **I2C Backpack Mode (`pins: "i2c"`, 4 pins, addr `0x27`):** `GND`, `VCC` (`5V`), `SDA` (`A4` Uno / `GPIO 21` ESP32), `SCL` (`A5` Uno / `GPIO 22` ESP32). Uses only 2 data pins!

### 12. SSD1306 OLED 128×64 Display (`board-ssd1306`)
- **Polarity:** **Strictly Polarized** (swap `VCC`/`GND` and the charge-pump IC dies).
- **Wokwi Pins:** `GND`, `VCC` (`3.3V–5V`), `SCL` (I2C Clock), `SDA` (I2C Data, default addr `0x3C`). *(Note: Legacy repo uses deprecated `wokwi-ssd1306` with `DATA`/`CLK`/`VIN`/`GND`; prefer `board-ssd1306` in new designs.)*

---

## 4. Popular Engineering IoT Sensors & Inputs

### 13. Potentiometer (`wokwi-potentiometer`)
- **Polarity:** Outer pins non-polarized (swapping outer pins flips clockwise/counter-clockwise direction).
- **Physical Anatomy (3 pins):**
  - Left outer pin (`GND` in Wokwi): `0 V`
  - **Center pin (`SIG`)**: Variable **wiper** voltage ($0\text{–}V_{cc}$) → wire to Analog Input (`A0`, or `ADC1` like `GPIO 34` on ESP32).
  - Right outer pin (`VCC` in Wokwi): `+5V` / `+3.3V`.

### 14. Photoresistor / LDR (`wokwi-photoresistor-sensor`) & NTC Thermistor (`wokwi-ntc-temperature-sensor`)
- **Bare 2-Pin LDR / NTC:** Non-polarized variable resistor. Must be wired with a fixed `10 kΩ` resistor as a **Voltage Divider** so the MCU ADC reads voltage (`V_out = Vcc * R_bottom / (R_top + R_bottom)`).
- **4-Pin Breakout Module (`wokwi-photoresistor-sensor`):** Includes built-in divider + LM393 comparator pot:
  - `VCC` (`3.3V–5V`), `GND`, `AO` (analog light voltage), `DO` (digital threshold trigger).
- **3-Pin NTC Module (`wokwi-ntc-temperature-sensor`):** `VCC`, `OUT` (analog voltage), `GND`.

### 15. HC-SR04 Ultrasonic Distance Sensor (`wokwi-hc-sr04`)
- **Polarity:** **Strictly Polarized** (`5V` supply).
- **Wokwi Pins (4 pins):**
  - `VCC`: `+5V` (requires 5V for ultrasonic transducer driver).
  - `TRIG`: Digital **OUTPUT** from MCU (10 µs HIGH pulse triggers 8× 40 kHz sonar bursts).
  - `ECHO`: Digital **INPUT** to MCU (stays HIGH for round-trip flight time: $\text{distance\_cm} = \frac{t_{\mu s} \times 0.0343}{2} \approx \frac{t_{\mu s}}{58}$).
  - `GND`: Ground.
- **ESP32 Hazard:** `ECHO` outputs **5V**! When wiring HC-SR04 to a 3.3V ESP32, pass `ECHO` through a **1 kΩ + 2 kΩ voltage divider** (steps 5V down to 3.33V) before the ESP32 GPIO pin.

### 16. DHT22 Digital Temp & Humidity (`wokwi-dht22`)
- **Polarity:** **Strictly Polarized.**
- **Physical Pinout (Front grid facing you, left-to-right):**
  1. `VCC` (`3.3V–5V`)
  2. `SDA` (Single-wire bidirectional data — place a `4.7 kΩ–10 kΩ` pull-up resistor between `SDA` and `VCC` on bare 4-pin units)
  3. `NC` (No Connection — leave empty)
  4. `GND` (Ground)

### 17. PIR Motion Sensor (`wokwi-pir-motion-sensor`, HC-SR501)
- **Wokwi Pins:** `VCC` (`5V`), `OUT` (Digital `3.3V` HIGH when human IR motion detected), `GND`.
- **Real-Hardware Tip:** Includes two orange trim pots for **Sensitivity** and **Time Delay**, plus a warm-up period (~30 s on real hardware).

### 18. MQ-2 Gas & Smoke Sensor (`wokwi-gas-sensor`)
- **Wokwi Pins:** `VCC` (**5V** — internal heater coil needs 5V), `GND`, `AOUT` (analog gas ppm voltage), `DOUT` (active-LOW digital threshold alarm).
- **Note:** Exact Wokwi ID is `wokwi-gas-sensor` (not `wokwi-mq2`).

### 19. Soil Moisture Sensor (Real-Hardware IoT Staple)
- **Terminals:** 2-pin corrosion-prone fork probe wired to LM393 module (`VCC`, `GND`, `DO`, `AO`).
- **Engineering Pro Tip:** Leaving `VCC` powered 24/7 causes rapid electrolysis corrosion of the fork plating. Power `VCC` from a GPIO pin (or transistor) ONLY during the 50 ms measurement window, then turn it OFF! *(If absent from starter simulator palette, model via `wokwi-potentiometer` analog impedance or add custom sensor chip in Wave 2.)*

### 20. IR Receiver (`wokwi-ir-receiver`, TSOP38238) & IR Remote (`wokwi-ir-remote`)
- **Polarity:** **Strictly Polarized** (swapping `VCC` and `GND` destroys the demodulator IC instantly).
- **Wokwi Pins:** `DAT` (active-LOW demodulated 38 kHz NEC signal → digital/interrupt pin), `GND`, `VCC` (`3.3V–5V`).

### 21. KY-040 Rotary Encoder (`wokwi-ky-040`) & 4×4 Keypad (`wokwi-membrane-keypad`)
- **KY-040 (5 pins):** `CLK` (Phase A), `DT` (Phase B — compare `CLK` vs `DT` edges to detect CW vs CCW rotation), `SW` (push-shaft button shorted to `GND`), `VCC`, `GND`.
- **4×4 Keypad (8 pins):** `R1–R4` (4 rows), `C1–C4` (4 columns). Pressing a key bridges one Row to one Column (no power pin required).

### 22. MPU6050 6-Axis IMU (`wokwi-mpu6050`) & DS1307 RTC (`wokwi-ds1307`)
- **MPU6050 Pins:** `VCC`, `GND`, `SCL`, `SDA` (I2C addr `0x68`), `AD0` (tie to `VCC` for `0x69` if sharing bus), `INT` (data-ready interrupt).
- **DS1307 RTC Pins:** `5V`, `GND`, `SDA`, `SCL` (I2C addr `0x68` — conflicts with `MPU6050` unless `MPU6050:AD0` is tied HIGH to `0x69`!).

---

## 5. Actuators, Drivers & High-Power Switching

### 23. SG90 Micro Servo Motor (`wokwi-servo`)
- **Polarity:** **Strictly Polarized.**
- **Wire Color Standard:**
  - **Brown / Black (`GND`)**: Ground (tie to external 5V PSU GND **AND** MCU GND!).
  - **Red (`V+`)**: `+5V` (4.8V–6V; power external PSU for >1 servo so MCU regulator doesn't brown out).
  - **Orange / Yellow / White (`PWM`)**: 50 Hz control pulse (`1000 µs` = 0°, `1500 µs` = 90°, `2000 µs` = 180°).

### 24. Relay Module (`wokwi-relay-module`)
- **Two Isolated Sides:**
  - **Low-Voltage Control Side:** `VCC` (`5V`), `GND`, `IN` (Signal from MCU). *Note: Standard optocoupler relay modules and Wokwi `wokwi-relay-module` (`transistor: "npn"`) are **Active-LOW** (`IN = LOW` energizes coil and closes `COM–NO`; `IN = HIGH` or floating keeps `COM–NC` closed).*
  - **High-Voltage Load Side (Screw Terminals):**
    - `COM` (Common): Incoming load power wire.
    - `NO` (Normally Open): Disconnected at rest; closes when relay triggers (use for lights/pumps!).
    - `NC` (Normally Closed): Connected at rest; opens when relay triggers.

### 25. NPN Transistor (`2N2222`) & L298N Motor Driver / Stepper (`wokwi-a4988` + `wokwi-stepper-motor`)
- **`2N2222` (TO-92 flat side facing you, pins down, L→R):** Pin 1 **Emitter (`E` → GND)**, Pin 2 **Base (`B` ← 1 kΩ ← MCU GPIO)**, Pin 3 **Collector (`C` → Load `-`)**. Always place a `1N4007` flyback diode across inductive loads!
- **L298N Dual H-Bridge:** `12V` (Motor PSU `+`), `GND` (**must tie to MCU GND!**), `5V` (Logic), `ENA/ENB` (PWM speed), `IN1–IN4` (direction), `OUT1–OUT4` (DC motors).
- **A4988 Stepper Driver (`wokwi-a4988` + `wokwi-stepper-motor`):** `STEP` (pulse = 1 microstep), `DIR` (HIGH/LOW direction), `VDD`/`GND` (logic), `VMOT`/`GND` (motor power), `1A/1B/2A/2B` (coil pairs).

### 26. MFRC522 RFID (`board-mfrc522`) & MicroSD Card (`wokwi-microsd-card`) — SPI Bus
- **MFRC522 RFID:** **STRICTLY 3.3V POWER!** Connecting `VCC` to `5V` permanently destroys the MFRC522 IC. Uses SPI: `SCK`, `MOSI`, `MISO`, `SDA` (Chip Select `SS`), `RST`, `GND`, `VCC` (`3.3V`).
- **MicroSD (`wokwi-microsd-card`):** `VCC` (`5V` on level-shifted breakout), `GND`, `DI` (`MOSI`), `DO` (`MISO`), `SCK`, `CS` (Chip Select).

---

## 6. Popular IoT Microcontrollers & Language Compatibility Matrix

### Board Terminal & Pin Safety Reference
1. **Arduino Uno (`wokwi-arduino-uno`, ATmega328P, 5V Logic):**
   - Digital `0` (`RX`), `1` (`TX`) — avoid while debugging over Serial!
   - External Interrupts: `2` (`INT0`), `3` (`INT1`).
   - Hardware PWM (`~`): `3, 5, 6, 9, 10, 11`.
   - SPI: `10` (`SS`), `11` (`MOSI`), `12` (`MISO`), `13` (`SCK` + onboard `L` LED).
   - I2C: `A4` (`SDA`), `A5` (`SCL`).
   - *Wokwi Simulation Note:* `5V`, `VIN`, `GND.1–GND.3`, `0–13`, `A0–A5` are active; `3.3V`, `IOREF`, `AREF`, `RESET` are artwork-only in `@wokwi/elements`.
2. **ESP32 (`board-esp32-devkit-c-v4` / `wokwi-esp32-devkit-v1`, 3.3V Logic):**
   - **Never feed 5V into GPIO pins!** Use a voltage divider on 5V sensor outputs (`ECHO`, `AOUT`).
   - **Never touch `GPIO 6–11` (`CLK`, `D0–D3`, `CMD`):** Connected internally to SPI Flash (using them crashes/bricks boot).
   - **Strapping Pins (`GPIO 0, 2, 5, 12, 15`):** Read at boot — pulling `GPIO 12` HIGH or `GPIO 0` LOW at power-up prevents normal boot.
   - **Input-Only (`GPIO 34, 35, 36/VP, 39/VN`):** Cannot be outputs (`LED`/`Relay` won't work) and have **no internal pull-up/pull-down resistors** (must add external `10 kΩ`).
   - **ADC1 vs. ADC2 Wi-Fi Trap:** Use **ADC1 (`GPIO 32–39`)** for analog sensors whenever Wi-Fi is active; **ADC2 (`0, 2, 4, 12–15, 25–27`)** conflicts with the Wi-Fi MAC and fails!
   - **Default I2C:** `GPIO 21` (`SDA`), `GPIO 22` (`SCL`).

### Universal IoT Board Language Matrix
| Board / Family | Architecture | Native / Primary Languages | Bare-Metal & Low-Level Languages | SimuIDE Execution Path |
| --- | --- | --- | --- | --- |
| **Arduino Uno / Nano / Mega** | 8-bit AVR (`ATmega328P`/`2560`) | **Arduino C++** (`.ino` / Wiring) | **Bare-Metal AVR C** (`avr-gcc`, `<avr/io.h>`), **AVR Assembly** (`.S` / inline `__asm__`) | Compiles via `arduino-cli` (`arduino:avr:uno`) → runs live in browser on **`avr8js`** |
| **ESP32 / ESP32-S3 / C3** | Xtensa LX6/LX7 / RISC-V | **Arduino C++** (`esp32:esp32:esp32`), **MicroPython** / CircuitPython | **ESP-IDF Embedded C** (FreeRTOS, `driver/gpio.h`), **Rust** (`esp-rs`), Xtensa/RISC-V Assembly | Compiles via `arduino-cli` (`esp32:esp32:esp32`); Wave 3 simulation requires behavioral runner or QEMU/WASM |
| **Raspberry Pi Pico** | Dual ARM Cortex-M0+ (`RP2040`) / `RP2350` | **MicroPython** / CircuitPython, **Pico C/C++ SDK**, Arduino-Pico | **ARM Cortex-M Bare-Metal C**, **ARM Thumb Assembly**, **Rust** (`rp-rs` / Embassy) | Reference coverage in curriculum matrix (`wokwi-pi-pico` / `board-pi-pico-w`) |
| **STM32 Blue Pill / Nucleo** | 32-bit ARM Cortex-M | **STM32Cube C/C++** (HAL / LL), STM32duino | **ARM Bare-Metal C** (CMSIS), **ARM Assembly**, **Rust** (`stm32-rs`), MicroPython | Reference coverage in curriculum matrix (`board-stm32-bluepill`) |

---

## 7. Top 6 "Magic Smoke" & Silent Failure Checklist

1. **Missing Resistor on LED:** Current spikes past 40 mA MCU pin limit → burns LED and GPIO driver.
2. **Reversed Polarity (`VCC` ↔ `GND`):** Destroys electrolytic caps, IR receivers, OLEDs, ESP32, and MFRC522.
3. **Floating Digital Input:** Unconnected button pin picks up 50/60 Hz ambient noise → random ghost triggers. Fix: `INPUT_PULLUP` or external `10 kΩ`.
4. **Missing Common Ground:** External 5V/12V PSU powers motor/servo/relay, but `GND` isn't tied to MCU `GND` → erratic signals or dead actuators.
5. **Inductive Kickback (No Flyback Diode):** Relay/motor switch-off generates reverse high-voltage spike → resets MCU or fries BJT/MOSFET.
6. **5V Signal into 3.3V Pin:** Feeding 5V `HC-SR04 ECHO` or powering `MFRC522` from `5V` → permanently damages 3.3V silicon.
