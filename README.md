# entrance-kiosk

Entrance screen for the house: a full-screen web page on a Raspberry Pi 5
running Chromium in kiosk mode.

Today it shows the clock, weather and air quality for the place set in
`app/.env.local`, using the free Open-Meteo APIs, and room sensors from Home
Assistant, running on a separate server.

## Layout

| Path | What it is | Where it lives on the Pi |
|---|---|---|
| `app/` | The screen: React, TypeScript and Vite | built into `~/kiosk/index.html` |
| `kiosk/kiosk.sh` | Starts Chromium full screen and restarts it if it exits | `~/kiosk/kiosk.sh` |
| `kiosk/autostart` | labwc autostart entry that runs `kiosk.sh` at login | `~/.config/labwc/autostart` |
| `kiosk/config.example.js` | Template for `config.local.js`, the Home Assistant address, token and rooms | `~/kiosk/config.local.js` |
| `deploy.sh` | Builds the app, copies it to the Pi and reloads the screen | — |

The build is a single self-contained `index.html` (fonts and code inlined),
because Chromium opens it from `file://`, where separate module scripts are blocked.
The Pi needs no Node.js.

## Working on it

```sh
cd app
cp .env.example .env.local   # then set your own place and Pi; git ignores this file
npm install
npm run dev            # live preview at http://localhost:5173
```

Add `?sky=night`, `dawn`, `day`, `overcast` or `dusk` to the URL to preview
each sky. The layout is sized for the Pi's 1920×1200 screen and scales with
the window height.

To put it on the screen:

```sh
./deploy.sh            # build, copy (with config.local.js, if any) and reload the screen
./deploy.sh --all      # also copy kiosk.sh and the autostart file
```

## Design

- The background is the sky over the house right now: dawn and dusk around
  the real sunrise and sunset, blue by day, grey when overcast, dark at night.
- The main line is advice for leaving the house: rain over the next 12 hours
  and what to wear.
- Below it: the next five days on one temperature scale, the next 24 hours
  as a chart (tap it to read an hour), air quality, daylight and home. Tap a
  day to see its hours in the chart; tap Today, or wait a minute, to go back.
- One type family, Schibsted Grotesk, bundled so the screen works offline.
- The Home section shows sample values, marked as such, until Home Assistant
  is connected. If the connection drops, it keeps the last values and says
  from when they are.

## Home Assistant

1. In Home Assistant, add a user without administrator rights for the screen,
   log in as that user and create a long-lived access token in its profile.
2. `cp kiosk/config.example.js kiosk/config.local.js`, then fill in the
   address, the token and up to three sensors.
3. `./deploy.sh`

The token can read everything in Home Assistant and control devices, so delete
it there if the Pi is ever lost. The page uses the WebSocket API, because the
REST API refuses pages opened from `file://` unless told otherwise.

## Kiosk controls (on the Pi)

- Leave kiosk mode: `touch ~/kiosk/disabled; pkill chromium`
- Turn it back on: `rm ~/kiosk/disabled`, then reboot

## Plans

- Split the page into sections (clock, weather, air quality, home) that each
  fetch their own data.

## Licence

MIT, see [LICENSE](LICENSE).
