<a id="top"></a>

# System Architecture — SimuIDE

SimuIDE is a browser-based Arduino circuit simulator, IDE, and interactive curriculum. Sketches are validated and compiled with `arduino-cli` on an Express backend, then simulated alongside a real-time nodal DC circuit solver directly in the browser via `avr8js`.

[← Back to README](../README.md) · [Frontend Guide](frontend.md) · [Persistence & Auth](persistence-and-auth.md) · [Pico AI Tutor](../agent/README.md)

---

## High-Level Overview

<div align="center">
  <img src="../assets/architecture.svg" alt="SimuIDE System Architecture" width="100%" />
</div>

[Mermaid source](../assets/architecture.mmd) · [Slide PNG](../assets/architecture.png) · [SVG](../assets/architecture.svg)

### Where a sketch runs

Learn posts one source file to [`/api/compile`](../server/routes/learn.js) and loads the returned Uno firmware into an avr8js worker. Sandbox posts sketch files to [`/api/arduino/compile`](../server/routes/arduino.js). Both paths use Arduino CLI on the server. The following frame loop describes the Sandbox engine. The ESP32 lessons use scripted previews.

### Core components

1. **Unified Project Model (`src/project/`)** — `useProjectStore` holds parts (`x`, `y`, `rotation`, `attrs`), wires (colors and bends), sketch files, selection, clipboard, and undo/redo history with atomic batch support for AI turns. `serialize.ts` reads and writes `.simuide.json` while importing legacy formats; `wokwi.ts` / `wokwiZip.ts` handle Wokwi interoperability; `shareLink.ts` encodes compressed projects in URL fragments.
2. **Pure TypeScript Simulation Engine (`src/sim/`)** — Zero DOM dependency, shared by the browser canvas, Vitest tests, and Pico's headless verification runner.
3. **Express Backend (`server/`)** — Mounts `/api/health`, `/health`, `/api/learn/health`, `/api/compile`, `/api/arduino/*`, `/api/tutor`, `/api/tutor/speech`, `/api/auth/*`, `/api/learn/progress`, and (when `ENABLE_CLOUD_SAVE=true`) owner-scoped `/api/circuits`. Serves `dist/` when `NODE_ENV=production` and automatically disables hardware serial ports/uploads.
4. **Multi-Stage Docker Deployment** — Builds the Vite frontend in `node:20-alpine`, then runs Express + `arduino-cli` (`arduino:avr` + 10 libraries) in `node:20-slim` on port `3000`.

---

## Simulation Frame Loop

<div align="center">
  <img src="../assets/simulation-flow.svg" alt="SimuIDE simulation loop" width="100%" />
</div>

### Engine Modules (`src/sim/`)

| Module | Responsibility |
| :--- | :--- |
| `parts.ts` | Pin names, internal links, and electrical element models for **46 supported part types**. |
| `netlist.ts` | Union-find grouping of connected pins across wires, breadboard strips/power rails, and internal part links. |
| `solver.ts` | Nodal DC operating-point solver ($G\mathbf{v} = \mathbf{I}$) with Gaussian elimination and iterative piecewise LEDs. |
| `avr.ts` | `Atmega328p` wrapper around `avr8js` (GPIO, Timer0/1/2, ADC, USART0, pin-edge callbacks). |
| `peripherals.ts` | Frame-reactive parts: ultrasonic/pulse sensors, keypad scanning, rotary encoder, NeoPixels, parallel LCD, and I²C bus. |
| `devices.ts` | Register-level device models for HD44780 LCDs, SSD1306 OLED, DS1307 RTC, and MPU6050 IMU. |
| `logicCapture.ts` | Timestamped digital pin transition buffer powering the Logic Analyzer. |
| `engine.ts` | Orchestrates CPU steps, input feedback, PWM averaging, servo pulse timing, power readings, and fault diagnostics. |

### Mathematical Model

The DC solver builds conductances for resistors, voltage sources (Norton equivalents), and piecewise LEDs:

$$G \mathbf{v} = \mathbf{I}$$

