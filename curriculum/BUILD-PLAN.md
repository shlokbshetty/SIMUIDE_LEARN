# SimuIDE Learn — Build Plan & Mapping (Step 0)

> **Status:** Pre-Phase-1 Architecture & Curriculum Plan (awaiting mapping approval before renaming/modifying existing lessons).
> **Scope:** Full 10-module / 30-lab IoT engineering course (`M0`–`M9`), deterministic circuit solver + union-find wiring checker, real `arduino-cli` compiler server + `avr8js` Web Worker simulator, 14 unit-tested part behaviour models, and split-pane interactive lab UI.

---

## 1. What Exists Right Now (Verified Workspace Audit)

### Curriculum & Schema (`curriculum/`)
- `curriculum/schema/lesson.schema.json`: Draft 2020-12 schema requiring `id`, `wave`, `module`, `order`, `title`, `board`, `fqbn`, `supportedLanguages`, `leftPane` (including 7-step loop and 4-level `hints`), `rightPane` (`starterDiagram`, `targetConnections`, `wiringSteps`, `faultDiagram`, multi-language `code.variants`), and `checkerRules`.
- `curriculum/lessons/index.json` + **15 lesson JSONs**:
  - `m0-l1-breadboard.json`, `m0-l2-polarity.json`
  - `m1-l1-ohm-resistor.json`, `m1-l2-series-parallel.json`
  - `m2-l1-blink-traffic.json`, `m2-l2-c-registers-asm.json`, `m2-l3-buzzer-tones.json`
  - `m3-l1-button-floating.json`, `m3-l2-pullup-debounce.json`
  - `m4-l1-pot-adc.json`, `m4-l2-servo-dial.json`, `m4-l3-ldr-divider.json`
  - `m6-l1-hcsr04-parking.json`, `m7-l2-oled-i2c.json`, `m9-l3-esp32-mqtt.json`
- Reference docs: `curriculum/00-component-terminal-encyclopedia.md`, `curriculum/01-course-syllabus-and-roadmap.md`, `curriculum/waves/wave-{1,2,3}-*.md`.

### Scripts & Test Suites (`curriculum/scripts/`) — **All 16/16 Passing**
- `validate-lessons.mjs` + `validate-lessons.test.mjs` (**7/7 passing**): Schema validator, breadboard pin validator (`full`/`half`/`mini`), `PART_PIN_REGISTRY`, `wiringSteps` check, optional `--compile` hook via `arduino-cli`.
- `wiring-check.test.mjs` (**5/5 passing**): Tests `curriculum/preview/wiring-check.js` union-find short detection, pin alias normalization, diagram completeness checks across all 15 lessons.
- `tutor.test.mjs` (**4/4 passing**): Tests `curriculum/preview/tutor.js` (`window.SimuTutor`) across all 15 lessons.
- `build-preview-data.mjs`: Bundles `lessons/*.json` -> `curriculum/preview/lessons-bundle.js`.

### Preview Workbench & Codex Assets (`curriculum/preview/`)
- `preview/vendor/wokwi-elements.bundle.min.js` (`@wokwi/elements@1.9.2`, MIT license).
- `preview/index.html`: Two-pane preview layout (`4px` grid, neutral slate/graphite palette, cobalt accent; `0` findings in Impeccable `detect.mjs`), draggable `8px`-grid components, `Wire` mode using `routeWire` from legacy `CircuitCanvas.tsx`, macro zoom + dark spotlight `wiringSteps` tutorial, simulated state counters, and static multi-language Code window (`no live compilation or avr8js execution yet`).
- `preview/wiring-check.js`: Existing union-find netlist checker (`window.checkLessonWiring`) checking shorts, reversed LEDs, missing series resistors, and matching `targetConnections`.
- `preview/tutor.js`: Existing rule-based `SimuTutor` (`Pico`) placeholder fed cleanly from `checkLessonWiring` and `lesson.leftPane` hints — never executes code or overrides checker.
- `preview/pico.js`, `preview/shared.css`, `preview/assets/*`: Local animated mascot, fonts (`Manrope`, `DM Sans`, `Caveat`), and SVG mark created for the landing/tutor surface (preserved intact).

