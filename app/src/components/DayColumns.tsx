import type { Weather } from "../lib/openMeteo";
import { press } from "../lib/press";
import { weekday } from "../lib/time";
import { describe, fmt } from "../lib/weather";
import WeatherIcon from "./WeatherIcon";

/**
 * Horizon look: five days as columns, each low-to-high bar on one shared scale.
 * Tapping one shows its hours in the chart below; `picked` is that day, or null
 * for the next 24 hours, which Today stands for.
 */
export default function DayColumns({ w, picked, onPick }: { w: Weather; picked: string | null; onPick: (date: string | null) => void }) {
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
          <button type="button" className="col" key={t} aria-pressed={picked ? picked === t : i === 0}
            {...press(() => onPick(i === 0 || picked === t ? null : t))}>
            <span className="col-name">{i === 0 ? "Today" : weekday(t).slice(0, 3)}</span>
            <WeatherIcon kind={kind} className="col-icon" />
            <span className="sr-only">{label}</span>
            <span className="col-hi">{fmt(b)}°</span>
            <span className="vrange">
              <i style={{ bottom: `${pct(a)}%`, top: `${100 - pct(b)}%` }} />
              {i === 0 && <em style={{ bottom: `${nowPct}%` }} title="Now" />}
            </span>
            <span className="col-lo">{fmt(a)}°</span>
            <span className={p >= 50 ? "col-rain wet" : "col-rain"}>{p >= 20 ? `${fmt(p)}%` : "\u00a0"}</span>
          </button>
        );
      })}
    </section>
  );
}