LED current switches between open ($G_{\text{open}} = 10^{-9}\text{ S}$) and conducting ($R_s = 15\ \Omega$) until states converge (max 10 passes):

$$I_{\text{LED}} = \begin{cases} \dfrac{V_a - V_c - V_f}{R_s} & V_a - V_c > V_f \\[10pt] (V_a - V_c)\, G_{\text{open}} & \text{otherwise} \end{cases}$$

Each 60 FPS frame advances $N_{\text{frame}} = \mathrm{round}(f_{\text{CPU}} / 60) \approx 266{,}667$ cycles at $f_{\text{CPU}} = 16\text{ MHz}$.

| Symbol | Value | Meaning |
| :--- | :--- | :--- |
| $G$, $\mathbf{v}$, $\mathbf{I}$ | $n \times n$, $\mathbb{R}^n$, $\mathbb{R}^n$ | Conductance matrix, node voltages, injected Norton currents |
| $V_a, V_c, V_f$ | volts | Anode voltage, cathode voltage, LED forward drop ($1.8\text{–}3.0\text{ V}$) |
| $R_s, G_{\text{open}}$ | $15\ \Omega,\ 10^{-9}\text{ S}$ | Conducting LED resistance and open-circuit leakage conductance |
| $f_{\text{CPU}}$ | $16\text{ MHz}$ | ATmega328P clock frequency |

### Electrical Diagnostics

| Diagnostic | Level | Trigger |
| :--- | :--- | :--- |
| Pin overload | `error` | MCU pin current $> 40\text{ mA}$ |
| Supply short | `error` | Supply current $> 500\text{ mA}$ |
| LED overcurrent | `warning` | LED current $> 30\text{ mA}$ |
| Floating input | `warning` | `INPUT` pin wired with no pull-up/pull-down after settle time |
| Reversed LED | `info` | Cathode exceeds anode voltage by $> 2\text{ V}$ |

---

<details>
<summary><strong>All 46 Supported Part Types (<code>src/sim/parts.ts</code>)</strong></summary>

| Category | Part IDs |
| :--- | :--- |
| **Basic parts (16)** | `resistor`, `led`, `led-green`, `led-blue`, `led-yellow`, `rgb-led`, `neopixel`, `pushbutton`, `slide-switch`, `potentiometer`, `buzzer`, `relay`, `capacitor`, `battery`, `breadboard`, `breadboard-half` |
| **ICs / MCUs (4)** | `arduino-uno`, `arduino-nano`, `arduino-mega`, `esp32` *(note: `SimEngine` executes firmware on the first `arduino-uno`)* |
| **Display (6)** | `7seg`, `lcd-16x2`, `lcd-20x4`, `ssd1306`, `neopixel-matrix`, `led-bar-graph` |
| **Sensors (11)** | `hcsr04`, `dht22`, `pir`, `ir-recv`, `ir-remote`, `ntc-sensor`, `flame-sensor`, `gas-sensor`, `photoresistor-sensor`, `sound-sensor`, `mpu6050` |
| **Actuators & Input (6)** | `servo`, `stepper-motor`, `analog-joystick`, `rotary-encoder`, `membrane-keypad`, `dip-switch-8` |
| **Modules (3)** | `ds1307`, `hx711`, `microsd` |

</details>

---

## AI Tutor Integration

Pico runs local checks in the browser. Both workspaces send model requests through [the Express tutor routes](../server/routes/learn.js).

- **Sandbox:** `agent/sandbox/AIPanel.tsx` drives `sandboxAgent.ts` against `POST /api/tutor` (`mode: "sandbox_tools"`), executing 15 native tools in the browser.
- **Learn:** `public/curriculum/preview/pico-coach.js` uses `agent/learn/hints.mjs` and `/api/tutor` for guarded hint rewording.
- **Voice:** `POST /api/tutor/speech` tries Aria Neural (MP3), then Gemini TTS (WAV). The browser can fall back to Web Speech.

See [agent/README.md](../agent/README.md) for full details.

<p align="right"><a href="#top">⬆️ Back to top</a></p>
