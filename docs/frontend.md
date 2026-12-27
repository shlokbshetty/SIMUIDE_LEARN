<a id="top"></a>

# SimuIDE — Frontend Guide

SimuIDE's browser application consists of two workspaces served from one Vite + Express project:

- **SimuIDE Learn (`/`)** — Static HTML/JS curriculum app (`public/learn.html`, `public/curriculum/preview/`) with 30 guided electronics labs (M0–M9), Pico coach, progress backups, and printable certificates.
- **SimuIDE Sandbox (`/sandbox`)** — React 18 + TypeScript workbench (`src/`) with two views: **Circuit** (SVG canvas + `@wokwi/elements`) and **Code** (bundled Monaco Editor).

[← Back to README](../README.md) · [Architecture](architecture.md) · [Persistence & Auth](persistence-and-auth.md) · [Pico AI Tutor](../agent/README.md)

---

## Application Layers

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Root Shell** | `src/App.tsx`, `src/main.tsx` | Workspace switcher (`Circuit` / `Code`), theme wave toggle, auth gate, menus, help/share dialogs, autosave restore, and Pico drawer. |
| **Canvas Features** | `src/features/canvas/` | `CircuitCanvas`, `ComponentPanel` (46 parts), `PartView`, `Breadboard`, `PartInspector`, `Multimeter`, `WireLayer`, `WireBar`, `wireRouting`, `arrange` (align/distribute), `keyboard` a11y, `SimOverlay`, and `useSimBinding`. |
| **Editor & Instruments** | `src/features/editor/` | `Editor`, lazy-loaded `CodeEditor` (bundled Monaco), `arduinoApi` & `completions`, `formatCode` (`clang-format` WASM), `Sidebar`, `ArduinoToolbar`, and `BottomPanel` (`Problems`, `Output`, `Serial Monitor`, `Serial Plotter`, `Logic Analyzer`). |
| **Workspace Chrome** | `src/features/workspace/` | `MenuBar`, `MainToolbar`, `StatusBar`, `powerBudget`, `AuthModal`, `LoadDialog`, `HelpDialogs`, and `ShareDialogs`. |
| **Hooks & Actions** | `src/hooks/` | `useBuildActions` (verify/upload/simulate), `useMenuActions` (menu commands & shortcuts), `useProjectFiles` (save/open, ZIP/SVG/BOM/SPICE/Wokwi, share links, cloud save). |
| **Project Model** | `src/project/` | `projectStore.ts`, `types.ts`, `serialize.ts`, `wokwi.ts`, `wokwiZip.ts`, `shareLink.ts`, `netlistExport.ts`, `wires.ts`, `starter.ts`, `examples.ts`, `fileNames.ts`. |
| **Zustand Stores** | `src/store/` | `arduinoStore.ts` (compile/upload/ports), `simulationStore.ts` (live `SimEngine` runner), `buildLog.ts`, `diagnostics.ts`, `serialLog.ts`. |
| **API & Helpers** | `src/api/`, `src/lib/` | REST clients (`arduino.ts`, `auth.ts`, `circuits.ts`), Firebase helper (`firebase.ts`), guest session (`guestSession.ts`), password rules (`passwordRules.ts`), Vite chunk splitting (`viteChunks.ts`). |
| **AI Tutor UI** | `agent/sandbox/` | `AIPanel.tsx`, `sandboxAgent.ts`, `useTutor.ts`, `fixBuild.ts`, voice controls (`sandboxVoice.ts`, `MicLevel.tsx`, `VoiceSettingsBar.tsx`). |

---

## State Stores (Zustand)

| Store | File | Holds |
| :--- | :--- | :--- |
| **`useProjectStore`** | `src/project/projectStore.ts` | Project name, parts, wires (with colors & bend points), sketch files, `mainFileId`, selection (`selectedIds` / `selectedWireId`), clipboard, cloud link, undo/redo history (up to 100 steps), and atomic batch transactions (`beginBatch` / `commitBatch` / `abortBatch`). |
| **`useArduinoStore`** | `src/store/arduinoStore.ts` | Board FQBN, serial ports, compile/upload status, `outputLog`, parsed compiler `diagnostics`, and console panel visibility. |
| **`useSimulationStore`** | `src/store/simulationStore.ts` | Running state, `SimEngine` instance, current `SimView` (LEDs, servos, buzzers, LCD/OLED, NeoPixels, Uno onboard LEDs, power reading, live faults), and circuit problems. |

