# Wave 1 Lesson Plan: Zero-Start Hardware to Arduino Uno Core (Modules 0–4)

> **Engine Scope:** Runs 100% natively on **Arduino Uno (`wokwi-arduino-uno`)** via `avr8js` + Nodal DC Solver. Uses the **8 core MVP parts** (`Uno`, `Breadboard`, `Resistor`, `LED`, `Pushbutton`, `Potentiometer`, `Buzzer`, `Servo`) plus Wave 1.5 optional (`RGB LED`, `Photoresistor`, `Slide Switch`).
> **UI Layout:** Every lesson places Question + Terminal Card + Hints + AI Tutor on the **Left Pane**, and toggles ONLY the **Right Pane** between **Canvas** and **Code**.

---

## Module 0: Hardware Survival Kit (No Code Yet)

### Lab `m0-l1`: Breadboard Anatomy & Continuity
- **Left Pane Question:** Place a half breadboard (`wokwi-breadboard-half`), power the top `+`/`-` rails from `uno:5V` and `uno:GND.1`, and light an LED using two separate terminal rows without shorting across the same 5-hole strip.
- **Terminal Cards:**
  - `wokwi-breadboard-half`: Top/bottom rails (`tp.1..25`, `tn.1..25`) run **horizontally along the strip** (vertically when board is rotated 90°); center holes `1t.a..e` and `1b.f..j` connect in 5-hole columns and **never cross the center trench**.
- **7-Step Flow:**
  1. *Theory:* Breadboard internal bus clips connect 5 holes per column half (`a-e` isolated from `f-j`).
  2. *Calculate:* If `tp.1` connects to `uno:5V`, what voltage appears at `tp.15`? (`5.0 V`). What about `1t.a` vs `1b.f`? (`Open / isolated`).
  3. *Build:* Wire `uno:5V → bb:tp.1`, `uno:GND.1 → bb:tn.1`, `bb:tp.5 → r1:1 (220Ω)`, `r1:2 → bb:5t.a`, `led1:A → bb:5t.e`, `led1:C → bb:6t.e`, `bb:6t.a → bb:tn.5`.
  4. *Measure:* Probe `5t.c` (`~5.0V`? No — after 220Ω drop, `~2.0V` at LED anode!) and `6t.c` (`0.0V`).
  5. *Explain:* Why does putting both `led1:A` and `led1:C` in `5t.a` and `5t.b` keep the LED dark? (Dead short across the 5-hole clip).
  6. *Fix Fault:* `faultDiagram` puts both resistor legs in row `5t.a` and `5t.e` (bypassing the resistor!). Student separates resistor across rows `3t.a → 5t.a`.
  7. *Challenge:* Move the LED circuit across the center trench (`5t.e → 5b.f`) cleanly using a jumper bridge.
- **Tutor Hints:** (1) "Check which holes share an underlying metal clip." (2) "Look at `led1:A` and `led1:C` row numbers." (3) "Holes in the same `t.a–e` column are connected together." (4) "Move `led1:C` to column `6t.e` and wire `6t.a` to `tn.5`."

### Lab `m0-l2`: Component Legs, Color Bands & Polarity Identification
- **Left Pane Question:** Identify the positive and negative terminals of an LED, electrolytic capacitor, diode, and 4-band resistor, then wire a polarized LED circuit correctly on the right canvas.
- **Terminal Cards:**
  - `wokwi-led`: Longer leg = `A` (Anode `+`); shorter leg + flat rim edge + larger internal anvil flag = `C` (Cathode `-`).
  - `wokwi-resistor`: Non-polarized (`1`, `2`). `220 Ω` = Red-Red-Brown-Gold.
  - Real-Hardware Reference: Electrolytic Cap (`-` stripe on shorter leg), `1N4007` Diode (silver band = Cathode `-`).
- **7-Step Flow:** Theory (unidirectional PN junctions vs bidirectional resistors) → Calculate (expected LED current at `330 Ω`: $(5-2)/330 \approx 9.1\text{ mA}$) → Build → Measure → Explain (why LED stays off when reversed) → Fix Fault (backwards LED `A`/`C` swapped) → Challenge (swap resistor to `1 kΩ` and predict brightness drop).

---

## Module 1: DC Circuits, Ohm's Law & Kirchhoff's Law

