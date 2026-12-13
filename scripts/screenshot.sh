#!/usr/bin/env sh
# Capture a 1440x900 screenshot of the local dev server into shots/<name>.png.
# Usage: scripts/screenshot.sh <name> [port] [wait-ms]
# Example: npm run dev & scripts/screenshot.sh desktop 3000
set -eu

name="${1:?name required}"
port="${2:-3000}"
wait_ms="${3:-4000}"

case "$name" in
  *[!A-Za-z0-9_-]*) echo "name must be letters, digits, - or _" >&2; exit 1 ;;
esac
for n in "$port" "$wait_ms"; do
  case "$n" in
    ''|*[!0-9]*) echo "port and wait-ms must be numbers" >&2; exit 1 ;;
  esac
done
if [ "$wait_ms" -gt 30000 ]; then echo "wait-ms must be at most 30000" >&2; exit 1; fi

out_dir="$(cd "$(dirname "$0")/.." && pwd)/shots"
mkdir -p "$out_dir"
agent-browser set viewport 1440 900
agent-browser open "http://localhost:$port"
agent-browser wait "$wait_ms"
agent-browser screenshot "$out_dir/$name.png"
