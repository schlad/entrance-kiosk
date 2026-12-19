import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/schibsted-grotesk";
import "./styles.css";
import "./lib/taplog";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// A fresh start every 6 hours keeps memory steady on a screen that never closes.
setTimeout(() => location.reload(), 6 * 3600e3);

// Hide the mouse pointer after 3 seconds without movement.
let idle: number;
const wake = () => {
  document.body.classList.remove("idle");
  clearTimeout(idle);
  idle = window.setTimeout(() => document.body.classList.add("idle"), 3000);
};
addEventListener("pointermove", wake);
wake();
