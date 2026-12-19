import type { MouseEvent, PointerEvent } from "react";

/*
  Buttons act the moment a finger touches them, not on the click that follows
  the finger lifting. If the browser ever loses track of a finger, it treats
  later touches as a second finger and sends no clicks; pointerdown still arrives.

  The screen usually changes under the finger, so the click that follows is
  swallowed rather than landing on whatever appears in that spot.
*/
let swallowUntil = 0;
addEventListener("click", (e) => {
  if (performance.now() < swallowUntil && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); }
}, { capture: true });

export function press(act: () => void) {
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      swallowUntil = performance.now() + 600;
      act();
    },
    // keyboard (Enter or Space) produces a click with detail 0
    onClick: (e: MouseEvent) => { if (e.detail === 0) act(); },
  };
}
