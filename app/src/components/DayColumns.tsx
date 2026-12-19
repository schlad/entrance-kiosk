import type { Weather } from "../lib/openMeteo";
import { describe, fmt } from "../lib/weather";
import WeatherIcon from "./WeatherIcon";

const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Horizon look: five days as columns, each low-to-high bar on one shared scale. */
export default function DayColumns({ w }: { w: Weather }) {
  const d = w.daily, n = 5;
  const lo = Math.min(...d.temperature_2m_min.slice(0, n));
  const hi = Math.max(...d.temperature_2m_max.slice(0, n));
  const span = Math.max(hi - lo, 1);
  const pct = (v: number) => ((v - lo) / span) * 100;
  const nowPct = Math.max(0, Math.min(100, pct(w.current.temperature_2m)));

  return (
    <section className="cols" aria-label="Next five days">
      {d.time.slice(0, n).map((t, i) => {
        const a = d.temperature_2m_min[i], b = d.temperature_2m_max[i], p = d.precipitation_probability_max[i];
        const [label, kind] = describe(d.weather_code[i]);
        return (
          <div className={i === 0 ? "col col-today" : "col"} key={t}>
            <span className="col-name">{i === 0 ? "Today" : SHORT[new Date(t + "T12:00:00Z").getUTCDay()]}</span>
            <WeatherIcon kind={kind} className="col-icon" />
            <span className="sr-only">{label}</span>
            <span className="col-hi">{fmt(b)}°</span>
            <span className="vrange">
              <i style={{ bottom: `${pct(a)}%`, top: `${100 - pct(b)}%` }} />
              {i === 0 && <em style={{ bottom: `${nowPct}%` }} title="Now" />}
            </span>
            <span className="col-lo">{fmt(a)}°</span>
            <span className={p >= 50 ? "col-rain wet" : "col-rain"}>{p >= 20 ? `${fmt(p)}%` : "\u00a0"}</span>
          </div>
        );
      })}
    </section>
  );
}
