import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained index.html: Chromium on the Pi opens it from file://,
// where separate module scripts would be blocked.
export default defineConfig(({ mode }) => {
  // better no build than a screen showing the weather for the wrong place
  const env = loadEnv(mode, ".");
  const missing = ["VITE_PLACE", "VITE_LAT", "VITE_LON", "VITE_TZ"].filter((k) => !env[k]);
  if (missing.length) throw new Error(`${missing.join(", ")} not set. Copy app/.env.example to app/.env.local and fill it in.`);
  return {
    plugins: [react(), viteSingleFile()],
    build: { assetsInlineLimit: 100_000_000 },
  };
});