### Legacy Reference Repo (Analyzed in Scratch)
- `CircuitCanvas.tsx`: `findNearestPin` (`SNAP_THRESHOLD = 20`), `escapeDir`, `segCrossesRect`, `buildPath`, `routeWire`, `getWireColor` (`black`/`red`/`blue`/`green`).
- `src/services/simulation.ts`: `ArduinoSimulator` wiring `avr8js` peripherals (`CPU`, `AVRClock`, `AVRIOPort` B/C/D, `AVRTimer` 0/1/2, `AVRUSART`, `AVRADC`, `AVRTWI`, `AVRSPI`) + Intel HEX parser (`parseHex`). Needs conversion from `requestAnimationFrame` main-thread execution to a **Web Worker**, exact ATmega328P flash size (`Uint16Array(0x4000)` = 32 KB), Serial input (`usart.writeByte`), open `INPUT_PULLUP` handling, 20 ms PWM edge duty sampling, and cycle-rate throttling telemetry.
- `server/services/arduinoCli.js`: Temp-dir `spawn` compiler helper without shell. Needs hardening (`127.0.0.1` HTTP bind, source size cap, fixed library allow-list, `#include` path-traversal rejection, compile timeout, structured line/column diagnostics).

### Host Machine & Toolchain Status
- **Node / npm:** Node `v24.7.0`, npm `11.5.1` installed.
- **Root `package.json` / `node_modules`:** Not initialized yet (`avr8js@0.21.1` available on npm, not installed locally yet — `avr8js` TypeScript typings will be verified upon install in Phase 1 before coding the Web Worker).
- **`arduino-cli`:** **Not installed on PATH or in `winget`**. Phase 1 compiler server will detect missing binary cleanly and surface the exact Windows install command (`winget install ArduinoSA.CLI` + `arduino-cli core install arduino:avr`) on screen when unavailable.

---

## 2. What We Will Reuse Directly
1. **`@wokwi/elements@1.9.2` (MIT)** local bundle + custom SVG Breadboard (`preview/index.html`) + extend custom SVG Relay and new custom SVG Camera module.
2. **Legacy `CircuitCanvas.tsx` geometry utilities** (`routeWire`, `findNearestPin`, `getWireColor`, `8px` snap).
3. **`curriculum/preview/wiring-check.js` union-find core** (extended into full netlist checker + DC solver without breaking `wiring-check.test.mjs`).
4. **`curriculum/preview/tutor.js` (`SimuTutor`), `pico.js`, `shared.css`, `assets/*`** (wrapped behind a narrow `tutor.explain()` adapter so teammates can swap in the live AI backend later).
5. **`curriculum/scripts/validate-lessons.mjs` & `build-preview-data.mjs`** (schema/validator updated additively once mapping is approved).
6. **`curriculum/preview/index.html` split-pane chrome & macro zoom spotlight architecture** (extended with Course Map, Undo/Redo/Delete/Zoom/Pan canvas, wrong-pin feedback, C++ code highlighting, inline diagnostics, Serial Monitor I/O, and live Worker simulator bindings).

---

## 3. Verified Library & Component Mismatches (Spec vs. Installed `@wokwi/elements@1.9.2`)

Per Section 9, every element in `@wokwi/elements@1.9.2` was inspected against `dist/esm/*-element.js` and `.d.ts`:

