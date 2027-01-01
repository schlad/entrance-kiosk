import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk";
import "./styles.css";
import "./lib/taplog";
import App from "./App";
import Boundary from "./components/Boundary";
import { online } from "./lib/openMeteo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* last resort if the whole page fails to draw: say so, and start again in a minute */}
    <Boundary
      fallback={<div style={{ display: "grid", height: "100vh" }}><p className="waiting">Something went wrong. Starting again in a minute.</p></div>}
      onError={() => setTimeout(() => location.reload(), 60e3)}
    >
      <App />
    </Boundary>
  </StrictMode>,
);

// A fresh start every 6 hours keeps memory steady on a screen that never closes.
// Without internet it waits: reloading would throw away the last forecast.
const restart = async () => {
  if (await online()) location.reload();
  else setTimeout(restart, 60e3);
};
setTimeout(restart, 6 * 3600e3);

// Hide the mouse pointer after 3 seconds without movement.
let idle: number;
const wake = () => {
  document.body.classList.remove("idle");
  clearTimeout(idle);
  idle = window.setTimeout(() => document.body.classList.add("idle"), 3000);
};
addEventListener("pointermove", wake);
wake();
