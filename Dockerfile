# Multi-stage build for optimized production image

# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json package-lock.json* ./

# Install dependencies (prefer lockfile for reproducibility)
RUN if [ -f package-lock.json ]; then npm ci || npm install; else npm install; fi

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production stage
FROM node:20-slim

WORKDIR /app

# Install arduino-cli with the AVR core
# Download the arduino-cli binary directly from a versioned tarball rather than
# piping an external install script, so the output path is deterministic and
# verifiable. --log-level warn prevents interactive prompts that would hang CI.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
      curl \
      ca-certificates \
      xz-utils \
      python3 \
      python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && python3 -m venv /opt/tts-venv \
    && /opt/tts-venv/bin/pip install --no-cache-dir edge-tts \
    && /opt/tts-venv/bin/python -m edge_tts --version \
    && curl -fsSL "https://downloads.arduino.cc/arduino-cli/arduino-cli_latest_Linux_64bit.tar.gz" \
       | tar -xz -C /usr/local/bin arduino-cli \
    && arduino-cli version \
    && arduino-cli core update-index --log-level warn \
    && arduino-cli core install arduino:avr --log-level warn \
    && arduino-cli lib install Servo LiquidCrystal "LiquidCrystal I2C" Keypad RTClib "Adafruit GFX Library" "Adafruit NeoPixel" "Adafruit SSD1306" "Adafruit MPU6050" "DHT sensor library" --log-level warn

# Copy built application and server code
COPY --from=builder /app/dist ./dist
COPY server/ ./server/
COPY agent/ ./agent/
COPY package.json package-lock.json* ./

# Install root production dependencies (vite build tooling not included via --omit=dev)
RUN if [ -f package-lock.json ]; then npm ci --omit=dev || npm install --omit=dev; else npm install --omit=dev; fi

# Install server-specific production dependencies (express, cors, mongoose, etc.)
# The server/ directory has its own package.json and must be installed separately.
RUN cd server && if [ -f package-lock.json ]; then npm ci --omit=dev || npm install --omit=dev; else npm install --omit=dev; fi

# Expose port (Matches server/index.js default)
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV PYTHON=/opt/tts-venv/bin/python

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start integrated Express server
CMD ["node", "server/index.js"]