| Item | Spec / Existing Files | Actual `@wokwi/elements@1.9.2` (MIT) Reality | Planned Resolution |
| --- | --- | --- | --- |
| **OLED display** | Existing `m7-l2` / `m9-l3` use non-open `board-ssd1306` (`VCC, GND, SDA, SCL`). | MIT bundle only has `wokwi-ssd1306` with pins **`[DATA, CLK, DC, RST, CS, 3V3, VIN, GND]`** (`VIN`, `DATA`, `CLK`) and property `imageData: ImageData`. Spec M5-L3 (`VIN, GND, DATA, CLK`) matches `v1.9.2`. | Migrate `M5-L3` / `M9-L3` strictly to MIT **`wokwi-ssd1306`** (`VIN, GND, DATA, CLK`) and render via `imageData`. |
| **ESP32 board** | Existing `m9-l3` uses non-open `board-esp32-devkit-c-v4` (`"4"`, `"21"`, `"5V"`). | MIT bundle only has `wokwi-esp32-devkit-v1` with **`[VIN, GND.2, D13, D12, D14, D27, D26, D25, D33, D32, D35, D34, VN, VP, EN, 3V3, GND.1, D15, D2, D4, RX2, TX2, D5, D18, D19, D21, RX0, TX0, D22, D23]`** (no `"5V"` pin — uses `"VIN"`, and GPIOs are `D`-prefixed). | Replace `board-esp32-devkit-c-v4` with MIT **`wokwi-esp32-devkit-v1`** across M8–M9 (`D2, D4, D5, D13, D15, D18, D21, D22, D34, VIN, 3V3, GND.1, GND.2`). |
| **Buzzer pins** | Spec M4-L1 says `D8 -> buzzer 1, buzzer 2 -> GND`. Existing `m2-l3` & `tutor.js` treat `2` = `+`, `1` = `-`. | `wokwi-buzzer` defines `pins=[1, 2]` with property `hasSignal: boolean` (polarity-agnostic piezo disc in `v1.9.2`). | Accept both orientations for passive buzzer `tone()` in solver; keep M4-L1 guided default `D8 -> buzzer:1`, `buzzer:2 -> GND` (or normalize in checker) so both M4-L1 spec & passive buzzer physics work cleanly. |
| **Gas / LDR property typo** | Section 4: resistor divider / digital out. | `wokwi-gas-sensor` `.d.ts` typo has `ledD0: boolean` (digit zero `0`, pins `AOUT, DOUT, GND, VCC`); `wokwi-photoresistor-sensor` has `ledDO: boolean` (pins `VCC, GND, DO, AO`). | Map model output safely to `el.ledD0` (`gas`) and `el.ledDO` (`ldr`) on DOM update. |
| **RGB LED common pin** | Section 4 states *"RGB is common cathode"*. | `wokwi-rgb-led` exposes `pins=[R, COM, G, B]` and properties `ledRed, ledGreen, ledBlue` (numbers). Note `Wokwi` docs default RGB LEDs to common anode unless `common="cathode"` is inspected, so model reads explicit `part.attrs?.common || "cathode"` for this course per Section 4. | Set `attrs: { common: "cathode" }` on `M3-L2` RGB LED and enforce cathode (`COM -> GND`) in checker/solver. |
| **Keypad `columns="3"`** | Spec M6-L2 specifies `columns="3"` (rows `D9..D6`, cols `D5..D3`). | `wokwi-membrane-keypad` `pinInfo` in `.js` lists both 3-col and 4-col pin entries in its array (`columns: '3' | '4'`). | Deduplicate pin resolution by active `columns` attribute (`C1..C3` vs `C1..C4`) in canvas & solver. |
| **Relay / Breadboard / Camera** | Custom SVGs required per Section 4. | `@wokwi/elements@1.9.2` only ships bare `wokwi-ks2e-m-dc5`; no breadboard, breakout relay, or camera elements. | Reuse custom SVG Breadboard + custom SVG Relay (`VCC, GND, IN, COM, NO, NC`), add custom SVG Camera (`VCC, GND, TRIG/CAM` module). |
| **Uno PWM / Analog pins & Flash** | Uno D0–D13, A0–A5, 32 KB flash (`0x4000` words). | `wokwi-arduino-uno` has `5V, 3.3V, VIN, GND.1..3, 0..13, A0..A5, A4.2, A5.2` + `led13, ledRX, ledTX, ledPower`. `avr8js` typings not yet inspected locally until npm install. | Verify `avr8js@0.21.1` `.d.ts` in Phase 1 before writing Web Worker. |

---

