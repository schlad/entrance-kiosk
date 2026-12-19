import { press } from "../lib/press";

/** The menu behind the three lines by the clock: less frequent things, one tap each. */
export default function Advanced({ onBack, onOpen, horizon }: { onBack: () => void; onOpen: (v: "air" | "sky" | "log") => void; horizon: boolean }) {
  const switchLook = () => {
    const q = new URLSearchParams(location.search);
    if (horizon) q.set("look", "classic"); else q.delete("look");
    location.search = q.toString();
  };

  const items = [
    { title: "The sky now", note: "Stars, planets and the Moon over the house", act: () => onOpen("sky") },
    { title: "Air quality details", note: "Pollutants and the next 24 hours", act: () => onOpen("air") },
    {
      title: horizon ? "Switch to the classic look" : "Switch to the Horizon look",
      note: horizon ? "Rows for the days, no sun arc" : "Sun arc and day columns",
      act: switchLook,
    },
    { title: "Reload the screen", note: "Fetches the forecast again", act: () => location.reload() },
    { title: "Touch log", note: "The last taps the screen received, for when a tap seems ignored", act: () => onOpen("log") },
  ];

  return (
    <div className="air-view adv-view">
      <div className="ad-head">
        <button type="button" className="back" {...press(onBack)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          Back
        </button>
        <h1>Advanced</h1>
      </div>
      <ul className="adv-list">
        {items.map((x) => (
          <li key={x.title}>
            <button type="button" className="adv-item" {...press(x.act)}>
              <span className="adv-title">{x.title}</span>
              <span className="adv-note">{x.note}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
