// The place comes from app/.env.local, which git ignores; see .env.example.
// vite.config.ts stops the build if any of these is missing.
const env = import.meta.env;
export const PLACE: string = env.VITE_PLACE;
export const LAT = Number(env.VITE_LAT);
export const LON = Number(env.VITE_LON);
export const TZ: string = env.VITE_TZ;

export interface HomeConfig {
  url: string;
  token: string;
  rooms: { name: string; entity: string }[];
}
declare global { interface Window { KIOSK_HA?: HomeConfig } }

// Home Assistant comes from kiosk/config.local.js, loaded by index.html, so that
// the token never ends up in the built page. Null when it is not set up.
const ha = window.KIOSK_HA;
export const HOME: HomeConfig | null = ha?.url && ha.token && Array.isArray(ha.rooms) ? ha : null;