## 4. Mapping: 15 Existing Lessons → 30 Target Labs (`M0`–`M9`)

> **Guarantee:** No existing file under `curriculum/lessons/` has been renamed or deleted. This mapping awaits user approval before Phase 1/2 updates.

### Overview Summary
- **14 existing lessons map cleanly into 15 target labs** (`m1-l1-ohm-resistor` contributes Ohm's law calculations to `M1-L1` Golden Lab while `m2-l1-blink-traffic` splits cleanly into `M1-L1` + `M1-L2`, plus `m2-l2-c-registers-asm` upgrades into `M7-L1`).
- **15 labs are brand new** (chiefly M1-L3, M2-L3, M3-L2, M5-L1..L3, M6-L1..L3, M7-L2..L3, M8-L1..L3, M9-L1..L2).

| Target ID | Target File (`proposed`) | Source Existing Lesson | Transformation Needed | Phase |
| --- | --- | --- | --- | --- |
| **M0-L1** | `m0-l1-breadboard.json` | `m0-l1-breadboard.json` (exists) | Update `runtime: "none"`, `checkQuestion`, `level`, fault (both LED legs in 1 strip), challenge (other half). | Phase 2 |
| **M0-L2** | `m0-l2-complete-circuit.json` | `m0-l2-polarity.json` (rename/update) | Add pushbutton into loop (`5V -> R220 -> LED -> button -> GND`), `13.6mA` calc, missing GND fault, green `R330` `8.5mA` challenge. | Phase 2 |
| **M0-L3** | `m0-l3-ohm-series-parallel.json` | `m1-l2-series-parallel.json` (move M1->M0) | Re-tag to `M0-L3`, `runtime: "none"`, add `6.8mA` series calc & `300Ω` challenge. | Phase 2 |
| **M1-L1** | `m1-l1-blink-external-led.json` | `m1-l1-ohm-resistor.json` + part of `m2-l1` | **Golden Lab:** External red LED on **`D8`** + `220Ω`, `13.6mA` calc, `avr8js` runtime, `1000ms ±5% × 3` cycles behaviour grader. | **Phase 1** |
| **M1-L2** | `m1-l2-traffic-light.json` | `m2-l1-blink-traffic.json` (move M2->M1) | Reassign pins to **`D10, D9, D8`**, `12s` cycle calc, pin-swap fault, red+yellow 1s overlap challenge. | Phase 2 |
| **M1-L3** | `m1-l3-led-chaser.json` | *New* | 5 LEDs `D2–D6` (`R220`), `500ms` pass calc, `<=` OOB bug fault, bounce challenge. | Phase 2 |
| **M2-L1** | `m2-l1-button-pullup.json` | `m3-l1-button-floating.json` (move M3->M2) | Align to **`D2 -> 1.l, 2.r -> GND; D8 -> R220 -> LED`**, `INPUT_PULLUP`, `0V` pressed calc, missing pull-up fault. | Phase 3 |
| **M2-L2** | `m2-l2-debounced-toggle.json` | `m3-l2-pullup-debounce.json` (move M3->M2) | Align to `D2`/`D8` + 5ms contact bounce model, `4000 + 1500 = 5500ms` calc, 20-press toggle grader. | Phase 3 |
| **M2-L3** | `m2-l3-pedestrian-crossing.json` | *New* | Car `D10/9/8` + walk `D7` + button `D2` + Serial `GO/SLOW/WALK`, baud-mismatch fault. | Phase 3 |
| **M3-L1** | `m3-l1-potentiometer.json` | `m4-l1-pot-adc.json` (move M4->M3) | Align to `A0` Serial print every 200ms, `512 ±2` calc, SIG-on-D2 fault. | Phase 3 |
| **M3-L2** | `m3-l2-fade-and-rgb.json` | *New* | Common-cathode RGB `D9/D10/D11` (`R220`) + pot `A0`, `analogWrite(9,64)=25%` calc, non-PWM `D8` fault. | Phase 3 |
| **M3-L3** | `m3-l3-night-light.json` | `m4-l3-ldr-divider.json` (move M4->M3) | Update to `A0` + `D8`, hysteresis `600`/`500` (`band=100` calc), reversed comparison fault. | Phase 3 |
| **M4-L1** | `m4-l1-melody-buzzer.json` | `m2-l3-buzzer-tones.json` (move M2->M4) | Align to `D8` buzzer, `262/330/392Hz`, `500Hz = 2ms` calc, missing `delay()` fault. | Phase 4 |
| **M4-L2** | `m4-l2-servo-dial.json` | `m4-l2-servo-dial.json` (exists) | Add `544–2400µs` servo pulse grader (`90° ±5°`), missing `attach(9)` fault, sweep challenge. | Phase 4 |
| **M4-L3** | `m4-l3-parking-sensor.json` | `m6-l1-hcsr04-parking.json` (move M6->M4) | Keep `TRIG D9, ECHO D10, buzzer D8`, add `1160µs = 20cm` calc & real `HC-SR04` echo-pulse timing. | Phase 4 |
| **M5-L1** | `m5-l1-dht22.json` | *New* | `DHT22` on `D2`, `77°F` calc, full 40-bit cycle-timed checksum model, wrong `DHT11` fault. | Phase 4 |
| **M5-L2** | `m5-l2-lcd-i2c.json` | *New* | `LCD1602` (`pins="i2c"` on `A4/A5`, addr `0x27`), `32` chars calc, wrong `0x3F` address fault. | Phase 4 |
| **M5-L3** | `m5-l3-oled-weather.json` | `m7-l2-oled-i2c.json` (move M7->M5) | Switch to MIT **`wokwi-ssd1306`** (`VIN/GND/DATA/CLK`), `1024B` buffer calc, missing `display()` fault. | Phase 4 |
| **M6-L1** | `m6-l1-intruder-alarm.json` | *New* | `PIR` `D2`, `LED` `D8`, `buzzer` `D9`, `6` beeps calc, `D2` set `OUTPUT` fault. | Phase 4 |
| **M6-L2** | `m6-l2-keypad-door-lock.json` | *New* | `Keypad` (`columns="3"`, `R1–4: D9..6`, `C1–3: D5..3`) + `servo D10`, `10000` codes calc, swapped rows fault. | Phase 4 |
| **M6-L3** | `m6-l3-gas-alarm-relay.json` | *New* | `Gas AOUT -> A0`, `relay IN=D7` (`COM->5V, NO->R220->LED`), `buzzer D8`, NC-wired fault. | Phase 4 |
| **M7-L1** | `m7-l1-port-registers.json` | `m2-l2-c-registers-asm.json` (move M2->M7) | Direct `DDRB/PORTB` register & `PINB` challenge on `D13` + hold `D12` LED test (`PORTB=` fault), ASM/register check. | Phase 5 |
| **M7-L2** | `m7-l2-timers-interrupts.json` | *New* | Timer1 CTC (`OCR1A=15624`) + `D2` `INT0` + `D8` LED, non-`volatile` flag fault. | Phase 5 |
| **M7-L3** | `m7-l3-inline-assembly.json` | *New* | `sbi/cbi` (`0x04`/`0x05`), `62.5ns` calc, wrong I/O address fault. | Phase 5 |
| **M8-L1** | `m8-l1-esp32-pins-blink.json` | *New* | MIT `wokwi-esp32-devkit-v1` (`D2 -> R220 -> LED -> GND`), `5.9mA` calc, `D34` input-only fault, honesty banner. | Phase 5 |
| **M8-L2** | `m8-l2-esp32-voltage-divider.json` | *New* | `wokwi-esp32-devkit-v1` + `HC-SR04` (`ECHO -> 1k -> D18 -> 2k -> GND`), `3.33V` calc, direct 5V ECHO fault. | Phase 5 |
| **M8-L3** | `m8-l3-esp32-adc-pwm.json` | *New* | Pot `3V3 -> D34`, LED `D2`, `4095` calc, 5V supply fault, Arduino-ESP32 3.x `ledcAttach/ledcWrite`. | Phase 5 |
| **M9-L1** | `m9-l1-wifi-web-led.json` | *New* | `wokwi-esp32-devkit-v1`, LED `D2`, labelled demo phone browser (`192.168.4.1`), missing `handleClient()` fault. | Phase 5 |
| **M9-L2** | `m9-l2-camera-doorbell.json` | *New* | `wokwi-esp32-devkit-v1` + custom SVG Camera + `D13`/`D2`, `153600 B` calc, webcam permission/in-memory capture or sample fallback, illustrative stub label. | Phase 5 |
| **M9-L3** | `m9-l3-mqtt-capstone.json` | `m9-l3-esp32-mqtt.json` (update in place) | Switch to MIT `wokwi-esp32-devkit-v1`, align `DHT22 D4 + LED D2`, `12 msg/min` calc, labelled local MQTT demo broker, topic-mismatch fault. | Phase 5 |

*(Also note: legacy file `m1-l1-ohm-resistor.json` will be retired/replaced by `m1-l1-blink-external-led.json` once you approve this mapping.)*

---

## 5. Gap Analysis Against Requirements (Sections 1–8)

### A. Schema & Data Model Gaps
- Current schema lacks required Section 6 fields: `level`, `runtime` (`avr8js` | `none` | `scripted`), `objectives[]`, `prerequisites[]`, `parts[]`, `initialLayout`, `checkQuestion`, unified `calculate{question,answer,unit,tolerance,working}`, top-level `starterCode`/`solutionCode`, `commonMistakes[]`, and behavioural `checkerRules` over simulated time.
- 15 labs do not exist yet; remaining 15 use `leftPane`/`rightPane` layout which needs clean schema evolution (keeping compatibility for `tutor.js` & `wiring-check.js` or migrating their callers together).

### B. Compiler & `avr8js` Execution Gaps
- **No project `package.json` or `avr8js` dependency yet** (`avr8js@0.21.1` + optional `playwright` / HTTP dev dependencies needed cleanly).
- **No local compiler server (`127.0.0.1`):** Need hardened Express/Node HTTP server wrapping `arduino-cli compile --fqbn arduino:avr:uno --output-dir <temp>` with size limit, library allow-list, `/..` & leading `/` `#include` traversal blocker, timeout, parsed `{ok, hex, diagnostics[{line,column,message}]}`, and clear install command error when `arduino-cli` or AVR core is absent.
- **No Web Worker Simulator:** Need `avr8js` runner in a Web Worker (`Uint16Array(0x4000)`, Ports B/C/D, Timers 0/1/2, USART RX/TX, ADC, TWI), `16MHz` cycle budgeting, CPU speed `%` telemetry, open `INPUT_PULLUP` behavior, 20ms PWM duty sampling, and clean `compile()` / `Simulator` / `tutor.explain()` interfaces.

### C. Deterministic Solver, Extended Netlist Checker & 14 Part Models
- `wiring-check.js` currently checks against a fixed list of expected pairs + basic LED shorts. Needed additions:
  - General netlist rules across **all 10 failure classes**: supply short, missing ground, LED without resistor, reversed LED, both resistor legs in one net, button wired across same internal side, output tied to output, wrong pin vs lab, 5V signal into ESP32 pin, excessive load per pin.
  - Real DC circuit solver & timed/cycle-accurate models + **unit tests** for all 14 rows in Section 4 (`LED/RGB LED`, `Pushbutton + 5ms bounce`, `Pot/LDR/Gas`, `Buzzer + Web Audio + mute`, `Servo 544-2400µs`, `HC-SR04 TRIG/ECHO`, `DHT22 40-bit CRC`, `LCD1602 I2C 0x27 HD44780`, `SSD1306 I2C 0x3C -> imageData`, `PIR 3s Hold`, `Keypad R/C Matrix Scan`, `Breadboard`, `Relay + click sound`, `Camera SVG`).

### D. Lab Experience & UI Gaps (`curriculum/preview/`)
- **No Course Map / Progress Persistence:** Need M0–M9 curriculum navigator (`locked` / `open` / `done`), Resume button, Teacher Mode toggle, and `localStorage` persistence for progress & student code.
- **Theory Check Question + Calc Working:** Need interactive Theory check-question gate and post-calculation worked solution display, Measure point-to-point Probe tool + Serial capture, Explain input, and unassisted Challenge mode.
- **Canvas Controls:** Add wire selection + `Delete` key removal, Undo / Redo stacks, Reset, interactive Zoom & Pan, pin name + role tooltip on hover.
- **Guided Tutorial Enforcement:** Currently allows clicking coach button freely; need **click-verification gating** (advance *only* when the exact required canvas pin is clicked; clicking a wrong pin explains *what* terminal was clicked without advancing), plus exit/resume state preservation.
- **Code Editor & Diagnostics:** Need lightweight C++ syntax highlighting overlay, gutter error markers with plain-language explanations beside raw compiler output, explicit execution states (`Ready`, `Checking wiring`, `Compiling`, `Running`, `Stopped`, `Compile error`, `Wiring error`, `"out of date"` banner on edit during run), and interactive **Serial Monitor** with baud selector + TX input box.

---

## 6. Phased Execution Plan (Section 9 Compliance)

- **Phase 1 — Vertical Slice (`M1-L1` Blink external LED on D8):**
  - Initialize `package.json`, install & inspect `avr8js` typings, implement hardened `127.0.0.1` `arduino-cli` compiler server (with graceful missing-binary install UI), `avr8js` Web Worker simulator, full netlist union-find checker (`10` error classes), LED/Resistor/Breadboard models + headless `avr8js` behaviour test (`D8` 1000ms HIGH/LOW ±5% × 3 cycles + reversed LED fault), full `M1-L1` Golden Lab schema/JSON, and full browser UI loop (`Course Map -> M1-L1 -> 7 steps -> real/mocked fallback verification`).
  - **Stop, report results + test evidence, wait for go-ahead.**
- **Phase 2 — Checker, Breadboard, M0 (`M0-L1`..`M0-L3`) & M1 (`M1-L1`..`M1-L3`):**
  - Apply approved lesson mapping, author/update M0–M1 (6 labs), DC resistive solver + Pushbutton (`M0-L2`) + multi-LED branch checking, Undo/Redo/Delete/Zoom/Pan canvas, verify headless tests + browser click-through. **Stop & report.**
- **Phase 3 — Hackathon Demo Target: M2 (`M2-L1`..`M2-L3`) & M3 (`M3-L1`..`M3-L3`):**
  - Author all 6 labs, add 5ms switch bounce model, RGB common-cathode PWM duty model (`20ms` window), Potentiometer & LDR analog channel models, Serial Monitor bidirectional I/O, verify headless simulation + faults + browser click-through. **Stop & report.**
- **Phase 4 — M4 to M6, One Part Model at a Time (`M4-L1`..`M6-L3`):**
  - Sequentially build & unit-test: Buzzer + Web Audio (`mute`), Servo (`544–2400µs`), HC-SR04 (`TRIG/ECHO`), DHT22 (cycle-timed 40-bit CRC), LCD1602 I2C (`0x27` PCF8574 + HD44780), SSD1306 I2C (`0x3C` `imageData`), PIR (`3s`), Keypad (row/col scan), Gas sensor + Relay (`COM/NO/NC` + Web Audio click). **Stop & report.**
- **Phase 5 — M7 (`AVR Bare-Metal/ISR/ASM`), M8 (`ESP32 3.3V`), & M9 (`Wi-Fi/Camera/MQTT`):**
  - Implement M7 register/ISR/inline-ASM labs & Timer1/INT0 verification; implement MIT `wokwi-esp32-devkit-v1` M8–M9 labs, 3.3V voltage-divider solver & 5V-into-GPIO checker error, permanent ESP32 honesty banners, labelled scripted Wi-Fi/MQTT panels, and browser webcam-or-sample doorbell flow. **Final full verification & report.**
