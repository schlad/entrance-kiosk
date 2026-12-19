/*
  Remembers the last touches and page errors so they can be read on the screen
  (Advanced, then Touch log) when a tap seems to be ignored.
*/
export interface Entry { t: string; text: string; err?: boolean }

const MAX = 40;
export const entries: Entry[] = [];
export const down = new Map<number, string>();   // pointers the browser believes are still pressed

const stamp = () => new Date().toTimeString().slice(0, 8) + "." + String(Date.now() % 1000).padStart(3, "0");
function add(text: string, err = false) {
  entries.unshift({ t: stamp(), text, err });
  if (entries.length > MAX) entries.pop();
}

const where = (e: PointerEvent) => {
  const el = e.target as Element | null;
  const b = el?.closest?.("button");
  const name = b ? (b.getAttribute("aria-label") || b.querySelector(".adv-title")?.textContent || b.textContent || "").trim().slice(0, 32) : el?.tagName?.toLowerCase();
  return `${Math.round(e.clientX)},${Math.round(e.clientY)} ${b ? "on button “" + name + "”" : "on " + name}`;
};

addEventListener("pointerdown", (e) => {
  down.set(e.pointerId, e.pointerType);
  add(`down  #${e.pointerId} ${e.pointerType}${e.isPrimary ? "" : " (second finger)"} ${where(e)}  fingers ${down.size}`);
}, { capture: true });
addEventListener("pointerup", (e) => { down.delete(e.pointerId); add(`up    #${e.pointerId} fingers ${down.size}`); }, { capture: true });
addEventListener("pointercancel", (e) => { down.delete(e.pointerId); add(`cancel #${e.pointerId} fingers ${down.size}`, true); }, { capture: true });
addEventListener("error", (e) => add(`error ${e.message} ${e.filename?.split("/").pop() ?? ""}:${e.lineno}`, true));
addEventListener("unhandledrejection", (e) => add(`error ${String(e.reason).slice(0, 120)}`, true));
add(`page loaded, ${innerWidth}×${innerHeight}`);
