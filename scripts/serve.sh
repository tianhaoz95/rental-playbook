#!/usr/bin/env bash
# Serves ./site locally so the STR Loophole course can be viewed in a browser.
# Usage: ./scripts/serve.sh [port]   (default port: 8000)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$SCRIPT_DIR/../site"
PORT="${1:-8000}"

if [ ! -d "$SITE_DIR" ]; then
  echo "Error: site directory not found at $SITE_DIR" >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 is required but was not found on PATH." >&2
  exit 1
fi

URL="http://localhost:$PORT"
echo "Serving $SITE_DIR at $URL"
echo "Press Ctrl+C to stop."

# Open the browser shortly after the server starts (macOS/Linux best-effort).
(
  sleep 1
  if command -v open >/dev/null 2>&1; then
    open "$URL" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 || true
  fi
) &

cd "$SITE_DIR"
exec python3 -m http.server "$PORT"
