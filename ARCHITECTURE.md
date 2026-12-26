# System Architecture — SimuIDE Web

SimuIDE Web is a browser-based Arduino circuit simulator and IDE. It compiles sketches via `arduino-cli` on the Express backend and simulates the resulting ATmega328P firmware and circuit netlist directly in the browser with `avr8js`.

> **Rebuild note:** The circuit engine and project model were rebuilt so simulated behavior matches the wired circuit. The AI assistant panel (`src/app/components/AIPanel.tsx`) is currently switched off until it is re-integrated with the new engine.

```mermaid
flowchart LR
    subgraph Browser["Client Side (Browser)"]
        UI["React 18 + TypeScript UI"]
        Canvas["SVG Circuit Canvas + @wokwi/elements"]
        Store["Zustand Stores (project, arduino, simulation)"]
        Sim["SimEngine (Netlist + Nodal DC Solver + avr8js)"]
    end

    subgraph Server["Node.js / Express Server (port 3000)"]
        API["REST API (/api/health, /api/arduino/*)"]
        CLI["arduino-cli (arduino:avr + Servo)"]
        Cloud["Optional Cloud Save (/api/circuits)"]
    end

    UI --> Store
    Canvas --> Store
    Store --> Sim
    Sim -->|"LEDs, Uno L/PWR/TX/RX, servo, buzzer, serial"| Canvas
    Store -->|"/api/arduino/compile, /ports, /upload"| API
    API --> CLI
    API -.->|"only when ENABLE_CLOUD_SAVE=true"| Cloud
```

## Core Pillars

1. **Single Project Model (`src/project/`):** `useProjectStore` holds parts (including `x`, `y`, `rotation`, `attrs`), wires, sketch files, clipboard, and undo/redo history. `.simuide.json` serialization (`src/project/serialize.ts`) also imports legacy canvas and cloud JSON formats.
2. **Browser Simulation Engine (`src/sim/`):** Pure TypeScript with no DOM dependency (tested with Vitest):
   - `parts.ts`: Electrical models for the 35 supported part types (`arduino-uno`, `resistor`, `led`, `led-green`, `led-blue`, `led-yellow`, `pushbutton`, `potentiometer`, `buzzer`, `servo`, `breadboard`, `breadboard-half`, `slide-switch`, `dip-switch-8`, `rgb-led`, `7seg`, `led-bar-graph`, `analog-joystick`, `rotary-encoder`, `membrane-keypad`, `photoresistor-sensor`, `ntc-sensor`, `gas-sensor`, `flame-sensor`, `sound-sensor`, `pir`, `hcsr04`, `dht22`, `neopixel`, `neopixel-matrix`, `lcd-16x2`, `lcd-20x4`, `ssd1306`, `ds1307`, `mpu6050`).
   - `peripherals.ts`: Parts that react within a frame: pulse sensors, keypad scanning, the encoder, NeoPixels, the parallel LCD and the I²C bus.
   - `devices.ts`: Register-level models of the HD44780, SSD1306, DS1307 and MPU6050.
   - `netlist.ts`: Groups connected pins across wires, breadboard strips/rails, and internal part links.
   - `solver.ts`: Nodal DC solver handling resistances, voltage sources, and piecewise LEDs.
   - `avr.ts`: `Atmega328p` wrapper around `avr8js` (GPIO, Timer0/1/2, ADC, USART0).
   - `engine.ts`: Runs CPU frames, updates inputs/outputs (including onboard Uno `PWR`, `L`, `TX`, and `RX` LEDs), and reports electrical diagnostics (shorts, >40 mA pin overload, >30 mA LED overcurrent, reversed LED, floating inputs).
3. **Express Backend (`server/`):**
   - `app.js`: Mounts `/api/health`, `/health`, `/api/arduino`, and (only when `ENABLE_CLOUD_SAVE=true`) `/api/circuits`. Serves `dist/` when `NODE_ENV=production`.
   - `routes/arduino.js` & `services/arduinoCli.js`: Sketch validation (`sketchValidation.js`), compilation returning Intel HEX for browser simulation, and dev-only serial port listing and board upload.
4. **Deployment:** Multi-stage `Dockerfile` builds the Vite frontend and runs Express + `arduino-cli` in a single `node:20-slim` container on port `3000`.
