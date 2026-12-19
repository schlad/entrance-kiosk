#!/bin/sh
# Kiosk launcher, started at login from ~/.config/labwc/autostart.
# Runs Chromium full-screen on the kiosk page and restarts it if it exits or crashes.
#
#   Leave kiosk mode (back to the desktop):  touch ~/kiosk/disabled; pkill chromium
#   Turn kiosk mode back on:                 rm ~/kiosk/disabled; then reboot
#   Show a different page:                   set KIOSK_URL below, then: pkill chromium

KIOSK_URL="${KIOSK_URL:-file://$HOME/kiosk/index.html}"

while [ ! -e "$HOME/kiosk/disabled" ]; do
    chromium --ozone-platform=wayland --kiosk --incognito --noerrdialogs --disable-infobars --no-first-run \
        --password-store=basic --disable-pinch --overscroll-history-navigation=0 \
        --check-for-update-interval=31536000 --disable-features=Translate \
        "$KIOSK_URL"
    sleep 3
done
