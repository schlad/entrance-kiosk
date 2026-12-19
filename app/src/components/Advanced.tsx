/** The menu behind the three lines by the clock: less frequent things, one tap each. */
export default function Advanced({ onBack, onAir, onSky, horizon }: { onBack: () => void; onAir: () => void; onSky: () => void; horizon: boolean }) {
  const switchLook = () => {
    const q = new URLSearchParams(location.search);
    if (horizon) q.set("look", "classic"); else q.delete("look");
    location.search = q.toString();
  };

  const items = [
    { title: "The sky now", note: "Stars, planets and the Moon over the house", act: onSky },
    { title: "Air quality details", note: "Pollutants and the next 24 hours", act: onAir },
    {
      title: horizon ? "Switch to the classic look" : "Switch to the Horizon look",
      note: horizon ? "Rows for the days, no sun arc" : "Sun arc and day columns",
      act: switchLook,
    },
    { title: "Reload the screen", note: "Fetches the forecast again", act: () => location.reload() },
  ];

  return (
    <div className="air-view adv-view">
      <div className="ad-head">
        <button type="button" className="back" onClick={onBack}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          Back
        </button>
        <h1>Advanced</h1>
      </div>
      <ul className="adv-list">
        {items.map((x) => (
          <li key={x.title}>
            <button type="button" className="adv-item" onClick={x.act}>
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
