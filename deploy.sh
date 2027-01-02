#!/bin/sh
# Build the kiosk app and put it on the Pi's screen.
#   ./deploy.sh         build, copy the page, reload the screen
#   ./deploy.sh --all   also copy kiosk.sh and the labwc autostart file
# The Pi's SSH address is PI in app/.env.local, or PI=user@host ./deploy.sh
set -eu

ROOT="$(cd "$(dirname "$0")" && pwd)"
PI="${PI:-$(sed -n 's/^PI=//p' "$ROOT/app/.env.local" 2>/dev/null || true)}"
if [ -z "$PI" ]; then
    echo "Don't know where the Pi is: set PI=user@host in app/.env.local" >&2
    exit 1
fi

(cd "$ROOT/app" && npm run build)

# The build is one self-contained file; the Pi opens it as ~/kiosk/index.html.
scp "$ROOT/app/dist/index.html" "$PI:kiosk/index.html"

# The Home Assistant settings hold a token: readable only by the Pi's own user.
if [ -e "$ROOT/kiosk/config.local.js" ]; then
    ssh "$PI" 'umask 077; cat > kiosk/config.local.js.new && mv kiosk/config.local.js.new kiosk/config.local.js' \
        < "$ROOT/kiosk/config.local.js"
fi

if [ "${1:-}" = "--all" ]; then
    scp "$ROOT/kiosk/kiosk.sh" "$PI:kiosk/kiosk.sh"
    scp "$ROOT/kiosk/autostart" "$PI:.config/labwc/autostart"
fi

# kiosk.sh restarts Chromium within a few seconds, which loads the new page.
ssh "$PI" 'pkill -x chromium || true'
echo "Deployed to $PI"
