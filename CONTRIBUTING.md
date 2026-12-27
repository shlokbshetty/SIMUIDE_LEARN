<a id="top"></a>

# Contributing to SimuIDE

Thanks for helping improve SimuIDE! This guide covers local setup, checks, and the project conventions for adding parts, lessons, and Pico tutor tools.

[← Back to README](README.md)

---

## 1. Development Setup

1. Fork and clone the repository.
2. Make sure you have **Node.js 20.19+** and **npm 10+**.
3. Run the automated setup script (or install manually as described in [README.md](README.md#quick-start)):
   ```bash
   ./run.sh --setup-only
   ```
4. Copy `.env.example` to `.env` if you want to test Pico with an LLM key or Firebase Auth. **Never commit `.env`, API keys, or service-account JSON files.**
5. Start the dev servers:
   ```bash
   npm run dev:full
   ```

---

## 2. Running Checks Before a Pull Request

Every PR runs the checks defined in `.github/workflows/ci.yml`. Run them locally first:

```bash
npx tsc -b --noEmit
npm run lint
npm test
npm test --prefix server
node --test --test-concurrency=1 curriculum/scripts/*.test.mjs scripts/*.test.mjs
node --test agent/*/*.test.mjs
npm run validate:lessons
npm run build
```

For browser smoke and accessibility tests:

```bash
npx playwright install --only-shell chromium   # first time only
npm run test:e2e
```

---

## 3. Common Contribution Workflows

### Adding a Simulated Component

1. Add the electrical model and pin definitions (matching `@wokwi/elements` `pinInfo`) to `src/sim/parts.ts` and register it in `DEFS`.
2. Add peripheral behavior in `src/sim/peripherals.ts` / `src/sim/devices.ts` if the part reacts dynamically during a frame.
3. Add canvas rendering and editable attributes in `src/features/canvas/ComponentPanel.tsx`, `partIo.ts`, `partVisuals.ts`, and `partProperties.ts`.
4. Add Vitest coverage under `src/sim/`.

### Adding or Editing a Curriculum Lesson

1. Edit or add a lesson JSON file under `curriculum/lessons/` and register it in `curriculum/lessons/index.json`.
2. Validate against `curriculum/schema/lesson.schema.json` and pin registries:
   ```bash
   npm run validate:lessons
   ```
3. Rebuild the preview bundle served by SimuIDE Learn:
   ```bash
   npm run build:lessons
   ```
4. Run the Learn test suite (`npm run test:learn`).

### Adding a Pico Tutor Tool

- **Legacy inspection tool:** Add its definition to `TOOLS` in `agent/core/protocol.mjs` and its handler + label to `HANDLERS` and `describeTool` in `agent/toolkit/index.ts`.
- **Native Sandbox agent tool:** Add its JSON schema to `SANDBOX_TOOLS` in `agent/core/protocol.mjs` (and to `MUTATING_TOOLS` / `DESTRUCTIVE_TOOLS` if applicable), then implement it in `agent/toolkit/sandboxTools.ts`.
- Add or update tests in `agent/toolkit/` and `agent/evals/cases.ts`. Run `npm run eval:tutor -- --replay` to verify without spending API quota.

---

## 4. Pull Request Guidelines

- Keep PRs focused and small — avoid mixing unrelated refactors with feature work.
- Match existing TypeScript, ESM (`.mjs`), and CommonJS (`server/*.js`) conventions in each directory.
- Do not add or commit secrets, `.env` files, personal paths, or generated build outputs.
- Update the relevant documentation (`README.md`, `agent/README.md`, or `docs/*.md`) when behavior, API routes, environment variables, or architecture change.

<p align="right"><a href="#top">⬆️ Back to top</a></p>
