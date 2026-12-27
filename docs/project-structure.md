# SimuIDE Web — Project Structure

```text
learnhardware/
├── docs/                          # Technical documentation & diagrams
│   ├── architecture.md
│   ├── docker.md
│   ├── frontend.md
│   ├── integration.md
│   ├── mongodb-export.md
│   ├── project-structure.md
│   └── assets/
│       └── system-architecture.jpeg
├── examples/                      # Sample exported circuit payloads
├── agent/                         # Pico, the AI tutor, and its tools (see agent/README.md)
│   ├── core/                      # Reply format and streaming, shared by server and browser
│   ├── server/                    # /api/tutor and /api/tutor/speech: prompt, Gemini calls, debug trace
│   ├── toolkit/                   # Tools: check wiring, measure, explain, build, simulate; circuit validator
│   ├── sandbox/                   # Sandbox chat panel, agent loop, Fix with Pico, voice, transcript
│   ├── learn/                     # Learn hints, mastery, chat and voice
│   └── evals/                     # Golden cases and the Gemini eval runner
├── curriculum/                    # 30 structured lessons (M0–M9), schema, scripts & tests
│   ├── lessons/                   # index.json + m0-l1..m9-l3 lesson JSONs
│   ├── schema/                    # lesson.schema.json
│   └── scripts/                   # validate-lessons, build-preview-data, wiring, lab and progress tests
├── public/                        # Static SimuIDE Learn dashboard & lesson simulator
│   ├── learn.html                 # SimuIDE Learn landing page
│   ├── curriculum/preview/        # Interactive lab (index.html, progress, certificate, pico-coach, styles, assets, vendor)
│   └── src/sim/                   # Headless Learn simulator/grader/checker & phase1–5 tests
├── server/                        # Node.js / Express backend (port 3000)
│   ├── index.js                   # Entry point (.env, optional MongoDB, listen)
│   ├── app.js                     # Express app factory (/api/health, /api/learn/health, /api/compile, /api/tutor, /api/arduino, optional /api/circuits)
│   ├── config/
│   │   └── db.js                  # Optional MongoDB connection (ENABLE_CLOUD_SAVE=true)
│   ├── models/
│   │   └── Circuit.js             # Mongoose model
│   ├── routes/
│   │   ├── arduino.js             # /api/arduino/compile, dev-only /ports and /upload
│   │   ├── circuits.js            # Optional /api/circuits CRUD
│   │   └── learn.js               # /api/learn/health, /api/compile, /api/tutor, /api/tutor/speech
│   ├── services/
│   │   ├── arduinoCli.js          # Multi-file arduino-cli runner (FIFO queue & timeout)
│   │   ├── compiler-server.mjs    # Hardened arduino-cli runner for Learn (/api/compile)
│   │   └── sketchValidation.js    # File name, size, FQBN, and single-.ino validation
│   └── test/                      # node:test suite (app.test.js, sketchValidation.test.js)
├── src/                           # React 18 + TypeScript Sandbox (feature-based layout)
│   ├── main.tsx                   # Entry point (@wokwi/elements)
│   ├── App.tsx                    # Root dual-view shell (Circuit / Code) + Pico AI panel
│   ├── features/
│   │   ├── canvas/                # CircuitCanvas, ComponentPanel, PartView, Breadboard, pins, partIo, partVisuals, wireRouting, wireColors, WireLayer, WireBar, useBendDrag, projectRoute, SimOverlay, useSimBinding, PartInspector, partProperties
│   │   ├── editor/                # Editor, CodeEditor (Monaco), Sidebar (Explorer), BottomPanel, ArduinoToolbar, monaco, arduinoApi, completions, formatCode, formatEvent, types
│   │   └── workspace/             # MenuBar, MainToolbar, StatusBar, HelpDialogs, LoadDialog
│   ├── hooks/                     # useBuildActions, useMenuActions, useProjectFiles (+ tests)
│   ├── lib/                       # browserFiles (file picker / download helpers)
│   ├── project/                   # Project model, projectStore, serialize, wokwi, wokwiZip, shareLink, wires, starter, examples, fileNames, labels, ids
│   ├── sim/                       # Pure-TS ATmega328P engine: parts (35), netlist, solver, avr, devices, peripherals, serial, engine
│   ├── store/                     # arduinoStore, simulationStore, buildLog, diagnostics, serialLog
│   ├── api/                       # arduino.ts, circuits.ts
│   ├── styles/                    # index.css, studio.css
│   └── types/                     # arduino.ts
├── Dockerfile                     # Multi-stage production image (Vite build + node:20-slim + arduino-cli)
├── Dockerfile.dev                 # Dev image (node:20-slim + arduino-cli + Vite + Express)
├── docker-compose.yml             # Production compose (port 3000, curl healthcheck)
├── docker-compose.dev.yml         # Development compose (ports 5173 & 3000, hot reload)
├── cloudbuild.yaml                # Private Cloud Run deployment config
├── README.md
└── package.json
```
