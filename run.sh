#!/usr/bin/env bash
# Sets up anything that is missing, then starts SimuIDE (frontend + server).
# Works on Linux, macOS and Windows (Git Bash). Safe to run every time.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

APP_URL="http://localhost:5173"
OPEN_BROWSER=true
SETUP_ONLY=false

usage() {
  cat <<'HELP'
Usage: ./run.sh [options]
  --no-open     Don't open the browser
  --setup-only  Install what is missing, then stop
  -h, --help    Show this help
HELP
}

for arg in "$@"; do
  case "$arg" in
    --no-open) OPEN_BROWSER=false ;;
    --setup-only) SETUP_ONLY=true ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done

info() { printf '==> %s\n' "$*"; }
warn() { printf 'Warning: %s\n' "$*" >&2; }
die() { printf 'Error: %s\n' "$*" >&2; exit 1; }

# --- Node.js ---------------------------------------------------------------
command -v node >/dev/null && command -v npm >/dev/null \
  || die "Node.js 20.19 or newer is required: https://nodejs.org"
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 20 || (a === 20 && b >= 19) ? 0 : 1)' \
  || die "Node.js 20.19 or newer is required (found $(node -v)): https://nodejs.org"

# --- Ports (checked first, so a second copy fails before any setup) ---------
port_in_use() {
  node -e '
    const net = require("net");
    const tryHost = (host) => new Promise((done) => {
      const s = net.connect({ host, port: Number(process.argv[1]) });
      s.setTimeout(1000);
      s.on("connect", () => { s.destroy(); done(true); });
      s.on("timeout", () => { s.destroy(); done(false); });
      s.on("error", () => done(false));
    });
    Promise.all(["127.0.0.1", "::1"].map(tryHost)).then((r) => process.exit(r.includes(true) ? 0 : 1));
  ' "$1"
}

if ! $SETUP_ONLY; then
  for port in 3000 5173; do
    if port_in_use "$port"; then
      die "Port $port is already in use. SimuIDE may already be running at $APP_URL; otherwise close the program using that port."
    fi
  done
fi

# --- npm packages (only when missing or the lockfile has changed) -----------
install_packages() {
  local dir="$1" stamp="$1/node_modules/.package-lock.json"
  if [[ ! -f "$stamp" || "$dir/package-lock.json" -nt "$stamp" || "$dir/package.json" -nt "$stamp" ]]; then
    info "Installing npm packages in $dir"
    npm install --prefix "$dir" --no-audit --no-fund
    touch "$stamp"
  fi
}
install_packages .
install_packages server

# --- arduino-cli -------------------------------------------------------------
# Ask the server which binary it would use, so .env and its search paths apply.
find_cli() {
  node -e '
    require("./server/node_modules/dotenv").config({ path: [".env", "server/.env"], quiet: true });
    console.log(require("./server/services/arduinoCli").resolveArduinoCliBinary());
  '
}

download_cli() {
  local os arch ext=tar.gz bin=arduino-cli tmp
  case "$(uname -s)" in
    Linux*) os=Linux ;;
    Darwin*) os=macOS ;;
    MINGW*|MSYS*|CYGWIN*) os=Windows; ext=zip; bin=arduino-cli.exe ;;
    *) warn "No automatic arduino-cli download for $(uname -s)."; return 1 ;;
  esac
  case "$(uname -m)" in
    x86_64|amd64) arch=64bit ;;
    arm64|aarch64) arch=ARM64 ;;
    *) warn "No automatic arduino-cli download for $(uname -m)."; return 1 ;;
  esac
  [[ $os == Windows ]] && arch=64bit

  info "Downloading arduino-cli into .tools/"
  mkdir -p .tools
  tmp=".tools/download.$ext"
  curl -fSL --retry 2 -o "$tmp" \
    "https://downloads.arduino.cc/arduino-cli/arduino-cli_latest_${os}_${arch}.${ext}" || return 1
  if [[ $ext == zip ]]; then
    unzip -oq "$tmp" "$bin" -d .tools || return 1
  else
    tar -xzf "$tmp" -C .tools "$bin" || return 1
  fi
  rm -f "$tmp"
}

setup_arduino() {
  local cli installed libraries lib
  cli="$(find_cli)" || return 1
  if ! "$cli" version >/dev/null 2>&1; then
    cli="$PWD/.tools/arduino-cli"
    case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) cli="$(cygpath -m "$cli.exe")" ;; esac
    if ! "$cli" version >/dev/null 2>&1; then
      download_cli || return 1
      "$cli" version >/dev/null || return 1
    fi
    export ARDUINO_CLI_PATH="$cli" # the server reads this
  fi

  if ! "$cli" core list | grep -q '^arduino:avr'; then
    info "Installing the Arduino AVR core (large download, first run only)"
    "$cli" core update-index || return 1
    "$cli" core install arduino:avr || return 1
  fi

  # The list lives in scripts/setup-arduino.mjs, so there is only one to keep up to date.
  libraries="$(node --input-type=module -e '
    import { REQUIRED_LIBRARIES } from "./scripts/setup-arduino.mjs";
    console.log(REQUIRED_LIBRARIES.join("\n"));
  ')" || return 1
  installed="$("$cli" lib list --format json)" || return 1
  while IFS= read -r lib; do
    if ! grep -qF "\"name\": \"$lib\"" <<<"$installed"; then
      info "Installing Arduino library: $lib"
      "$cli" lib install "$lib" </dev/null || warn "Could not install $lib. Sketches that include it won't build."
    fi
  done <<<"$libraries"
}
setup_arduino || warn "Arduino setup did not finish. The editor will open, but building sketches may fail (see README.md)."

if $SETUP_ONLY; then
  info "Setup complete"
  exit 0
fi

# --- Start ---------------------------------------------------------------------
open_when_ready() {
  # The health check goes through Vite's proxy, so it passes once both halves are up.
  node -e '
    const end = Date.now() + 60000;
    (async function poll() {
      try { if ((await fetch(process.argv[1] + "/api/health")).ok) process.exit(0); } catch {}
      if (Date.now() > end) process.exit(1);
      setTimeout(poll, 500);
    })();
  ' "$APP_URL" || return 0
  case "$(uname -s)" in
    MINGW*|MSYS*|CYGWIN*) explorer.exe "$APP_URL" || true ;;
    Darwin*) open "$APP_URL" ;;
    *) if command -v xdg-open >/dev/null; then xdg-open "$APP_URL" >/dev/null 2>&1 || true; fi ;;
  esac
}
if $OPEN_BROWSER; then open_when_ready & fi

info "Starting SimuIDE (Ctrl+C to stop)"
info "Learn: $APP_URL   Circuit editor: $APP_URL/sandbox"
exec npm run dev:full
