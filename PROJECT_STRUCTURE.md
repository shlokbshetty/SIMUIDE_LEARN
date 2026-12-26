# SimuIDE Web — Project Structure

```text
learnhardware/
├── server/                        # Node.js / Express backend (port 3000)
│   ├── index.js                   # Entry point (loads .env, optional MongoDB, listens)
│   ├── app.js                     # Express app factory (/api/health, /api/arduino, optional /api/circuits)
│   ├── db.js                      # Optional MongoDB connection (ENABLE_CLOUD_SAVE=true)
│   ├── routes/
│   │   ├── arduino.js             # /compile, and dev-only /ports and /upload
│   │   └── circuits.js            # Optional CRUD for saved projects
│   ├── services/
│   │   ├── arduinoCli.js          # arduino-cli runner with FIFO queue & timeout
│   │   └── sketchValidation.js    # File name, size, board FQBN, and single-.ino validation
│   ├── models/
│   │   └── Circuit.js             # Mongoose model
│   └── test/                      # node:test suite (app.test.js, sketchValidation.test.js)
├── src/                           # React 18 + TypeScript frontend (Vite)
│   ├── app/
│   │   ├── App.tsx                # Dual-view shell (Simulation / Code Editor)
│   │   ├── actions/               # Build, menu/shortcuts, project files & autosave hooks
│   │   ├── canvas/                # PartView, Breadboard, pins, wireRouting, SimOverlay, useSimBinding, ValueEditor
│   │   └── components/            # CircuitCanvas, ComponentPanel, MainToolbar, MenuBar, StatusBar, AIPanel
│   │       └── arduino-ide/       # Sidebar (Explorer), Editor, BottomPanel (Problems/Output/Serial), syntaxHighlighter
│   ├── components/                # ArduinoToolbar, LoadDialog
│   ├── project/                   # Project model, Zustand store, .simuide.json serializer, starter project
│   ├── sim/                       # Pure-TS circuit engine: parts, netlist, DC solver, avr8js wrapper, engine
│   ├── store/                     # arduinoStore, simulationStore
│   ├── api/                       # arduino.ts, circuits.ts
│   └── types/                     # arduino.ts
├── Dockerfile                     # Multi-stage production image (Vite build + node:20-slim + arduino-cli)
├── Dockerfile.dev                 # Dev image (node:20-slim + arduino-cli + Vite + Express)
├── docker-compose.yml             # Production compose (port 3000, curl healthcheck)
├── docker-compose.dev.yml         # Development compose (ports 5173 & 3000, hot reload)
├── cloudbuild.yaml                # Private Cloud Run deployment config
└── package.json                   # Frontend dependencies and scripts
```
