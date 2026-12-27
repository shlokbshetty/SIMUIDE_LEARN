# SimuIDE

An Arduino workspace in the browser: place parts on a breadboard, wire them to an Arduino Uno, write the sketch, then build it and run it in a simulated ATmega328P (`avr8js`).

> **Being rebuilt.** The circuit engine and project model are being rewritten so that what you see in the simulator matches a real circuit.

## What you need

- Node.js 20+ and npm 10+
- `arduino-cli` with the AVR core, to build sketches (simulation needs a build too)

## Quick start

```bash
./run.sh
```

This installs whatever is missing (npm packages, `arduino-cli`, the AVR core and the Arduino libraries), starts the app and opens http://localhost:5173. It needs Node.js 20.19 or newer and works on Linux, macOS and Windows (in Git Bash). The first run downloads a lot; later runs skip what is already there. `./run.sh --help` lists the options.

To set things up by hand instead, follow the steps below.

## 1) Install

```bash
npm install
npm install --prefix server
```

## 2) Install arduino-cli

- Windows: `winget install ArduinoSA.CLI`
- macOS: `brew install arduino-cli`
- Linux: see the [install docs](https://arduino.github.io/arduino-cli/latest/installation/)

Then install the AVR core:

```bash
arduino-cli core update-index
arduino-cli core install arduino:avr
arduino-cli lib install Servo LiquidCrystal Keypad RTClib "Adafruit NeoPixel" "Adafruit SSD1306" "Adafruit MPU6050" "DHT sensor library"
```

Only the libraries your sketch includes are needed: these are the ones the simulated parts have been tested with.

If `arduino-cli` isn't on your `PATH`, set `ARDUINO_CLI_PATH` in `.env` (see `.env.example`).

## 3) Start

```bash
npm run dev:full
```

Open http://localhost:5173. This starts the Vite frontend (5173) and the Express server (3000); the frontend reaches the server through Vite's `/api` proxy.

## Pico, the AI tutor

Pico answers questions, builds and fixes circuits in the Sandbox, and gives hints in Learn. Put a Google AI Studio key in `.env` as `GEMINI_API_KEY` and restart the server. Without a key, hints, voltage readings and the simplest compiler fixes still work.

All of its code is in [agent/](agent/README.md), which also explains how to debug it.

## Tests

```bash
npm test                 # frontend and simulator (Vitest)
npm test --prefix server # server (node:test)
npx playwright install --only-shell chromium # once, for the browser tests
npm run test:e2e         # build, then smoke test it in a browser (Playwright)
npm run test:learn       # Learn lessons and tutor (node:test)
npm run eval:tutor       # try the tutor on golden cases (needs GEMINI_API_KEY)
```

## Common problems

**"Arduino server is not running"**: start both halves with `npm run dev:full`, and check that http://localhost:3000/api/health returns `{"ok":true}` and that port 3000 is free.

**"Failed to start arduino-cli"**: install it (above), run `arduino-cli core install arduino:avr`, or set `ARDUINO_CLI_PATH`.

## Saved projects (off by default)

Projects save to and open from a `.simuide.json` file. Cloud save to MongoDB exists, but there are no accounts yet, so anyone who can reach the server could read or delete every project. It only runs when `ENABLE_CLOUD_SAVE=true` and `MONGODB_URI` are set; use it only on a local or private server.

## Docker

```bash
docker build -t simuide-web .
docker run -p 3000:3000 simuide-web
```

`cloudbuild.yaml` deploys to Cloud Run as a **private** service (`--no-allow-unauthenticated`). On a hosted server, Upload and serial ports are turned off.

## Tech stack

- Frontend: React, TypeScript, Vite, Zustand, Monaco, `@wokwi/elements`
- Simulation: `avr8js`
- Server: Node.js, Express; `arduino-cli` for builds

## Documentation

- [Pico, the AI tutor](agent/README.md)
- [Project Structure](docs/project-structure.md)
- [Architecture](docs/architecture.md)
- [Frontend Guide](docs/frontend.md)
- [Docker & Deployment](docs/docker.md)
