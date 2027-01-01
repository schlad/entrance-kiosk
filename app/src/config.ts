// The place comes from app/.env.local, which git ignores; see .env.example.
// vite.config.ts stops the build if any of these is missing.
const env = import.meta.env;
export const PLACE: string = env.VITE_PLACE;
export const LAT = Number(env.VITE_LAT);
export const LON = Number(env.VITE_LON);
export const TZ: string = env.VITE_TZ;
