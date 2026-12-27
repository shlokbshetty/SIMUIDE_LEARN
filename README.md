<a id="top"></a>

<div align="center">

<img src="assets/cover.png" alt="SimuIDE — Interactive Arduino simulator, 30-lesson curriculum, and AI lab tutor in your browser" width="100%" />

<p>
  <a href="https://github.com/shlokbshetty/SIMUIDE_LEARN/actions/workflows/ci.yml">
    <img src="https://github.com/shlokbshetty/SIMUIDE_LEARN/actions/workflows/ci.yml/badge.svg" alt="CI status" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-f65b17?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-24.12%2B-339933?style=flat-square&amp;logo=node.js&amp;logoColor=white" alt="Node.js 24.12+" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&amp;logo=react&amp;logoColor=151921" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript 5.6" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&amp;logo=vite&amp;logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Express-4-151921?style=flat-square&amp;logo=express&amp;logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/avr8js-ATmega328P-14645d?style=flat-square" alt="avr8js ATmega328P" />
</p>

<h1>⚡ SimuIDE Learn</h1>

<p>
  <a href="#overview">📖 Overview</a> ·
  <a href="#features">✨ Features</a> ·
  <a href="#first-circuit">💡 First circuit</a> ·
  <a href="#screenshots">📸 Screenshots</a> ·
  <a href="#tech-stack">🧰 Tech Stack</a> ·
  <a href="#architecture">🏗️ Architecture</a> ·
  <a href="#how-it-works">⚙️ How It Works</a> ·
  <a href="#quick-start">🚀 Quick Start</a> ·
  <a href="#configuration">🔧 Configuration</a>
  <br />
  <a href="#usage">🧭 Usage</a> ·
  <a href="#project-structure">📁 Project Structure</a> ·
  <a href="#api-reference">🔌 API Reference</a> ·
  <a href="#testing">🧪 Testing</a> ·
  <a href="#deployment">🐳 Deployment</a> ·
  <a href="#troubleshooting">🩺 Troubleshooting</a> ·
  <a href="#contributing">🤝 Contributing</a> ·
  <a href="#license">📄 License</a>
</p>

</div>

---

<a id="overview"></a>

## 📖 Overview

**SimuIDE** is a browser-based Arduino circuit simulator, code editor, and interactive electronics learning platform. It compiles real sketches with `arduino-cli` on a local Express server and executes the resulting ATmega328P firmware alongside a nodal DC circuit solver directly in the browser using `avr8js`.

SimuIDE combines two integrated workspaces:

- **SimuIDE Learn (`/`)** — 30 structured labs across 10 modules (M0–M9), covering breadboards and Ohm's law through sensors, I²C displays, AVR registers, and ESP32 preview lessons, with guided hints, local progress backups, and printable certificates.
- **SimuIDE Sandbox (`/sandbox`)** — A freeform circuit canvas with 46 supported parts, a bundled Monaco code editor, virtual lab instruments, Wokwi import/export, offline share links, and **Pico**, an AI tutor and circuit agent.

---

<a id="features"></a>

## ✨ Features

