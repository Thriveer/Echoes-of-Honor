#!/usr/bin/env bash
# Kiosk launcher (Linux) — 触摸屏一体机常用。需 Chromium/Chrome 可用。
set -euo pipefail

URL="${1:-${KIOSK_URL:-http://localhost:3000}}"
PROFILE_DIR="/tmp/honors-kiosk-profile"
mkdir -p "$PROFILE_DIR"

CHROME="$(command -v chromium || command -v chromium-browser || command -v google-chrome || true)"
if [[ -z "$CHROME" ]]; then
  echo "未找到 chromium / google-chrome。" >&2
  exit 1
fi

exec "$CHROME" \
  --kiosk \
  --app="$URL" \
  --user-data-dir="$PROFILE_DIR" \
  --no-first-run \
  --no-default-browser-check \
  --disable-features=TranslateUI \
  --disable-pinch \
  --overscroll-history-navigation=0 \
  --autoplay-policy=no-user-gesture-required \
  --noerrdialogs \
  --disable-session-crashed-bubble \
  --start-fullscreen
