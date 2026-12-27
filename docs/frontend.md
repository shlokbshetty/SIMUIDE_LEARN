# SimuIDE Web — Frontend Documentation

## Overview

SimuIDE Web is a browser-based Arduino circuit simulator and IDE built with **React 18**, **TypeScript**, **Zustand**, **Tailwind CSS**, **Vite**, **`@wokwi/elements`**, and **`avr8js`**. It provides two views: a circuit canvas (`simulation`) and a tabbed code editor (`code-editor`).

## Architecture

```text
React UI Components (src/app/)
  MenuBar · MainToolbar · ComponentPanel · CircuitCanvas · AIPanel (off)
  Sidebar (Explorer) · Editor · BottomPanel (Problems, Output, Serial) · StatusBar
        │
Zustand State Stores
  useProjectStore (src/project/projectStore.ts)
  useArduinoStore (src/store/arduinoStore.ts)
  useSimulationStore (src/store/simulationStore.ts)
        │
Services & Engine
  SimEngine / Netlist / Solver / Atmega328p (src/sim/)
  API clients (src/api/arduino.ts, src/api/circuits.ts)
        │
Express Backend (port 3000, proxied via Vite /api)
```

## Key Directories

- `src/app/App.tsx`: Root shell coordinating views, toolbar, bottom panel, settings, autosave, and cloud dialog.
- `src/app/actions/`: `useBuildActions.ts` (verify, upload, simulate), `useMenuActions.ts` (menu commands and global keyboard shortcuts), `useProjectFiles.ts` (autosave, open/save `.simuide.json`, ZIP/SVG/BOM export, optional cloud save), `browserFiles.ts`.
- `src/app/canvas/`: `PartView.tsx` (Wokwi elements, breadboards, rotation, upright labels), `Breadboard.tsx`, `pins.ts` (pin cache, rotation math, rotated bounds, snap), `wireRouting.ts` (routes wires at right angles through their bends and around parts), `WireLayer.tsx` (wires, click areas and bend handles), `useBendDrag.ts` (dragging and snapping bends), `WireBar.tsx` and `wireColors.ts` (colours of the selected wire), `SimOverlay.tsx` (LED glow, buzzer rings), `useSimBinding.ts` (inputs, LEDs, servos, buzzers, onboard Uno LEDs, Web Audio), `partIo.ts` (what each part's element sends to and shows from the simulation), `PartInspector.tsx` (property drawer for the selected part), `partProperties.ts` (editable values, units, limits and sensor readings), `partVisuals.ts`.
- `src/app/components/`: `CircuitCanvas.tsx`, `ComponentPanel.tsx` (35 supported parts shown via `isSupportedPart`), `MainToolbar.tsx`, `MenuBar.tsx`, `StatusBar.tsx`, `AIPanel.tsx` (switched off).
- `src/app/components/arduino-ide/`: `Sidebar.tsx` (Explorer), `Editor.tsx`, `BottomPanel.tsx` (`Problems`, `Output`, `Serial Monitor`), `syntaxHighlighter.tsx`, `arduinoData.ts` (`FileNode`, `OpenTab` types).
- `src/components/`: `arduino/ArduinoToolbar.tsx`, `layout/LoadDialog.tsx`.
- `src/project/`: `wokwi.ts` and `wokwiZip.ts` (Wokwi `diagram.json` and ZIP), `shareLink.ts` (projects in a URL), `types.ts`, `projectStore.ts`, `serialize.ts`, `starter.ts`, `labels.ts`, `ids.ts`.
- `src/sim/`: `parts.ts`, `netlist.ts`, `solver.ts`, `avr.ts`, `engine.ts`, `peripherals.ts`, `devices.ts`, `__fixtures__/`.
- `src/store/`: `arduinoStore.ts`, `simulationStore.ts`.
- `src/api/`: `arduino.ts`, `circuits.ts`.

## Supported Parts (35)

```
src/
├── app/
│   ├── App.tsx                        # Main integrated component (dual-view)
│   └── components/
│       ├── AIPanel.tsx                # Gemini AI chat panel (Vision QA support)
│       ├── CircuitCanvas.tsx          # SVG schematic canvas + Wokwi elements
│       ├── ComponentPanel.tsx         # Component library sidebar
│       ├── MainToolbar.tsx            # Canvas tools & actions
│       ├── MenuBar.tsx                # Menu system (File, Edit, View, etc.)
│       ├── StatusBar.tsx              # Status line (zoom, coordinates, count)
│       └── arduino-ide/
│           ├── ActivityBar.tsx        # Left icon bar (explorer, search, etc.)
│           ├── AIChat.tsx             # AI assistant for code suggestions
│           ├── BottomPanel.tsx        # Output / Problems / Terminal / Serial
│           ├── Editor.tsx             # Editor tabs and welcome screen
│           ├── Sidebar.tsx            # File tree, search, libraries, boards
│           ├── StatusBar.tsx          # Editor status bar
│           ├── CodeEditor.tsx         # Monaco editor for one file (lazy-loaded)
│           ├── monaco.ts              # Bundled Monaco: features, Arduino language, themes, error underlines
│           ├── arduinoApi.ts          # Arduino functions, constants, members and snippets
│           ├── completions.ts         # What autocomplete suggests at the cursor
│           ├── formatCode.ts          # clang-format style and loader
│           ├── arduinoData.ts         # Arduino library/board data
│           └── data.ts               # Static data for Arduino IDE panels
├── api/
│   ├── arduino.ts                     # Arduino CLI endpoints (compile, upload, ports)
│   └── circuits.ts                    # Circuit CRUD endpoints (MongoDB)
├── constants/
│   ├── components.ts                  # 40+ electronic component definitions
│   └── config.ts                      # App constants (grid, zoom, timing, etc.)
├── hooks/
│   ├── useAutoSave.ts                 # Periodic localStorage auto-save
│   └── useDiagram.ts                  # Diagram query & manipulation helpers
├── services/
│   └── simulation.ts                  # AVR8.js simulator (CPU, UART, GPIO, timers)
├── store/
│   ├── arduinoStore.ts                # Board selection, compile, upload
│   ├── diagramStore.ts                # Nodes & edges for circuit diagram
│   ├── editorStore.ts                 # Code content & language
│   ├── projectStore.ts                # Project lifecycle & cloud sync
│   └── simulationStore.ts            # AVR simulation state
├── types/
│   ├── arduino.ts                     # ArduinoPort, ArduinoBoard, BuildStatus, OutputLine
│   ├── components.ts                  # ComponentDefinition, ComponentCategory
│   ├── diagram.ts                     # DiagramNode, DiagramEdge, DiagramState
│   └── project.ts                     # Project, CreateProjectParams
├── utils/
│   ├── serializer.ts                  # Diagram ↔ MongoDB format converter
│   ├── storage.ts                     # LocalStorage abstraction
│   └── validators.ts                  # Input validation helpers
├── App.tsx                            # Re-exports src/app/App
├── main.tsx                           # Entry point (imports @wokwi/elements)
└── index.css                          # Global styles
```
`arduino-uno`, `resistor`, `led`, `led-green`, `led-blue`, `led-yellow`, `pushbutton`, `potentiometer`, `buzzer`, `servo`, `breadboard`, `breadboard-half`, `slide-switch`, `dip-switch-8`, `rgb-led`, `7seg`, `led-bar-graph`, `analog-joystick`, `rotary-encoder`, `membrane-keypad`, `photoresistor-sensor`, `ntc-sensor`, `gas-sensor`, `flame-sensor`, `sound-sensor`, `pir`, `hcsr04`, `dht22`, `neopixel`, `neopixel-matrix`, `lcd-16x2`, `lcd-20x4`, `ssd1306`, `ds1307`, `mpu6050`.

Selecting one part opens its properties (`PartInspector.tsx`): label, rotation, and its value, LED colour or what a sensor senses. Changes apply straight away, also while simulating. Once closed, the drawer stays closed until a part is right-clicked. Capacitance is saved and exported but does not affect the simulation. Clicking the PIR while simulating triggers it.

Click a wire to select it, then pick a colour or drag a handle to bend it. Double-click a wire to add a bend and a bend to remove it. While drawing a wire, click empty space to add a bend. Wires without bends are routed automatically each time they are drawn; bends are saved with the project. Wires may overlap, and breadboards are always drawn under the other parts.

**Wokwi:** *File > Import from Wokwi* takes a `diagram.json` (the circuit only, can be undone) or a project ZIP (circuit and code). *Export Wokwi diagram.json* and *Export Project as ZIP* write one. Wokwi has no battery or capacitor, and unsupported Wokwi parts are kept as grey boxes.

**Share links:** *File > Copy Share Link* puts the whole project, compressed, after the `#` of `/sandbox#circuit=…`, so no server is needed and none sees it. The reader is asked before it replaces their project. While they sign in, it waits in the tab's session storage. Settings of parts come from other people's files, so only the names in `elementAttrs` (`partVisuals.ts`) reach the page.

Other entries listed in `ComponentPanel.tsx` are hidden from the palette until modeled in `src/sim/parts.ts`; if loaded from a file, they render as a grey *"not supported yet"* box and are excluded from simulation.

## Code Editor

**Errors:** each build stores the errors it can place in the sketch as `diagnostics` in `useArduinoStore` (parsed by `src/store/diagnostics.ts`), and `monaco.ts` underlines them. The next finished build replaces them. The underline is where the compiler reports the error, which for a missing `;` is the start of the next line; the hover says so. Errors inside libraries appear only in Output.

**Autocomplete:** the names, descriptions and snippets are in `arduinoApi.ts`, which also decides which names are coloured. After a dot, suggestions depend on the class the variable was declared with. To support another library, add its class to `MEMBERS`.

**Format Code** (*Tools* menu) uses clang-format compiled to WebAssembly. It is 2.7 MB, so it loads on first use. The style is in `formatCode.ts`.

## Learn Progress

`public/curriculum/preview/progress.mjs` holds everything about a learner's progress, with tests in `curriculum/scripts/learn-progress.test.mjs`. It is kept in `localStorage` under `simuide.learn.v1`.

**Wires:** each lesson's wires, part positions, rotations, resistor values and LED colours are saved whenever they change, and come back when the lesson is opened. The circuit and code of the *Fix fault* step are never saved over the learner's own, which return when they leave the step.

**Cloud:** for signed-in learners, the cloud copy is merged into the local one first and only then updated, every 15 seconds if something changed. Nothing finished on either device is lost, and the newer canvas of a lesson is used. Firestore can't store lists inside lists, so the canvases are one JSON string (`canvasJson`).

**Backup:** *Course map > Export progress* saves a JSON file and *Import progress* reads one. The whole file is checked before anything changes. If the format changes, raise `BACKUP_VERSION` and keep reading the older ones.

**Certificates:** `certificate.html?for=beginner` (or `intermediate`, `advanced`, `course`) is a page to print or save as PDF, once every lesson in it is complete. It is a reward rather than proof, since progress is stored in the learner's own browser.

## Keyboard Shortcuts

- **Global:** `Ctrl+S` (Save), `Ctrl+Shift+S` (Save As), `Ctrl+O` (Open), `Ctrl+N` (New Project), `Ctrl+R` (Verify/Compile), `Ctrl+U` (Upload), `Ctrl+,` (Preferences), `Ctrl+Shift+M` (Serial Monitor), `Shift+Alt+F` (Format Code, in the Code view), `Ctrl+G` (Toggle Grid), `F5` (Simulate), `F6` (Stop Simulation).
- **Canvas view:** `Tab` / `Shift+Tab` (Next / previous part), arrow keys (Move the selection one grid square, or 1 px with Snap to Grid off), `Shift` + arrow (Five times as far), `Enter` (Edit the selected part, `Escape` to go back), `Escape` (Select / cancel), `W` (Wire tool), `R` (Rotate selection 90°), `Space` (Pan tool), `Del`/`Backspace` (Delete the selected parts or wire), `0` `2` `3` `4` `5` `6` `7` `9` (Wire colour: black, red, orange, yellow, green, blue, purple, white), `Ctrl+Z` / `Ctrl+Y` (Undo/Redo), `Ctrl+C` / `Ctrl+X` / `Ctrl+V` / `Ctrl+A` (Clipboard/Select All), `Ctrl++` / `Ctrl+-` (Zoom), `Ctrl+Shift+H` (Fit to Window).

**`src/app/App.tsx`** — The main application component. Manages:

| Concern | Details |
|---------|---------|
| **View modes** | `simulation` (circuit canvas) and `code-editor` (Arduino IDE) |
| **Canvas state** | Placed components, wires, selected library component, active tool |
| **Editor state** | Open tabs, active tab, board selection, serial port |
| **UI state** | Zoom, dark mode, grid visibility, panel collapse states |
| **History** | Undo/redo stack tracking `{ components, wires }` snapshots |
| **AI chat** | Message history (placeholder — ready for Gemini API) |
| **Clipboard** | Copy/paste for multi-component selections |

---

## Components

### Layout & Navigation

| Component | File | Purpose |
|-----------|------|---------|
| **MenuBar** | `app/components/MenuBar.tsx` | Full menu system — File, Edit, View, Place, Simulate, Tools, Help. Centered tab toggle for Simulation / Code Editor view. |
| **MainToolbar** | `app/components/MainToolbar.tsx` | Canvas tools (Select, Wire, Pan, Delete), zoom controls, undo/redo, verify/upload/debug/simulate buttons. |
| **StatusBar** | `app/components/StatusBar.tsx` | Displays status message, component count, cursor coordinates, zoom percentage. |

### Circuit Design

| Component | File | Purpose |
|-----------|------|---------|
| **CircuitCanvas** | `app/components/CircuitCanvas.tsx` | SVG-based schematic canvas. Renders Wokwi web components (`<wokwi-led>`, `<wokwi-resistor>`, etc.). Supports drag-and-drop placement, pin-snap wiring (`SNAP_THRESHOLD = 20px`), zoom/pan, component property editing, and breadboard support. ~1350 lines. |
| **ComponentPanel** | `app/components/ComponentPanel.tsx` | Categorized component library (Basic, ICs, Display, Sensors, Actuators, Modules) with search and favorites. Drag a component to select it for placement. |
| **Sidebar** | `app/components/arduino-ide/Sidebar.tsx` | IDE-style file explorer with dynamic file creation support and folder tree. Replaces the legacy FilePanel. |

### AI Assistant

| Component | File | Purpose |
|-----------|------|---------|
| **AIPanel** | `app/components/AIPanel.tsx` | Collapsible Gemini AI chat panel. Supports standard chat, **Visual QA** mode (using `html2canvas`), and **Autonomous Action Execution** (placing components, wiring, and code generation via `agent.py`). |

### Arduino IDE (Code Editor View)

| Component | File | Purpose |
|-----------|------|---------|
| **Editor** | `app/components/arduino-ide/Editor.tsx` | File tabs and welcome screen around Monaco (`CodeEditor.tsx`), which is bundled and loaded on first use. |
| **BottomPanel** | `app/components/arduino-ide/BottomPanel.tsx` | Tabbed output area — Output (compilation), Problems, Terminal, Serial Monitor. |
| **ActivityBar** | `app/components/arduino-ide/ActivityBar.tsx` | Left-side icon bar for Explorer, Search, Source Control, Extensions, Boards, Libraries. |
| **Sidebar** | `app/components/arduino-ide/Sidebar.tsx` | Context-dependent panel (file tree, search results, library/board browser). |
| **AIChat** | `app/components/arduino-ide/AIChat.tsx` | AI assistant integrated into the code editor for code-related suggestions. |

---

## State Stores (Zustand)

### projectStore

Manages project lifecycle and cloud synchronization.

| State | Type | Description |
|-------|------|-------------|
| `currentProject` | `Project \| null` | Active project |
| `isSaved` | `boolean` | Whether unsaved changes exist |
| `cloudCircuitId` | `string \| null` | MongoDB document ID |
| `cloudSaving` / `cloudLoading` | `boolean` | Operation in progress |
| `cloudError` | `string \| null` | Last sync error |

| Action | Description |
|--------|-------------|
| `createProject(params)` | Initialize a new project |
| `saveToCloud(projectName)` | Persist to MongoDB via circuits API |
| `loadFromCloud(id)` | Retrieve from MongoDB by document ID |

### diagramStore

Manages circuit diagram nodes (components) and edges (wires).

| State | Type | Description |
|-------|------|-------------|
| `nodes` | `DiagramNode[]` | Placed circuit components |
| `edges` | `DiagramEdge[]` | Wire connections |
| `selectedNodeId` / `selectedEdgeId` | `string \| null` | Current selection |

| Action | Description |
|--------|-------------|
| `addNode` / `removeNode` | Add or remove a component |
| `addEdge` / `removeEdge` | Add or remove a connection |
| `updateNode(id, updates)` | Modify component properties |
| `clearDiagram()` | Reset the entire circuit |

### editorStore

Manages code editor content.

| State | Type | Description |
|-------|------|-------------|
| `code` | `string` | Current sketch source code |
| `language` | `"c" \| "cpp" \| "python"` | Active language |
| `hasChanges` | `boolean` | Dirty flag |

### arduinoStore

Manages Arduino board/port selection and compilation/upload operations.

| State | Type | Description |
|-------|------|-------------|
| `boards` | `ArduinoBoard[]` | Available boards (Uno, Nano, Mega, ESP32, etc.) |
| `selectedBoard` / `selectedPort` | `string` | Target device |
| `compileStatus` / `uploadStatus` | `"idle" \| "running" \| "success" \| "error"` | Operation state |
| `outputLog` | `OutputLine[]` | Build output lines |

| Action | Description |
|--------|-------------|
| `compile(code)` | Compile sketch via `/api/arduino/compile` |
| `upload(code)` | Upload to board via `/api/arduino/upload` |
| `refreshPorts()` | Detect connected serial ports |

### simulationStore

Manages AVR simulation powered by avr8js.

| State | Type | Description |
|-------|------|-------------|
| `isRunning` | `boolean` | Simulation active |
| `serialOutput` | `string` | UART output |
| `pinStates` | `Record<string, boolean>` | GPIO pin values |
| `simulator` | `ArduinoSimulator \| null` | Simulator instance |

| Action | Description |
|--------|-------------|
| `startSimulation(hex)` | Load Intel HEX and run at 60 FPS |
| `stopSimulation()` | Halt execution |
| `setPin(port, pin, high)` | Set GPIO input state |

---

## API Layer

### Circuits API (`src/api/circuits.ts`)

Communicates with the Node.js backend for MongoDB persistence.

| Function | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| `saveCircuit(data)` | POST | `/api/circuits` | Create or update a circuit document |
| `listCircuits()` | GET | `/api/circuits` | List all saved circuits |
| `loadCircuit(id)` | GET | `/api/circuits/{id}` | Load a circuit by ID |
| `deleteCircuit(id)` | DELETE | `/api/circuits/{id}` | Delete a circuit |

**Save payload:**
```typescript
{
  _id?: string;           // Existing document ID (for updates)
  projectName: string;
  code: string;
  language: "c" | "cpp" | "python";
  components: Array<{ nodeId, type, componentType, label, position, properties, handles }>;
  connections: Array<{ edgeId, from, to, type }>;
}
```

### Arduino API (`src/api/arduino.ts`)

Communicates with the Node.js backend for Arduino CLI operations.

| Function | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| `fetchPorts()` | GET | `/api/arduino/ports` | Detect connected serial ports |
| `compileSketch(code, fqbn)` | POST | `/api/arduino/compile` | Compile an Arduino sketch |
| `uploadSketch(code, fqbn, port)` | POST | `/api/arduino/upload` | Upload compiled sketch to board |

---

## Services

### Simulation Service (`src/services/simulation.ts`)

**Class: `ArduinoSimulator`** — AVR8.js-based Arduino simulator running in the browser.

- **`loadHex(hex)`** — Parse Intel HEX format into program memory
- **`start()`** — Begin execution loop at 60 FPS (~266K cycles/frame at 16 MHz)
- **`stop()`** — Halt execution
- **`reset()`** — CPU reset
- **`setPin(port, pin, high)`** — Set GPIO input state

**Simulated peripherals:** AVRClock (16 MHz), AVRIOPort (B, C, D), AVRUSART (Serial), AVRTimer (0, 1, 2)

**Callbacks:**
- `onSerialOutput(char)` — Fired on UART transmission
- `onPinChange(port, pin, value)` — Fired on GPIO state change

---

## Hooks

| Hook | Purpose |
|------|---------|
| `useAutoSave(enabled)` | Auto-saves project to localStorage every 30 seconds when dirty. Returns `{ manualSave(), getLastSaveTime() }`. |
| `useDiagram()` | Provides diagram query/manipulation utilities: `nodeCount`, `edgeCount`, `selectedNode`, `hasConnections(id)`, `getConnectedNodes(id)`, `duplicateNode(id)`, `clearDiagram()`, `statistics`. |

---

## Key Data Flows

### Placing a Component

```
User clicks component in ComponentPanel
  → App.handleSelectLibComponent() stores selection
  → User clicks on CircuitCanvas
  → CircuitCanvas.handlePlaceComponent() creates PlacedComponent
  → App.handlePlaceComponent() adds to state + pushes history
  → Canvas re-renders with new component
```

### Drawing Wires

```
User selects Wire tool in MainToolbar
  → CircuitCanvas detects pin proximity (SNAP_THRESHOLD = 20px)
  → User connects from pin → to pin
  → CircuitCanvas.handleAddWire() creates Wire object
  → App.handleUpdateWires() updates state + pushes history
```

### Arduino Compilation

```
User clicks Verify in toolbar/editor
  → App.handleVerify() gets code from active tab
  → arduinoStore.compile(code) → POST /api/arduino/compile
  → Node.js backend invokes Arduino CLI
  → Compiler output → OutputLine[] → BottomPanel displays results
```

### Cloud Save / Load

```
Save: projectStore.saveToCloud(name)
  → Transforms diagram data to MongoDB format
  → POST /api/circuits → MongoDB stores document → returns ID
  → cloudCircuitId saved for future updates

Load: projectStore.loadFromCloud(id)
  → GET /api/circuits/{id} → MongoDB returns document
  → Transforms back to internal state → stores + components update
```

### Simulation

```
User starts simulation
  → simulationStore.startSimulation(hex)
  → ArduinoSimulator.loadHex() parses Intel HEX
  → ArduinoSimulator.start() → requestAnimationFrame loop at 60 FPS
  → onSerialOutput / onPinChange callbacks update store
  → Serial Monitor + pin visualizations re-render
```

---

## Constants & Configuration

### App Config (`src/constants/config.ts`)

| Constant | Value | Description |
|----------|-------|-------------|
| `APP_NAME` | `"SimuIDE Web"` | Application title |
| `APP_VERSION` | `"0.1.0"` | Version string |
| `AUTO_SAVE_INTERVAL` | `30000` | Auto-save interval (ms) |
| `CANVAS_GRID_SIZE` | `20` | Grid snap size (px) |
| `CANVAS_ZOOM_MIN` / `CANVAS_ZOOM_MAX` | `0.1` / `2` | Zoom range |
| `EDITOR_FONT_SIZE` | `14` | Editor font size (px) |
| `EDITOR_THEME` | `"vs-dark"` | Editor color theme |
| `MAX_NODES` / `MAX_EDGES` | `100` / `200` | Diagram limits |
| `SIMULATION_TICK_RATE` | `1000` | Simulation tick interval (ms) |

### Component Library (`src/constants/components.ts`)

Defines **40+ electronic components** organized by category:

- **Basic:** Wire, Ground, VCC
- **Passive:** Resistor, Capacitor, Inductor
- **Active:** Diode, LED, Transistor
- **ICs:** Arduino Uno, Arduino Nano, Arduino Mega, ESP32
- **Input:** Push Button, Potentiometer, Slider Switch
- **Output:** Servo Motor, Buzzer
- **Display:** 7-Segment, LCD 16x2/20x4, OLED, LED Matrix
- **Sensors:** Ultrasonic, DHT22, PIR, IR, Temperature, Flame, Gas, Light, Sound, MPU6050
- **Actuators:** Stepper Motor, Joystick, Rotary Encoder, Keypad
- **Modules:** RTC DS1307, HX711, MicroSD

---

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | 18.3.1 | UI framework |
| `react-dom` | 18.3.1 | DOM rendering |
| `zustand` | 5.0.3 | State management |
| `@xyflow/react` | 12.4.4 | Diagram canvas (nodes/edges) |
| `@monaco-editor/react` | 4.7.0 | React wrapper for the Monaco code editor |
| `monaco-editor` | 0.58.0 | Code editor, bundled so it works offline |
| `@wasm-fmt/clang-format` | 23.1.8 | Formats sketches (WebAssembly, loaded on first use) |
| `lucide-react` | 0.577.0 | Icon library |
| `@wokwi/elements` | 1.9.2 | Arduino circuit component web elements |
| `avr8js` | 0.21.0 | AVR CPU simulator |
| `tailwindcss` | 3.4.17 | Utility-first CSS framework |
| `typescript` | 5.6.2 | Type system |
| `vite` | 6.1.0 | Build tool & dev server |

---

## Build & Development
## Scripts

```bash
npm run dev:full         # Vite (5173) + Express (3000)
npm test                 # Vitest (src/**/*.test.ts)
npm test --prefix server # Server tests (node:test)
npm run test:e2e         # Browser smoke tests (e2e/*.spec.ts, Playwright)
npm run build            # TypeScript check + Vite build
npm run lint             # ESLint
```

### Vite Configuration

- **Path alias:** `@` → `./src`
- **API proxy:** `/api/*` → `http://localhost:3001` (Node.js backend)
- **Plugin:** `@vitejs/plugin-react`

### Tailwind Configuration

- **Theme:** VS Code dark theme colors (`vs-dark`, `vs-gray`)
- **Accent palette:** Green, blue, orange, purple, red
- **Font:** Fira Code (monospace)
- **Custom:** Shadows, keyframes for animations

---

## Notes

- The old layout components (`src/components/layout/`) still exist in the codebase but are no longer in the render tree.
- Dark mode defaults to enabled and is toggleable via the View menu.

