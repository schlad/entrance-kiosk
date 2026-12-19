#!/bin/sh
# Build the kiosk app and put it on the Pi's screen.
#   ./deploy.sh         build, copy the page, reload the screen
#   ./deploy.sh --all   also copy kiosk.sh and the labwc autostart file
set -eu

PI="${PI:-seb@192.168.1.132}"
ROOT="$(cd "$(dirname "$0")" && pwd)"

(cd "$ROOT/app" && npm run build)

# The build is one self-contained file; the Pi opens it as ~/kiosk/index.html.
scp "$ROOT/app/dist/index.html" "$PI:kiosk/index.html"

if [ "${1:-}" = "--all" ]; then
    scp "$ROOT/kiosk/kiosk.sh" "$PI:kiosk/kiosk.sh"
    scp "$ROOT/kiosk/autostart" "$PI:.config/labwc/autostart"
fi

# kiosk.sh restarts Chromium within a few seconds, which loads the new page.
ssh "$PI" 'pkill -x chromium || true'
echo "Deployed to $PI"
