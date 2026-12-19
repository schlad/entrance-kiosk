import { useEffect, useState } from "react";
import { down, entries } from "../lib/taplog";
import { press } from "../lib/press";

/** The last touches and errors the page received, newest first. */
export default function TapLog({ onBack }: { onBack: () => void }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(t); }, []);
  return (
    <div className="air-view log-view">
      <div className="ad-head">
        <button type="button" className="back" {...press(onBack)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          Back
        </button>
        <h1>Touch log</h1>
        <p className="log-now">Fingers down now: <b>{down.size}</b></p>
      </div>
      <ol className="log-list">
        {entries.map((e, i) => (
          <li key={entries.length - i + e.t} className={e.err ? "err" : undefined}><time>{e.t}</time> {e.text}</li>
        ))}
      </ol>
    </div>
  );
}
