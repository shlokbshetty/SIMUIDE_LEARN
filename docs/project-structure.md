<a id="top"></a>

# SimuIDE — Project Structure

[← Back to README](../README.md) · [Architecture](architecture.md) · [Frontend Guide](frontend.md)

---

```text
SIMUIDE_LEARN/
├── assets/                        # Brand & documentation SVGs + real UI screenshots
│   ├── header.svg                 # Animated IC chip logo, title & tagline header
│   ├── index.svg                  # Staggered animated index banner
│   ├── cover.png                  # README cover made from the landing page
│   ├── first-circuit.png          # Running D8 lesson in the simulator
│   ├── architecture.svg           # System architecture diagram
│   ├── architecture.mmd           # Editable Mermaid source
│   ├── architecture.png           # Slide image (3200 × 1800)
│   ├── simulation-flow.svg        # 60 FPS avr8js + DC solver frame loop diagram
│   ├── pico-agent-loop.svg        # Pico Sandbox native tool-calling loop diagram
│   ├── screenshot-learn.png       # SimuIDE Learn landing page capture
│   ├── screenshot-sandbox.png     # SimuIDE Sandbox circuit canvas capture
│   └── screenshot-lab.png         # Interactive M1-L1 lab capture
├── agent/                         # Pico AI tutor (see agent/README.md)
│   ├── core/                      # protocol.mjs (schemas/actions), sse.mjs, voices.mjs, client.mjs
│   ├── server/                    # tutor.mjs, gemini.mjs, openai.mjs, prompt.mjs, speech.mjs, trace.mjs
│   ├── toolkit/                   # sandboxTools.ts (15 tools), index.ts, circuit.ts, inspect.ts, build.ts, headless.ts
│   ├── sandbox/                   # AIPanel.tsx, sandboxAgent.ts, agentLoop.ts, fixBuild.ts, offline.ts, voice UI
│   ├── learn/                     # hints.mjs, mastery.mjs, tutor.js, voice-tutor.js, learn-ai-circuit.js
│   └── evals/                     # Golden cases, replay harness & live eval runner
├── curriculum/                    # 30 structured lessons (M0–M9), schema & scripts
│   ├── lessons/                   # index.json + m0-l1..m9-l3 lesson JSON files
│   ├── schema/                    # lesson.schema.json
│   └── scripts/                   # validate-lessons, build-preview-data & wiring/progress tests
├── docs/                          # Technical documentation
│   ├── architecture.md            # System architecture, solver math & 46 supported parts
│   ├── reference.md               # API routes, shortcuts, configuration and tests
│   ├── docker.md                  # Dockerfile, Compose & Cloud Run deployment guide
│   ├── frontend.md                # Learn & Sandbox frontend, stores, instruments & shortcuts
│   ├── persistence-and-auth.md    # Local save, share links, Guest Mode, Firebase & MongoDB
│   └── project-structure.md       # This annotated directory map
├── e2e/                           # Playwright browser smoke, dialog & keyboard a11y tests
├── examples/                      # Sample exported circuit payloads
├── public/                        # Static SimuIDE Learn site & interactive lab
│   ├── learn.html                 # SimuIDE Learn landing page (served at /)
│   ├── curriculum/preview/        # Lab UI (index.html, progress, certificate, pico-coach, styles, assets, vendor)
│   └── src/sim/                   # Headless Learn simulator/grader, Firebase & guest helpers, phase1–5 tests
├── scripts/                       # setup-arduino.mjs & CI workflow verification tests
├── server/                        # Node.js / Express backend (port 3000)
│   ├── index.js                   # Entry point (.env loading, optional MongoDB, listen)
│   ├── app.js                     # Express app factory & route mounting
│   ├── config/db.js               # Optional MongoDB connection
│   ├── models/                    # Mongoose schemas: User.js, Circuit.js, LearnProgress.js
│   ├── routes/                    # arduino.js, auth.js, circuits.js, learn.js, progress.js
│   ├── services/                  # arduinoCli.js, compiler-server.mjs, authService.js, sketchValidation.js, storageStore.js
│   └── test/                      # node:test suite (app, auth-cloud, config, sketchValidation)
├── src/                           # React 18 + TypeScript Sandbox (served at /sandbox)
│   ├── main.tsx                   # Entry point (@wokwi/elements)
│   ├── App.tsx                    # Root shell (Circuit / Code views, auth gate, Pico drawer)
│   ├── api/                       # arduino.ts, auth.ts, circuits.ts
│   ├── features/
│   │   ├── ai-tutor/              # voiceSession.ts
│   │   ├── canvas/                # CircuitCanvas, ComponentPanel, PartView, Breadboard, PartInspector, Multimeter, WireLayer, wireRouting, arrange, keyboard, SimOverlay
│   │   ├── editor/                # Editor, CodeEditor (Monaco), Sidebar, BottomPanel, ArduinoToolbar, completions, formatCode, logicAnalyzer, serialPlotter
│   │   └── workspace/             # MenuBar, MainToolbar, StatusBar, powerBudget, AuthModal, LoadDialog, HelpDialogs, ShareDialogs
│   ├── hooks/                     # useBuildActions, useMenuActions, useProjectFiles
│   ├── lib/                       # browserFiles, firebase, guestSession, passwordRules, viteChunks
│   ├── project/                   # projectStore, types, serialize, wokwi, wokwiZip, shareLink, netlistExport, wires, starter, examples, fileNames, labels, ids
│   ├── sim/                       # Pure-TS engine: parts (46), netlist, solver, avr, peripherals, devices, logicCapture, engine, __fixtures__
│   ├── store/                     # arduinoStore, simulationStore, buildLog, diagnostics, serialLog
│   ├── styles/                    # index.css, studio.css
│   └── types/                     # arduino.ts
├── .github/workflows/ci.yml       # CI pipeline (typecheck, lint, unit, server, learn, build, e2e)
├── Dockerfile                     # Multi-stage production container
├── Dockerfile.dev                 # Development container with hot reload
├── docker-compose.yml             # Production compose (port 3000)
├── docker-compose.dev.yml         # Development compose (ports 5173 & 3000)
├── cloudbuild.yaml                # Private Google Cloud Run deployment
├── firestore.rules                # Firebase Firestore security rules
├── run.sh                         # One-command setup & dev launcher
├── .env.example                   # Environment variable template
├── CONTRIBUTING.md                # Contributor guide
├── LICENSE                        # MIT License
└── README.md                      # Main project README
```

<p align="right"><a href="#top">⬆️ Back to top</a></p>
