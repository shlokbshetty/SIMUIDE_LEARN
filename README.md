![SimuIDE Learn — Learn electronics, one wire at a time. Pico, the orange TV tutor, beside an Arduino Uno, LED and resistor.](assets/cover.png)

**SimuIDE Learn** is a browser-based electronics lab. Build a circuit, write an Arduino sketch, and measure what the pins actually do. **Pico** follows your wiring, points to the next pin, and explains each connection.

[Quick start](#quick-start) · [First circuit](#first-circuit) · [Sandbox](#sandbox) · [Architecture](#architecture) · [Developer reference](docs/reference.md)

## Quick start

Install Node.js and npm. Use **Node.js 24.12+** for the current Firebase dependencies. Run the following in a terminal with Bash, including Git Bash on Windows.

```bash
git clone https://github.com/shlokbshetty/SIMUIDE_LEARN.git
cd SIMUIDE_LEARN
bash run.sh
```

The launcher installs missing packages, sets up Arduino CLI and the AVR libraries, and starts both servers. Open [Learn](http://localhost:5173/) or [Sandbox](http://localhost:5173/sandbox). **Continue as guest** gives you one hour per device every 24 hours. You can follow the guided labs without a model API key or a physical board.

<details>
<summary>Manual setup and launch options</summary>

With [Arduino CLI](https://arduino.github.io/arduino-cli/latest/installation/) on your PATH, run these commands from the repository root.

```bash
npm ci
npm ci --prefix server
npm run setup:arduino
npm run dev:full
```

Vite serves the frontend on port 5173 and forwards API calls to Express on port 3000. Check [server health](http://localhost:3000/api/health) and [compiler availability](http://localhost:3000/api/learn/health) if a sketch fails to build.

Use `bash run.sh --setup-only` to install the toolchain without launching the app, or `bash run.sh --no-open` to start it without opening a browser tab.

</details>

## First circuit

Choose **Wire an LED** on the landing page. In [Blink an External LED on D8](curriculum/lessons/m1-l1-blink-external-led.json), Pico highlights the two ends of each wire. Connect **D8** to a **220 Ω resistor**, the resistor to the LED’s **long leg**, and the **short leg** to **GND**.

![Arduino Uno pin D8 through a 220 ohm resistor to the LED anode, with the cathode connected to GND.](assets/first-circuit.svg)

![Pico highlights Arduino pin D8 and the first lead of the resistor in the guided lab.](assets/screenshot-lab.png)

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

### Where to go next

The [30 labs](curriculum/lessons/index.json) span ten modules. Each lab saves your wiring and progress so you can return to a half-built circuit.

| Modules | What you build | What to look for |
| --- | --- | --- |
| 0–1 | Breadboard circuits, an LED blinker and a traffic light | Polarity, current and timing |
| 2–3 | A pedestrian crossing, dimmer and night light | Switch bounce, ADC readings and PWM |
| 4–6 | A parking sensor, weather display and keypad lock | Pulse width, I²C and sensor thresholds |
| 7 | Timer interrupts and port control | How AVR registers change a pin |
| 8–9 | ESP32 logic, Wi-Fi and MQTT previews | 3.3 V signals and network behavior |

The Uno labs execute compiled AVR firmware. ESP32 activities use scripted previews. You can export progress as JSON and print a completion certificate.

## Sandbox

The [free sandbox](http://localhost:5173/sandbox) opens with its own Blink example on **D13**. Click **Simulate**, then **Logic Analyzer**. The capture below shows one second high and one second low, a **0.5 Hz** signal with a **50% duty cycle**.

![A running Uno circuit with a red LED and the D13 waveform in the logic analyzer.](assets/screenshot-sandbox.png)

- **Build** with 46 parts, edit their properties, and route wires on the canvas. Switch to **Code** to edit a multi-file sketch in Monaco.
- **Measure** voltage or continuity with the multimeter. Use the serial monitor, plotter and power readout to investigate unexpected behavior.
- **Share** a `.simuide.json` project, a Wokwi diagram or ZIP, or a link with the compressed circuit in its URL fragment. SVG, bill of materials and SPICE exports are also available.

### Ask Pico

Try **“Why is my LED off?”** for a local wiring check. With a model connected, try **“Make the LED blink twice as fast, run it, and tell me what changed.”** You can also ask by voice in a supported browser.

Pico can inspect the live project, edit wires and code, compile a sketch, and test the result. It can make up to three repair attempts. If verification fails, Pico reports what remains unresolved. Undo a turn’s edits together with **Ctrl+Z**.

## Architecture

**The server compiles the sketch. The browser runs the circuit.** Learn loads the Uno firmware into an avr8js Web Worker. Sandbox combines an emulated ATmega328P with a DC solver so that voltage readings and pin states affect one another.

![System architecture showing the browser, Express API, Arduino CLI, optional model providers, MongoDB and direct Firebase client sync.](assets/architecture.svg)

[Editable Mermaid source](assets/architecture.mmd) · [Slide image, 16:9](assets/architecture.png) · [Vector graphic](assets/architecture.svg) · [Engine internals](docs/architecture.md)

| Path | What crosses the boundary |
| --- | --- |
| **Compile** | Learn sends a sketch to `/api/compile`. Sandbox sends project files to `/api/arduino/compile`. Arduino CLI returns firmware or compiler diagnostics. |
| **Tutor** | Express forwards selected context to Gemini or OpenAI. Pico executes Sandbox tool calls in the browser. Built-in hints and local checks remain available without a provider. |
| **Storage** | Projects and progress can stay in the browser. Firebase clients can sync directly with Firestore. The optional Express circuit API uses MongoDB when connected. |

## Configuration

For model-assisted edits, copy [`.env.example`](.env.example) to `.env`, set **one** of `GEMINI_API_KEY` or `OPENAI_API_KEY`, and restart the server. Keep model keys on the server. Set `PICO_CLOUD_VOICE=off` to use browser speech. The server otherwise tries Aria Neural through `edge-tts`, then Gemini speech when configured.

See [settings and defaults](docs/reference.md#configuration) for provider selection, authentication and storage. For a production build, see [Docker and deployment](docs/docker.md).

## Development

```bash
npm test
npm test --prefix server
npm run test:learn
npm run validate:lessons
npm run build
```

| Guide | Contents |
| --- | --- |
| [Frontend](docs/frontend.md) · [Project structure](docs/project-structure.md) | Workspaces, canvas, editor and source layout |
| [Pico](agent/README.md) | Tutor tools, verification, speech and evaluations |
| [Persistence and sharing](docs/persistence-and-auth.md) | Project files, accounts, backup and sync |
| [Developer reference](docs/reference.md) | Shortcuts, API routes, configuration, tests and troubleshooting |

[Contributing](CONTRIBUTING.md) · [CI workflow](.github/workflows/ci.yml) · [MIT license](LICENSE)