| Area | Capabilities |
| :--- | :--- |
| **📚 SimuIDE Learn** | 30 interactive lessons (M0–M9) with terminal anatomy cards, 7-step lab flow, 4-level hints, fault-finding steps, saved per-lesson wiring, JSON progress export/import, and printable completion certificates. |
| **🧩 Circuit Sandbox** | 46 Wokwi-based parts across 6 categories (`Basic parts`, `ICs / MCUs`, `Display`, `Sensors`, `Actuators`, `Modules`), full/half breadboards, rotation, property inspector, marquee select, align/distribute, undo/redo, wire colors, bend points, and orthogonal auto-routing. |
| **⚡ Simulation Engine** | Pure TypeScript engine (`src/sim/`) with zero DOM dependency: `avr8js` ATmega328P CPU at 16 MHz, union-find netlist, iterative nodal DC solver, piecewise LEDs, relays, I²C/LCD/OLED/NeoPixel/sensor peripherals, and live fault detection. |
| **🔬 Virtual Instruments** | Dual-probe **Multimeter** (voltage delta, floating detection, continuity), **Logic Analyzer** (frequency, duty cycle, edge-aligned square waves), **Serial Monitor** & **Serial Plotter**, and live **Power Budget** readout in the status bar. |
| **💻 Code Editor** | Bundled offline **Monaco Editor**, Arduino API autocomplete and member suggestions, inline compiler error underlines, one-click WebAssembly `clang-format` formatting, multi-file sketch workspace, and dev-only physical board upload. |
| **🤖 Pico AI Tutor** | Dual-provider server adapter (**Google Gemini** or **OpenAI**), SSE streaming, 15 native Sandbox tools with atomic single-undo commits and self-repair (up to 3 attempts), *Fix with Pico*, optional Gemini TTS cloud voice with Web Speech fallback, and offline local checks when no API key is configured. |
| **🔗 Sharing & Auth** | Local `.simuide.json` save/open, `localStorage` autosave, Wokwi `diagram.json` / ZIP import & export, SPICE netlist/BOM/SVG export, server-free compressed `#circuit=` share links, 1h/24h Guest Mode, optional Firebase Auth + Firestore sync, and optional MongoDB cloud save. |
| **♿ Accessibility** | Full keyboard canvas navigation (`Tab`, arrows, `Enter`, `Escape`, wire color hotkeys), accessible dialogs, reduced-motion support, and light/dark themes synced across Learn and Sandbox. |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="first-circuit"></a>

## 💡 First circuit

Choose **Wire an LED** on the landing page. In [Blink an External LED on D8](curriculum/lessons/m1-l1-blink-external-led.json), Pico highlights the two ends of each wire. Connect **D8** to a **220 Ω resistor**, the resistor to the LED’s **long leg**, and the **short leg** to **GND**.

![Arduino Uno pin D8 through a 220 ohm resistor to the LED anode, with the cathode connected to GND.](assets/first-circuit.png)

Make D8 an output. Set it high for one second, then low for one second. **Run** the sketch and probe D8. You should see the pin alternate between about 5 V and 0 V.

<details>
<summary>Check your sketch</summary>

```cpp
const int LED_PIN = 8;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(1000);
  digitalWrite(LED_PIN, LOW);
  delay(1000);
}
```

Try changing only the first delay to 250 ms. The LED should now be on for one fifth of each cycle.

</details>

### 📚 Where to go next

The [30 labs](curriculum/lessons/index.json) span ten modules. Each lab saves your wiring and progress so you can return to a half-built circuit.

| Modules | What you build | What to look for |
| --- | --- | --- |
| 0–1 | Breadboard circuits, an LED blinker and a traffic light | Polarity, current and timing |
| 2–3 | A pedestrian crossing, dimmer and night light | Switch bounce, ADC readings and PWM |
| 4–6 | A parking sensor, weather display and keypad lock | Pulse width, I²C and sensor thresholds |
| 7 | Timer interrupts and port control | How AVR registers change a pin |
| 8–9 | ESP32 logic, Wi-Fi and MQTT previews | 3.3 V signals and network behavior |

The Uno labs execute compiled AVR firmware. ESP32 activities use scripted previews. You can export progress as JSON and print a completion certificate.

---

<a id="screenshots"></a>

## 📸 Screenshots

<a id="sandbox"></a>