---

## Circuit Canvas & Interactions

- **46 supported parts** are shown in `ComponentPanel.tsx` (filtered via `isSupportedPart` from `src/sim/parts.ts`). Unsupported parts loaded from external files render as grey placeholder boxes and are skipped by the solver.
- **Part Inspector (`PartInspector.tsx`):** Selecting a single part opens editable properties (label, rotation, resistance/capacitance values, LED color, sensor values). Updates apply immediately, even during simulation.
- **Wires (`WireLayer.tsx`, `wireRouting.ts`, `useBendDrag.ts`):** Click a wire to pick a color or drag bend handles. Double-click a wire to add a bend, or double-click a bend to remove it. Wires without manual bends route orthogonally around parts and beside each other, so that they can be told apart; in a crowded circuit some may still share a line.
- **Replacing the circuit:** Opening another project, a template or a Wokwi circuit stops the simulation. Whatever swaps the circuit as a whole must raise `replaced` in `useProjectStore` (`loadProject` and `replaceCircuit` do); edits use the other actions and apply while it runs.
- **Multi-select & Arrange (`arrange.ts`, `SelectionBar.tsx`):** Drag a marquee box to select multiple parts, then align or distribute them cleanly.
- **Virtual Multimeter (`multimeter.ts`):** Place Red and Black (COM) probes on any two pins to measure voltage difference, floating state, and real circuit continuity. Like a real meter it averages PWM and tones (`meterVoltage` in `engine.ts`); Pico's tools read the voltage of the moment with `probeNetVoltage`.
- **Problems:** The list keeps what a check or a run found. Every edit checks the circuit again, so what was fixed disappears.
- **Without a mouse:** *Skip to circuit* is the first Tab stop. Enter on a part in the list places it in a free spot in view (`freeSpot` in `keyboard.ts`) and focuses it. Wires can only be drawn with a mouse.
- **Power Budget (`powerBudget.ts`):** Live status bar readout of board current (`mA / 500 mA`) and battery current, warning at 80% (`400 mA`) and alerting on shorts or pin overloads (`> 40 mA`).

---

## Code Editor & Instruments

- **Bundled Monaco (`monaco.ts`, `CodeEditor.tsx`):** Loaded lazily on first switch to the **Code** view; works completely offline.
- **Diagnostics (`src/store/diagnostics.ts`):** Compiler errors tied to sketch lines appear as inline underlines and hover tooltips; library errors remain in **Output**.
- **Autocomplete (`arduinoApi.ts`, `completions.ts`):** Suggests Arduino functions, constants, snippets, and dot-members based on declared variable types.
- **Format Code (`formatCode.ts`):** Uses `@wasm-fmt/clang-format` (~2.7 MB WebAssembly module, loaded on first use).
- **Logic Analyzer (`logicAnalyzer.ts`):** Captures digital transitions on channels `13, 12, 11, 9, 2` by default across selectable timebases (`1 ms` to `5 s`) with frequency and duty-cycle readouts.
- **Serial Plotter (`serialPlotter.ts`):** Parses single numbers, comma/tab/space-delimited series, and `label:value` / `label=value` pairs into live multi-series charts (up to 120 points).

---

## Interoperability & Sharing

- **Wokwi (`wokwi.ts`, `wokwiZip.ts`):** *File → Import from Wokwi* accepts `diagram.json` or project ZIPs. Export writes compatible `diagram.json` or complete ZIP archives. External attribute names are allowlisted through `elementAttrs` (`partVisuals.ts`) before reaching the DOM.
- **Offline Share Links (`shareLink.ts`):** *File → Copy Share Link* compresses the full project into the `#circuit=...` URL fragment so no server receives it. Readers confirm before replacing their current workspace.
- **Other Exports (`netlistExport.ts`, `useProjectFiles.ts`):** `.simuide.json`, SVG schematic, Bill of Materials (BOM), and SPICE netlist export.
- **SVG (`exportSvg.ts`):** Parts are web components, so their drawings are copied into the file with their current styles. Anything on the canvas that is only for editing needs `data-editing`, which keeps it out of the file.