### Lab `m1-l1`: Sizing a Current-Limiting Resistor & Measuring Current
- **Left Pane Question:** Compute and select the exact resistor needed to keep a red LED (`Vf = 2.0 V`) under `15 mA` on a `5.0 V` Uno supply, then verify current with the ammeter.
- **7-Step Flow:**
  1. *Theory:* Kirchhoff's Voltage Law ($V_{\text{cc}} = V_R + V_f$) + Ohm's Law ($I = \frac{V_{\text{cc}} - V_f}{R}$).
  2. *Calculate:* Target $I \approx 13.6\text{ mA}$ with $220\text{ }\Omega$ (`(5.0 - 2.0) / 220 = 0.0136 A`).
  3. *Build:* `uno:5V → r1:1 (220Ω)`, `r1:2 → led1:A`, `led1:C → uno:GND.1`.
  4. *Measure:* Read $V_R \approx 3.0\text{ V}$, $V_{\text{LED}} \approx 2.0\text{ V}$, $I \approx 13.6\text{ mA}$.
  5. *Explain:* Student explains why $5 / 220 = 22.7\text{ mA}$ is wrong (forgets $2.0\text{ V}$ LED forward voltage drop).
  6. *Fix Fault:* Missing resistor (`uno:5V → led1:A` direct short warning!).
  7. *Challenge:* Swap to a Blue LED ($V_f \approx 3.2\text{ V}$) and predict new current (`~8.2 mA` with `220 Ω`).

### Lab `m1-l2`: Series vs. Parallel LEDs (Why Shared Resistors Fail)
- **Left Pane Question:** Compare 2 LEDs in series vs. 2 LEDs in parallel with individual `220 Ω` resistors vs. 1 shared resistor.
- **Key Lesson:** Parallel LEDs with a single shared resistor force uneven current (especially mixing Red `2.0 V` and Blue `3.2 V`: Red steals all current and Blue never lights!). Always give each parallel LED branch its own resistor.

### Lab `m1-l3`: RGB LED Common Pin & Color Mixing *(Wave 1.5)*
- **Left Pane Question:** Wire a 4-pin `wokwi-rgb-led` (longest pin = `COM`) to mix Cyan (`G + B`) or Magenta (`R + B`) using 3 separate `220 Ω` resistors.
- **Wokwi Trap Highlighted:** `wokwi-rgb-led` defaults to **Common Anode** (`COM → 5V`, pull `R/G/B` `LOW` to light!) unless `attrs: { common: "cathode" }` is set (`COM → GND`, drive `HIGH`).

---

## Module 2: Digital Output, Embedded C, Registers & AVR Assembly

### Lab `m2-l1`: First Blink & Traffic Light State Machine
- **Left Pane Question:** Wire Red (`13`), Yellow (`12`), and Green (`11`) LEDs through `220 Ω` resistors and write the C++ / C firmware to cycle Green (3s) → Yellow (1s) → Red (3s).
- **Right Pane Code Toggle (3 Languages Supported on Uno):**
  - **Arduino C++ (`sketch.ino`):** `pinMode(13, OUTPUT); digitalWrite(13, HIGH); delay(1000);`
  - **Bare-Metal AVR C (`main.c`):** `DDRB |= (1<<DDB5); PORTB |= (1<<PORTB5);`
  - **AVR Assembly (`blink.S`):** `sbi 0x04, 5` (DDRB) / `sbi 0x05, 5` (PORTB) + loop delay.
- **Fix Fault:** Missing `pinMode(12, OUTPUT)` leaves pin 12 as high-impedance `INPUT` — LED glows faintly (`~50 µA` via pull-up if enabled, or dead dark!).

### Lab `m2-l2`: Under the Hood — C Bitwise Ops, `DDRB/PORTB` & AVR Assembly
- **Left Pane Question:** Toggle Pin `13` (`PB5`) without calling `pinMode()` or `digitalWrite()` by manipulating ATmega328P `DDRB` and `PORTB` registers directly, and inspect the equivalent inline AVR Assembly.
- **Theory:**
  - Arduino Uno Pins `8–13` map to **Port B (`PB0–PB5`)** (`DDRB` = direction `1=OUT/0=IN`, `PORTB` = output `1=HIGH/0=LOW`, `PINB` = input read).
  - Bitwise toolkit: Set bit `|= (1 << 5)`, Clear bit `&= ~(1 << 5)`, Toggle bit `^= (1 << 5)`.
  - Inline AVR Assembly peek: `__asm__ volatile ("sbi %0, %1" : : "I" (_SFR_IO_ADDR(PORTB)), "I" (PORTB5));` (runs in 2 clock cycles = 125 ns vs ~3.5 µs for `digitalWrite`!).
- **Fix Fault:** Student code uses `PORTB = (1 << 5);` overwriting pins `8–12` instead of `PORTB |= (1 << 5);`.