The [free sandbox](http://localhost:5173/sandbox) opens with its own Blink example on **D13**. Click **Simulate**, then **Logic Analyzer**. The Sandbox screenshot below shows one second high and one second low, a **0.5 Hz** signal with a **50% duty cycle**.

| SimuIDE Learn (`/`) | SimuIDE Sandbox (`/sandbox`) |
| :---: | :---: |
| ![SimuIDE Learn landing page](assets/screenshot-learn.png) | ![SimuIDE Sandbox circuit canvas](assets/screenshot-sandbox.png) |
| Landing page with Pico and the 30-lesson learning path | Freeform circuit canvas with 46 parts, instruments, and Pico |

<div align="center">
  <img src="assets/screenshot-lab.png" alt="SimuIDE Learn interactive lesson M1-L1" width="88%" />
  <br />
  <sub><em>Interactive lab (M1·L1 — Blink an External LED on D8) with guided theory, formula readout, Pico coach, and breadboard canvas</em></sub>
</div>

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="tech-stack"></a>

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5.6, Vite 6, Zustand 5, Tailwind CSS 3, Lucide Icons |
| **Editor & Formatting** | `monaco-editor` (bundled offline), `@monaco-editor/react`, `@wasm-fmt/clang-format` (WASM) |
| **Components & Export** | `@wokwi/elements`, `jszip` (Wokwi & project ZIPs), SPICE netlist / SVG / BOM exporters |
| **Simulation** | `avr8js` (ATmega328P), custom TypeScript netlist & nodal DC solver (`src/sim/`) |
| **Backend & Compiler** | Node.js 24.12+, Express 4, `arduino-cli` (`arduino:avr` + 10 libraries) |
| **AI Tutor (Pico)** | Google Gemini API (default `gemini-2.5-flash` + optional TTS) or OpenAI Chat Completions (`gpt-4.1-mini`), SSE |
| **Auth & Persistence** | Firebase Auth + Cloud Firestore (optional), MongoDB / Mongoose 9 (optional), `localStorage` & `.simuide.json` |
| **Testing & CI** | Vitest, `node:test`, Playwright Chromium e2e, ESLint, GitHub Actions (`.github/workflows/ci.yml`) |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="architecture"></a>

## 🏗️ Architecture

**The server compiles the sketch. The browser runs the circuit.** Learn loads the Uno firmware into an avr8js Web Worker. Sandbox combines an emulated ATmega328P with a DC solver so that voltage readings and pin states affect one another.

<div align="center">
  <img src="assets/architecture.svg" alt="SimuIDE System Architecture" width="100%" />
</div>

[Editable Mermaid source](assets/architecture.mmd) · [Slide image, 16:9](assets/architecture.png) · [Vector graphic](assets/architecture.svg) · [Engine internals](docs/architecture.md)

| Path | What crosses the boundary |
| --- | --- |
| **Compile** | Learn sends a sketch to `/api/compile`. Sandbox sends project files to `/api/arduino/compile`. Arduino CLI returns firmware or compiler diagnostics. |
| **Tutor** | Express forwards selected context to Gemini or OpenAI. Pico executes Sandbox tool calls in the browser. Built-in hints and local checks remain available without a provider. |
| **Storage** | Projects and progress can stay in the browser. Firebase clients can sync directly with Firestore. The optional Express circuit API uses MongoDB when connected. |

Four components handle simulation, editing, compilation and tutoring.

1. **Unified Project Model (`src/project/`)** — `useProjectStore` is the single source of truth for parts, wires, bend points, sketch files, selection, clipboard, and undo/redo history (including atomic batches for Pico turns).
2. **Headless Simulation Engine (`src/sim/`)** — Pure TypeScript with no DOM dependency, shared across the browser canvas, Vitest tests, and Pico's headless verification runs.
3. **Express Backend (`server/`)** — Validates and compiles sketches via `arduino-cli`, proxies AI requests so API keys never reach the browser, handles guest/account auth, and serves static production builds.
4. **Pico Tutor (`agent/`)** — Shared protocol (`core/`), dual-provider server adapters (`server/`), browser tool executor (`toolkit/`), Sandbox UI & agent loop (`sandbox/`), Learn hint/mastery coach (`learn/`), and golden-case evals (`evals/`).

> **Deep dives:** [Architecture](docs/architecture.md) · [Frontend Guide](docs/frontend.md) · [Persistence & Auth](docs/persistence-and-auth.md) · [Pico AI Tutor](agent/README.md) · [Project Structure](docs/project-structure.md)

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="how-it-works"></a>

## ⚙️ How It Works

<div align="center">
  <img src="assets/simulation-flow.svg" alt="Simulation frame loop diagram" width="100%" />
</div>

Every animation frame (~60 FPS), `SimEngine` (`src/sim/engine.ts`) steps the simulated ATmega328P CPU, builds a fresh nodal conductance system from the union-find netlist (`src/sim/netlist.ts`), solves node voltages and branch currents (`src/sim/solver.ts`), feeds resulting voltages back into GPIO/ADC pins, and emits live component visuals and electrical faults.

### Solver & Engine Formulas

**1. Nodal DC Operating Point** (`src/sim/solver.ts`)

Sources are converted to Norton equivalents relative to the 0 V reference, and node voltages are solved via Gaussian elimination with partial pivoting:

$$G \mathbf{v} = \mathbf{I}$$

**2. Piecewise LED Current** (`src/sim/solver.ts`)

Each LED is solved iteratively (up to 10 passes) as either open ($G_{\text{open}} = 10^{-9}\text{ S}$) or conducting above its forward voltage $V_f$ with series resistance $R_s = 15\ \Omega$:

$$I_{\text{LED}} = \begin{cases} \dfrac{V_a - V_c - V_f}{R_s} & \text{if conducting } (V_a - V_c > V_f) \\[10pt] (V_a - V_c)\, G_{\text{open}} & \text{if off} \end{cases}$$

Typical $V_f$ values in `src/sim/parts.ts`: red $1.8\text{ V}$, yellow $2.0\text{ V}$, green $2.1\text{ V}$, blue/white $3.0\text{ V}$.

**3. Frame Budget & LED Brightness** (`src/sim/engine.ts`)

At $f_{\text{CPU}} = 16\text{ MHz}$ and 60 FPS, each frame advances $N_{\text{frame}}$ clock cycles. Toggling PWM pins blend brightness by their high-time duty cycle $D$:

$$N_{\text{frame}} = \mathrm{round}\!\left(\frac{f_{\text{CPU}}}{60}\right) \approx 266{,}667 \text{ cycles}$$

$$b = \begin{cases} \min\!\left(\dfrac{I}{I_{\text{full}}},\, 1\right) & I > I_{\text{lit}} \\[8pt] 0 & \text{otherwise} \end{cases}$$

**4. Servo Angle Mapping** (`src/sim/engine.ts`)

When powered ($\ge 4.5\text{ V}$), pulse widths $t_p$ measured in microseconds map linearly to degrees:

$$\theta = 180^\circ \cdot \mathrm{clamp}\!\left(\frac{t_p - t_{\min}}{t_{\max} - t_{\min}},\, 0,\, 1\right)$$

| Symbol | Value / Source | Meaning |
| :--- | :--- | :--- |
| $G$ | $n \times n$ matrix | Nodal conductance matrix (siemens) |
| $\mathbf{v}$ | $\mathbb{R}^n$ vector | Solved node voltages relative to 0 V GND |
| $\mathbf{I}$ | $\mathbb{R}^n$ vector | Norton equivalent source currents injected per node |
| $V_a, V_c$ | volts | LED anode (`A`) and cathode (`C`) node voltages |
| $V_f$ | $1.8\text{–}3.0\text{ V}$ | LED forward voltage drop by color |
| $R_s$ | $15\ \Omega$ | Conducting LED internal series resistance |
| $G_{\text{open}}$ | $10^{-9}\text{ S}$ | Tiny leakage conductance keeping open circuits solvable |
| $I_{\text{lit}}, I_{\text{full}}$ | $1\text{ mA}, 10\text{ mA}$ | LED turn-on threshold and full-brightness current |
| $f_{\text{CPU}}$ | $16\text{ MHz}$ | Simulated ATmega328P clock frequency |
| $t_{\min}, t_{\max}$ | $544\ \mu\text{s},\, 2400\ \mu\text{s}$ | Standard servo pulse bounds (0° to 180°) |

**Electrical Fault Thresholds:** Pin overload error $> 40\text{ mA}$ · LED overcurrent warning $> 30\text{ mA}$ · Supply short error $> 500\text{ mA}$ · USB power budget warning $\ge 400\text{ mA}$ (80% of 500 mA).

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="quick-start"></a>

## 🚀 Quick Start

Use **Node.js 24.12+** and **npm 10+** for the current Firebase dependencies.

```bash
git clone https://github.com/shlokbshetty/SIMUIDE_LEARN.git
cd SIMUIDE_LEARN
bash run.sh
```

`run.sh` works on Linux, macOS, and Windows (Git Bash). It installs missing npm packages, downloads `arduino-cli` into `.tools/` if absent, installs `arduino:avr` plus the 10 tested Arduino libraries, starts both Vite (`5173`) and Express (`3000`), and opens `http://localhost:5173`.

- `bash run.sh --no-open` — Start without opening a browser tab
- `bash run.sh --setup-only` — Install missing dependencies/toolchain and exit
- `bash run.sh --help` — Show all options

<details>
<summary><strong>Manual Setup (without <code>run.sh</code>)</strong></summary>

1. **Install npm dependencies:**
   ```bash
   npm install
   npm install --prefix server
   ```

2. **Install `arduino-cli`:**
   - **Windows:** `winget install ArduinoSA.CLI`
   - **macOS:** `brew install arduino-cli`
   - **Linux:** see the [official install guide](https://arduino.github.io/arduino-cli/latest/installation/)

   If `arduino-cli` is not on your `PATH`, set `ARDUINO_CLI_PATH` in `.env` (see [Configuration](#configuration)).

3. **Install the AVR core and Arduino libraries:**
   ```bash
   npm run setup:arduino
   ```
   This installs `arduino:avr` and: `Servo`, `LiquidCrystal`, `LiquidCrystal I2C`, `Keypad`, `RTClib`, `Adafruit GFX Library`, `Adafruit NeoPixel`, `Adafruit SSD1306`, `Adafruit MPU6050`, and `DHT sensor library`.

4. **Start the app:**
   ```bash
   npm run dev:full
   ```
   Open `http://localhost:5173` (Learn) or `http://localhost:5173/sandbox` (Sandbox).

</details>

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="configuration"></a>

## 🔧 Configuration

Copy `.env.example` to `.env` (loaded from the repo root, with fallback to `server/.env`). All variables are optional for basic local simulation once `arduino-cli` is installed.

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `3000` | Express server port (`--port N` CLI flag overrides it). |
| `JWT_SECRET` | random per boot | Secret used to sign session & guest cookies/tokens. |
| `VITE_HOST` | unset | Bind host for Vite dev server (e.g. `0.0.0.0` in Docker). |
| `ARDUINO_CLI_PATH` | auto-detect | Absolute path to `arduino-cli` (`ARDUINO_CLI_BIN` alias also supported). |
| `PICO_PROVIDER` | auto | Force `gemini` or `openai`. Auto-picks Gemini if `GEMINI_API_KEY` is set, else OpenAI. |
| `GEMINI_API_KEY` | empty | Google AI Studio key for Pico chat, Learn hints, and cloud TTS. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model ID used by `agent/server/gemini.mjs`. |
| `OPENAI_API_KEY` | empty | OpenAI key for Pico (`GPT_API_KEY` alias also supported). |
| `OPENAI_MODEL` | `gpt-4.1-mini` | OpenAI model ID (`GPT_MODEL` alias also supported). |
| `PICO_CLOUD_VOICE` | enabled | Set to `off` for browser speech. Otherwise the server tries Aria Neural via `edge-tts`, then Gemini speech when configured. |
| `GEMINI_TTS_MODEL` | `gemini-2.5-flash-preview-tts` | Gemini model used for `/api/tutor/speech`. |
| `GEMINI_TTS_VOICE` | first in `voices.mjs` | Default prebuilt voice name for cloud TTS. |
| `PICO_DEBUG` | unset | Set to `1` to enable `/api/tutor/trace` (last 50 requests). **Leave off on shared servers.** |
| `ENABLE_CLOUD_SAVE` | `false` | Enables `/api/circuits` owner-scoped cloud save routes. |
| `MONGODB_URI` | empty | MongoDB connection string; if unset, server uses in-memory storage. |
| `VITE_FIREBASE_*` | empty | Optional Firebase web config (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`) for Google/Email sign-in and Firestore sync. |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="usage"></a>

## 🧭 Usage

### 🤖 Ask Pico

Try **“Why is my LED off?”** for a local wiring check. With a model connected, try **“Make the LED blink twice as fast, run it, and tell me what changed.”** You can also ask by voice in a supported browser.

Pico can inspect the live project, edit wires and code, compile a sketch, and test the result. It can make up to three repair attempts. If verification fails, Pico reports what remains unresolved. Undo a turn’s edits together with **Ctrl+Z**.

### 🛠️ Workspace controls

1. **Choose a Workspace**
   - Visit `/` (**SimuIDE Learn**) to follow the 30-lesson curriculum (M0–M9), check wiring step-by-step, earn certificates, and export/import progress JSON backups.
   - Visit `/sandbox` (**SimuIDE Sandbox**) to build freeform circuits, switch between **Circuit** and **Code** views, inspect parts, and run virtual instruments.
2. **Sign In or Use Guest Mode**
   - **Guest Mode** grants 1 hour of access per device every 24 hours with browser-local storage.
   - When Firebase keys are configured, learners can sign in with **Google** or **Email/Password** to sync Learn progress and circuits across devices (see [Persistence & Auth](docs/persistence-and-auth.md)).
3. **Ask Pico**
   - Open **Ask Pico** in the Sandbox header or use the coach dock in Learn. Without an API key, built-in hints, voltage readings, and quick compiler fixes still work. With `GEMINI_API_KEY` or `OPENAI_API_KEY`, Pico can inspect, edit, build, and verify circuits autonomously using 15 Sandbox tools. See [agent/README.md](agent/README.md).
4. **Import, Export & Share**
   - Save/open local `.simuide.json` files from the **File** menu.
   - Import or export Wokwi `diagram.json` files and full project ZIPs.
   - Generate offline `#circuit=...` share links (compressed into the URL fragment — no server sees the project).
   - Export SVG schematics, Bill of Materials (BOM), and SPICE netlists.

<details>
<summary><strong>Keyboard Shortcuts</strong></summary>

| Scope | Shortcut | Action |
| :--- | :--- | :--- |
| Global | `Ctrl+S` / `Ctrl+Shift+S` | Save / Save As `.simuide.json` |
| Global | `Ctrl+O` / `Ctrl+N` | Open / New project |
| Global | `Ctrl+R` / `Ctrl+U` | Verify (compile) / Upload to physical board (dev only) |
| Global | `F5` / `F6` | Start / Stop simulation |
| Global | `Ctrl+Shift+M` | Open Serial Monitor |
| Global | `Ctrl+G` | Toggle grid |
| Global | `Ctrl+,` | Open settings |
| Code | `Shift+Alt+F` | Format code (`clang-format` WASM) |
| Canvas | `Tab` / `Shift+Tab` | Focus next / previous part |
| Canvas | `Arrows` / `Shift+Arrows` | Nudge selection (1× or 5× grid step) |
| Canvas | `W` / `R` / `Space` / `Esc` | Wire tool / Rotate 90° / Pan / Select & cancel |
| Canvas | `Del` or `Backspace` | Delete selected parts or wire |
| Canvas | `0` `2` `3` `4` `5` `6` `7` `9` | Set wire color (black, red, orange, yellow, green, blue, purple, white) |
| Canvas | `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| Canvas | `Ctrl+C` / `Ctrl+X` / `Ctrl+V` / `Ctrl+A` | Copy / Cut / Paste / Select all |
| Canvas | `Ctrl++` / `Ctrl+-` / `Ctrl+Shift+H` | Zoom in / Zoom out / Fit to window |

</details>

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="project-structure"></a>

## 📁 Project Structure

```text
SIMUIDE_LEARN/
├── assets/          # Animated SVGs, architecture/loop diagrams, and app screenshots
├── agent/           # Pico AI tutor (core, server, toolkit, sandbox, learn, evals)
├── curriculum/      # 30 lessons (M0–M9), JSON schema, validator & bundle scripts
├── docs/            # Architecture, Frontend, Docker, Persistence & Auth, Structure
├── e2e/             # Playwright browser smoke & accessibility tests
├── examples/        # Sample exported circuit payloads
├── public/          # Static SimuIDE Learn app, interactive lab UI & headless grader
├── scripts/         # arduino-cli setup helper & CI workflow tests
├── server/          # Express API, arduino-cli runners, auth & optional MongoDB store
├── src/             # React 18 Sandbox UI, project model, Zustand stores & TS sim engine
├── Dockerfile       # Multi-stage production image (Vite build + Express + arduino-cli)
├── run.sh           # One-command setup & dev launcher
└── .env.example     # Complete environment variable template
```

See the full annotated tree in [docs/project-structure.md](docs/project-structure.md).

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="api-reference"></a>

## 🔌 API Reference

See the [developer reference](docs/reference.md) for shortcuts, settings and test commands.

All routes are served by `server/app.js` on port `3000` (proxied under `/api` by Vite in development).

### Health & Compilation

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health`, `/health` | Public | Returns `{ ok, cloudSave, hardware }`. Used by Docker `HEALTHCHECK`. |
| `GET` | `/api/learn/health` | Public | Compiler availability, supported boards, and AI provider status. |
| `POST` | `/api/arduino/compile` | Public | Compiles single or multi-file sketches via `arduino-cli`; returns Intel HEX. |
| `POST` | `/api/compile` | Public | Hardened allowlist-based compiler endpoint used by SimuIDE Learn. |
| `GET` | `/api/arduino/ports` | Public | Lists connected serial ports (**dev only** — disabled when `NODE_ENV=production`). |
| `POST` | `/api/arduino/upload` | Public | Uploads firmware to a connected board (**dev only** — disabled in production). |

### Pico AI Tutor

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/tutor` | Public | Streams SSE replies (Learn/legacy) or returns native tool calls (`mode: "sandbox_tools"`). |
| `POST` | `/api/tutor/speech` | Public | Synthesizes short spoken replies via Edge TTS or Gemini. The browser can fall back to Web Speech. |
| `GET` | `/api/tutor/trace` | Public | Last 50 tutor request traces (**only mounted when `PICO_DEBUG=1`**). |

### Auth, Guest Mode & Persistence

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/firebase-config` | Public | Returns Firebase web client config when `VITE_FIREBASE_*` keys are set. |
| `GET` / `POST` | `/api/auth/guest` | Public | Checks or starts a 1-hour / 24-hour cooldown guest session (`simuide_guest` cookie). |
| `POST` | `/api/auth/register`, `/login` | Public | Creates or authenticates a local/MongoDB account and returns a signed token. |
| `GET` | `/api/auth/me` | Bearer | Returns the authenticated user summary. |
| `GET` / `PUT` | `/api/learn/progress` | Bearer | Reads or saves Learn progress via `storageStore` (falls back to in-memory). |
| `GET` | `/api/circuits/share/:shareId` | Public | Fetches a circuit explicitly marked public by its owner (`ENABLE_CLOUD_SAVE=true`). |
| `GET` / `POST` | `/api/circuits` | Bearer | Lists or creates/updates owner-scoped circuits (`ENABLE_CLOUD_SAVE=true`). |
| `GET` / `DELETE` | `/api/circuits/:id` | Bearer | Fetches or deletes an owner-scoped circuit (`ENABLE_CLOUD_SAVE=true`). |
| `POST` | `/api/circuits/:id/share` | Bearer | Enables a public read-only share ID for an owned circuit (`ENABLE_CLOUD_SAVE=true`). |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="testing"></a>

## 🧪 Testing

| Command | What it tests |
| :--- | :--- |
| `npx tsc -b --noEmit` | TypeScript project typecheck |
| `npm run lint` | ESLint checks |
| `npm test` | Frontend, canvas, editor, simulation engine, and Sandbox agent tests (Vitest) |
| `npm test --prefix server` | Express routes, auth/cloud store, config, and sketch validation (`node:test`) |
| `npm run test:learn` | Curriculum scripts, Learn simulator phases 1–5, and agent tests (`node:test`) |
| `npm run validate:lessons` | Validates all 30 lesson JSON files against schema and pin registries |
| `npm run test:e2e` | Builds production bundle and runs Playwright Chromium smoke & a11y tests |
| `npm run eval:tutor -- --replay` | Replays Pico golden cases with real build/sim verification (no AI key needed) |
| `npm run eval:tutor` | Runs Pico golden cases against live Gemini (requires `GEMINI_API_KEY`) |

> Install Playwright's browser once before running e2e tests: `npx playwright install --only-shell chromium`.

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests, server tests, curriculum/tooling tests, agent tests, lesson validation, production build, and Playwright browser smoke tests on every PR and push to `main`. Live LLM evals are excluded from CI.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="deployment"></a>

## 🐳 Deployment

Build and run the unified multi-stage Docker image (Vite bundle + Express + `arduino-cli` + 10 libraries on port `3000`):

```bash
docker build -t simuide-web .
docker run -p 3000:3000 simuide-web
```

Or use Docker Compose:

```bash
# Production (port 3000, NODE_ENV=production)
docker compose up --build

# Development with hot reload (ports 5173 & 3000)
docker compose -f docker-compose.dev.yml up --build
```

`cloudbuild.yaml` deploys to **Google Cloud Run** as a private service (`--no-allow-unauthenticated`). When `NODE_ENV=production`, `/api/arduino/ports` and `/api/arduino/upload` are automatically disabled. See [docs/docker.md](docs/docker.md) for full details.

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="troubleshooting"></a>

## 🩺 Troubleshooting

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **"Arduino server is not running"** | Frontend started without the backend, or port `3000` is occupied. | Run `npm run dev:full` (or `bash run.sh`) and verify `http://localhost:3000/api/health` returns `{"ok":true}`. |
| **"Failed to start arduino-cli"** | `arduino-cli` is missing or not on `PATH`. | Install it (`winget` / `brew` / binary), run `npm run setup:arduino`, or set `ARDUINO_CLI_PATH` in `.env`. |
| **"Port 3000 or 5173 is already in use"** | A previous SimuIDE instance or another app holds the port. | Close the existing process or pass `--port` to `server/index.js`. |
| **Pico says no API key is configured** | Neither `GEMINI_API_KEY` nor `OPENAI_API_KEY` / `GPT_API_KEY` is set. | Add one to `.env` and restart the server. Built-in hints and voltage checks still work offline. |
| **Debugging unexpected Pico replies** | Prompt, tool result, or model error needs inspection. | Set `PICO_DEBUG=1` in `.env`, restart, and inspect `http://localhost:3000/api/tutor/trace` (turn off afterward). |
| **Google Sign-In button is disabled** | Firebase environment variables are missing. | Add the 6 `VITE_FIREBASE_*` keys to `.env` and restart, or use **Continue as guest**. |

<p align="right"><a href="#top">⬆️ Back to top</a></p>

---

<a id="contributing"></a>

## 🤝 Contributing

Contributions are welcome — whether fixing a bug, adding a simulated component, improving a lesson, or refining documentation. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

<a id="license"></a>

## 📄 License

Distributed under the [MIT License](LICENSE).
