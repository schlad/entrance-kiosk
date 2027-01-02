import { existsSync, readFileSync } from "node:fs";
import { defineConfig, loadEnv, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// On the Pi config.local.js lies next to the page; here it comes from kiosk/.
// It holds a token, so only a page from this same server, opened on this same
// computer, gets it: not the rest of the network, and not another website.
const serveConfig: Connect.NextHandleFunction = (req, res, next) => {
  if (req.url?.split("?")[0] !== "/config.local.js") return next();
  const file = "../kiosk/config.local.js";
  const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "");
  const own = req.headers["sec-fetch-site"] === "same-origin";
  res.setHeader("Content-Type", "text/javascript");
  res.setHeader("Cache-Control", "no-store");
  res.end(local && own && existsSync(file) ? readFileSync(file) : "// no Home Assistant settings\n");
};
const homeConfig: Plugin = {
  name: "home-config",
  configureServer(server) { server.middlewares.use(serveConfig); },
  configurePreviewServer(server) { server.middlewares.use(serveConfig); },
};

// One self-contained index.html: Chromium on the Pi opens it from file://,
// where separate module scripts would be blocked.
export default defineConfig(({ mode }) => {
  // better no build than a screen showing the weather for the wrong place
  const env = loadEnv(mode, ".");
  const missing = ["VITE_PLACE", "VITE_LAT", "VITE_LON", "VITE_TZ"].filter((k) => !env[k]);
  if (missing.length) throw new Error(`${missing.join(", ")} not set. Copy app/.env.example to app/.env.local and fill it in.`);
  return {
    plugins: [react(), viteSingleFile(), homeConfig],
    build: { assetsInlineLimit: 100_000_000 },
  };
});