### Lab `m2-l3`: Active vs. Passive Buzzer (`wokwi-buzzer`)
- **Left Pane Question:** Connect a buzzer (`2` Positive → Pin `8`, `1` Negative → `GND`) and generate an alternating 2-tone alert (`440 Hz` / `880 Hz`).
- **Terminal Trap:** In Wokwi, `wokwi-buzzer` pin **`1` is Negative** and **`2` is Positive**! On physical active buzzers, `+` sticker / longer leg is positive.
- **Code Variants:** Arduino `tone(8, 440, 250)` vs Bare-Metal `Timer1`/bit-bang square wave in C + ASM delay loop.

---

## Module 3: Digital Input, Pull-Up Resistors & Switch Debouncing

### Lab `m3-l1`: Pushbutton Anatomy & The Floating Pin Bug
- **Left Pane Question:** Wire a 4-pin pushbutton (`wokwi-pushbutton`) across the breadboard center trench to Pin `2` without creating a permanent short or floating input.
- **Terminal Card:** `1.l` & `1.r` are shorted internally; `2.l` & `2.r` are shorted internally. Always wire diagonally (`1.l` to Pin `2`, `2.r` to `GND` or `5V`).
- **Fix Fault:** Unconnected pull resistor causes Pin `2` to float and flicker randomly between `HIGH` and `LOW` (also demonstrates connecting both wires to `1.l` and `1.r` so button stays permanently stuck!).

### Lab `m3-l2`: External Pull-Down vs. `INPUT_PULLUP` & Debouncing
- **Left Pane Question:** Toggle Pin `13` LED cleanly on every button press using `INPUT_PULLUP` (active-LOW logic) and `50 ms` `millis()` software debouncing, plus compare with `DDRD`/`PORTD`/`PIND` register input.
- **Code Variants:**
  - **Arduino C++:** `pinMode(2, INPUT_PULLUP);` + `millis()` edge-detection debounce.
  - **Bare-Metal AVR C:** `DDRD &= ~(1<<DDD2); PORTD |= (1<<PORTD2);` (enables internal pull-up!) + `!(PIND & (1<<PIND2))`.
  - **AVR Assembly:** `cbi 0x0A, 2` / `sbi 0x0B, 2` / `sbis 0x09, 2`.
- **Challenge:** Add a `wokwi-slide-switch` (`1`→`5V`, `2`→`Pin 4`, `3`→`GND`) as a system Arm/Disarm safety toggle.

---

## Module 4: Analog Input, 10-Bit ADC & Voltage Dividers

### Lab `m4-l1`: Potentiometer Wiper & 10-Bit ADC Math
- **Left Pane Question:** Wire a `10 kΩ` potentiometer (`VCC → 5V`, `GND → GND.1`, `SIG → A0`), calculate the expected ADC count at `2.5 V`, and print live volts to the Serial Monitor.
- **Theory:** $\text{ADC} = \text{round}\left(\frac{V_{\text{in}}}{V_{\text{ref}}} \times 1023\right)$, $V_{\text{in}} = \text{ADC} \times \frac{5.0}{1023.0}$.
- **Code Variants:** Arduino `analogRead(A0)` vs Bare-Metal AVR C (`ADMUX = (1<<REFS0); ADCSRA = (1<<ADEN)|(1<<ADPS2)|(1<<ADPS1)|(1<<ADPS0);`).
- **Fix Fault:** Student wires `SIG` to `5V` and `VCC` to `A0` (shorting `5V` to `GND` when knob reaches zero end!).

### Lab `m4-l2`: Servo Dial Control (`wokwi-servo`)
- **Left Pane Question:** Control an SG90 servo angle (`0°–180°`) from the potentiometer knob (`A0`) using PWM Pin `9` (`50 Hz`, `1000–2000 µs` pulse).
- **Terminal Card:** Brown/Black = `GND`, Red = `V+ (5V)`, Orange/Yellow = `PWM`.
- **Fix Fault:** Missing common ground when powering servo from external `5V` supply (`servo:GND` not tied to `uno:GND.1`) → servo jitters or stays dead!

### Lab `m4-l3`: Photoresistor (LDR) Voltage Divider *(Wave 1.5)*
- **Left Pane Question:** Wire `wokwi-photoresistor-sensor` (`VCC→5V`, `GND→GND`, `AO→A1`) and turn on an LED (`Pin 13`) automatically when ambient light drops below `2.0 V`.
- **Theory:** Voltage divider $V_{\text{out}} = V_{\text{cc}} \cdot \frac{R_2}{R_{\text{LDR}} + R_2}$; also compares `AO` (continuous analog) vs `DO` (comparator threshold pin).
