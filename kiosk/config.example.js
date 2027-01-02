// Your Home Assistant, and the rooms to show in the Home tile.
// Copy to kiosk/config.local.js and fill in your own values, then ./deploy.sh.
// Git ignores config.local.js. Keep it that way: the token gives access to your home.
//
// Create the token as a separate Home Assistant user without administrator rights:
// log in as that user, open the profile page, Security, Long-lived access tokens.
window.KIOSK_HA = {
  url: "ws://192.0.2.10:8123/api/websocket",
  token: "paste the token here",
  // Up to three sensors fit. Find their names under Developer tools, States.
  // Never put a lock or alarm here: someone at the door could believe it.
  rooms: [
    { name: "Living room", entity: "sensor.living_room_temperature" },
    { name: "Bedroom", entity: "sensor.bedroom_temperature" },
  ],
};
