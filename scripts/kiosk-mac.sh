#!/usr/bin/env bash
# Kiosk launcher (macOS) — 全屏 Chromium 应用模式指向展厅 URL。
#
# 用法:   ./scripts/kiosk-mac.sh [URL]
# 环境:   Google Chrome / Chromium 已安装于标准位置。
set -euo pipefail

URL="${1:-${KIOSK_URL:-http://localhost:3000}}"
PROFILE_DIR="${TMPDIR:-/tmp}/honors-kiosk-profile"

mkdir -p "$PROFILE_DIR"

CHROME_CANDIDATES=(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
)

CHROME=""
for c in "${CHROME_CANDIDATES[@]}"; do
  if [[ -x "$c" ]]; then CHROME="$c"; break; fi
done

if [[ -z "$CHROME" ]]; then
  echo "未找到 Chrome / Chromium / Brave，请先安装。" >&2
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
  --start-fullscreen