---

## SimuIDE Learn Progress & Certificates

`public/curriculum/preview/progress.mjs` manages learner progress in `localStorage` under `simuide.learn.v1`:

- **Per-lesson canvases:** Wires, part positions, rotations, resistor values, and LED colors save automatically; *Fix fault* circuits never overwrite learner work.
- **One learner at a time:** Each account on a device, and its guests, has its own progress. `simuide.learn.owner` says whose is in place. When someone else signs in or out, `switchOwner` sets it aside under `simuide.learn.v1:<uid or guest>` and brings theirs back; `firebase-learn.mjs` does this for every page and sends `simuide-learn-switched`, after which a page has to read the progress again.
- **Cloud merge:** Signed-in Firebase users merge remote progress with local state before pushing updates every 15 seconds. Canvases are serialized as `canvasJson` for Firestore compatibility.
- **Backup:** *Course map → Export progress / Import progress* saves and validates versioned JSON backups. A damaged file is rejected as a whole; work that no longer fits because a lesson has changed is left out and mentioned.
- **Certificates:** `certificate.html?for=beginner|intermediate|advanced|course` renders a printable/PDF completion certificate once all required lessons are finished.

---

## Keyboard Shortcuts

| Scope | Shortcut | Action |
| :--- | :--- | :--- |
| Global | `Ctrl+S` / `Ctrl+Shift+S` | Save / Save As `.simuide.json` |
| Global | `Ctrl+O` / `Ctrl+N` | Open / New project |
| Global | `Ctrl+R` / `Ctrl+U` | Verify (compile) / Upload (dev only) |
| Global | `F5` / `F6` | Simulate / Stop simulation |
| Global | `Ctrl+Shift+M` / `Ctrl+G` / `Ctrl+,` | Serial Monitor / Toggle grid / Settings |
| Code | `Shift+Alt+F` | Format code (`clang-format` WASM) |
| Canvas | `Tab` / `Shift+Tab` | Focus next / previous part |
| Canvas | `Arrows` / `Shift+Arrows` | Move selection by 1× or 5× grid step |
| Canvas | `Enter` / `Escape` | Edit selected part / Cancel or select tool |
| Canvas | `W` / `R` / `Space` / `Del` | Wire / Rotate 90° / Pan / Delete selection |
| Canvas | `0` `2` `3` `4` `5` `6` `7` `9` | Wire color (black, red, orange, yellow, green, blue, purple, white) |
| Canvas | `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| Canvas | `Ctrl+C` / `Ctrl+X` / `Ctrl+V` / `Ctrl+A` | Copy / Cut / Paste / Select all |
| Canvas | `Ctrl++` / `Ctrl+-` / `Ctrl+Shift+H` | Zoom in / Zoom out / Fit to window |

---

## Key Frontend Dependencies (`package.json`)

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^18.3.1` | UI framework |
| `zustand` | `^5.0.3` | State management |
| `monaco-editor` / `@monaco-editor/react` | `^0.58.0` / `^4.7.0` | Bundled offline code editor |
| `@wasm-fmt/clang-format` | `^23.1.8` | Lazy-loaded C++/Arduino formatter |
| `@wokwi/elements` | `^1.9.2` | Hardware web components |
| `avr8js` | `^0.21.0` | ATmega328P CPU simulator |
| `firebase` | `^13.5.1` | Optional Auth & Firestore sync |
| `jszip` | `^3.10.1` | Wokwi / project ZIP import & export |
| `lucide-react` | `^0.577.0` | UI icon library |
| `tailwindcss` / `vite` / `typescript` | `^3.4.17` / `^6.1.0` / `~5.6.2` | Styling, bundling & type safety |

<p align="right"><a href="#top">⬆️ Back to top</a></p>
