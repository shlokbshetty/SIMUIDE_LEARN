# Docker Setup & Deployment Guide

SimuIDE Web runs as a unified container serving both the built React frontend and the Express + `arduino-cli` backend on port `3000`.

## Production Docker Image

`Dockerfile` uses a multi-stage build:
1. **Builder (`node:20-alpine`):** Installs frontend dependencies and runs `npm run build`.
2. **Runtime (`node:20-slim`):** Installs `curl`, `ca-certificates`, `xz-utils`, downloads `arduino-cli`, installs `arduino:avr` and the libraries for the simulated parts, copies `dist/` and `server/`, installs production dependencies, and starts `node server/index.js`.

### Build and Run Locally

```bash
docker build -t simuide-web:latest .
docker run -p 3000:3000 simuide-web:latest
```

To enable optional MongoDB cloud save (off by default because there are no user accounts yet):

```bash
docker run -p 3000:3000 \
  -e ENABLE_CLOUD_SAVE=true \
  -e MONGODB_URI=your_mongodb_uri \
  simuide-web:latest
```

## Docker Compose

### Production

```bash
docker compose up --build
```

Serves the app on `http://localhost:3000` with a `curl`-based healthcheck against `http://localhost:3000/api/health`. In production mode (`NODE_ENV=production`), `/api/arduino/upload` and `/api/arduino/ports` are disabled.

`docker-compose.yml` forwards optional environment variables from your host shell or `.env` file with safe defaults:
- `GEMINI_API_KEY` (default empty — AI Tutor runs in local check mode until set)
- `GEMINI_MODEL` (default `gemini-2.5-flash`)
- `ENABLE_CLOUD_SAVE` (default `false`)
- `MONGODB_URI` (default empty — only used when `ENABLE_CLOUD_SAVE=true`)

### Development (Hot Reload + API)

```bash
docker compose -f docker-compose.dev.yml up --build
```

Uses `Dockerfile.dev` (`node:20-slim` with `arduino-cli` and both root and `server/` dependencies installed) and runs `npm run dev:full`:
- Vite frontend: `http://localhost:5173` (bound to `0.0.0.0` via `VITE_HOST`)
- Express API: `http://localhost:3000` (proxied from Vite `/api`)

## Google Cloud Run

`cloudbuild.yaml` deploys the production image as a **private** Cloud Run service (`--no-allow-unauthenticated`).
