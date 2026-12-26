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
- `src/app/canvas/`: `PartView.tsx` (Wokwi elements, breadboards, rotation, upright labels), `Breadboard.tsx`, `pins.ts` (pin cache, rotation math, rotated bounds, snap), `wireRouting.ts` (orthogonal routing), `SimOverlay.tsx` (LED glow, buzzer rings), `useSimBinding.ts` (inputs, LEDs, servos, buzzers, onboard Uno LEDs, Web Audio), `ValueEditor.tsx` (unit-aware resistance editor with dark mode), `partVisuals.ts`.
- `src/app/components/`: `CircuitCanvas.tsx`, `ComponentPanel.tsx` (12 supported parts shown via `isSupportedPart`), `MainToolbar.tsx`, `MenuBar.tsx`, `StatusBar.tsx`, `AIPanel.tsx` (switched off).
- `src/app/components/arduino-ide/`: `Sidebar.tsx` (Explorer), `Editor.tsx`, `BottomPanel.tsx` (`Problems`, `Output`, `Serial Monitor`), `syntaxHighlighter.tsx`, `arduinoData.ts` (`FileNode`, `OpenTab` types).
- `src/components/`: `arduino/ArduinoToolbar.tsx`, `layout/LoadDialog.tsx`.
- `src/project/`: `types.ts`, `projectStore.ts`, `serialize.ts`, `starter.ts`, `labels.ts`, `ids.ts`.
- `src/sim/`: `parts.ts`, `netlist.ts`, `solver.ts`, `avr.ts`, `engine.ts`, `__fixtures__/`.
- `src/store/`: `arduinoStore.ts`, `simulationStore.ts`.
- `src/api/`: `arduino.ts`, `circuits.ts`.

## Supported Parts (12)

`arduino-uno`, `resistor`, `led`, `led-green`, `led-blue`, `led-yellow`, `pushbutton`, `potentiometer`, `buzzer`, `servo`, `breadboard`, `breadboard-half`.

Other entries listed in `ComponentPanel.tsx` are hidden from the palette until modeled in `src/sim/parts.ts`; if loaded from a file, they render as a grey *"not supported yet"* box and are excluded from simulation.

## Keyboard Shortcuts

- **Global:** `Ctrl+S` (Save), `Ctrl+Shift+S` (Save As), `Ctrl+O` (Open), `Ctrl+N` (New Project), `Ctrl+R` (Verify/Compile), `Ctrl+U` (Upload), `Ctrl+,` (Preferences), `Ctrl+Shift+M` (Serial Monitor), `Ctrl+G` (Toggle Grid), `F5` (Simulate), `F6` (Stop Simulation).
- **Canvas view:** `Escape` (Select / cancel), `W` (Wire tool), `R` (Rotate selection 90°), `Space` (Pan tool), `Del`/`Backspace` (Delete), `Ctrl+Z` / `Ctrl+Y` (Undo/Redo), `Ctrl+C` / `Ctrl+X` / `Ctrl+V` / `Ctrl+A` (Clipboard/Select All), `Ctrl++` / `Ctrl+-` (Zoom), `Ctrl+Shift+H` (Fit to Window).

## Scripts

```bash
npm run dev:full         # Vite (5173) + Express (3000)
npm test                 # Vitest (src/**/*.test.ts)
npm test --prefix server # Server tests (node:test)
npm run build            # TypeScript check + Vite build
npm run lint             # ESLint
```
