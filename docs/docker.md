<a id="top"></a>

# Docker & Deployment Guide

SimuIDE runs as a single container serving both the compiled Vite frontend (`/` Learn and `/sandbox` Sandbox) and the Express + `arduino-cli` backend on port `3000`.

[← Back to README](../README.md) · [Architecture](architecture.md) · [Persistence & Auth](persistence-and-auth.md)

---

## Production Docker Image (`Dockerfile`)

Uses a two-stage build:

1. **Builder (`node:20-alpine`)** — Installs root dependencies and runs `npm run build` to produce `dist/`.
2. **Runtime (`node:20-slim`)** — Installs `curl`, `ca-certificates`, and `xz-utils`; downloads `arduino-cli`; installs `arduino:avr` plus the 10 tested libraries (`Servo`, `LiquidCrystal`, `LiquidCrystal I2C`, `Keypad`, `RTClib`, `Adafruit GFX Library`, `Adafruit NeoPixel`, `Adafruit SSD1306`, `Adafruit MPU6050`, `DHT sensor library`); copies `dist/`, `server/`, and `agent/`; installs production dependencies for both root and `server/`; runs `node server/index.js`.

### Build and Run Locally

```bash
docker build -t simuide-web:latest .
docker run -p 3000:3000 simuide-web:latest
```

Pass optional environment variables at runtime (never bake secrets into the image):

```bash
docker run -p 3000:3000 \
  -e GEMINI_API_KEY=your_gemini_key \
  -e ENABLE_CLOUD_SAVE=true \
  -e MONGODB_URI=your_mongodb_uri \
  simuide-web:latest
```

> **Security note:** `.dockerignore` excludes `.env`, `.env.*` (except `.env.example`), `server/.env`, and `server/.env.*` so local credentials never enter the Docker build context.

---

## Docker Compose

### Production (`docker-compose.yml`)

```bash
docker compose up --build
```

Serves on `http://localhost:3000` with `NODE_ENV=production` and a `curl` healthcheck against `http://localhost:3000/api/health`. In production mode, `/api/arduino/ports` and `/api/arduino/upload` are automatically disabled.

Environment variables forwarded by `docker-compose.yml`:

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | empty | Enables Pico AI Tutor via Gemini (leave empty for offline mode). |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Default Gemini model ID. |
| `ENABLE_CLOUD_SAVE` | `false` | Enables owner-scoped `/api/circuits` routes. |
| `MONGODB_URI` | empty | Optional MongoDB connection string (in-memory fallback if unset). |

*(To also use OpenAI or Firebase inside Compose, pass `OPENAI_API_KEY` / `VITE_FIREBASE_*` via your container environment or override file.)*

### Development (`docker-compose.dev.yml`)

```bash
docker compose -f docker-compose.dev.yml up --build
```

Uses `Dockerfile.dev` (`node:20-slim` with `arduino-cli` and dev dependencies installed) and runs `npm run dev:full`:

- **Vite frontend:** `http://localhost:5173` (bound to `0.0.0.0` via `VITE_HOST`)
- **Express API:** `http://localhost:3000` (proxied from Vite `/api`)

---

## Google Cloud Run (`cloudbuild.yaml`)

`cloudbuild.yaml` builds the production image, pushes it to Artifact Registry (`asia-south1-docker.pkg.dev/$PROJECT_ID/simuide/web`), and deploys to Cloud Run as a **private** service (`--no-allow-unauthenticated`) with `NODE_ENV=production`.

| Substitution | Default |
| :--- | :--- |
| `_REGION` | `asia-south1` |
| `_SERVICE_NAME` | `simuide` |
| `_REPO_NAME` | `simuide` |
| `_IMAGE_NAME` | `web` |

Set secrets (`GEMINI_API_KEY` or `OPENAI_API_KEY`, `JWT_SECRET`, `MONGODB_URI`, etc.) in Cloud Run via Secret Manager or runtime environment configuration rather than committing them to `cloudbuild.yaml`.

<p align="right"><a href="#top">⬆️ Back to top</a></p>
