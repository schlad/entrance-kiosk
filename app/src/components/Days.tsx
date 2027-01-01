import type { Weather } from "../lib/openMeteo";
import { press } from "../lib/press";
import { dayName } from "../lib/time";
import { describe, fmt } from "../lib/weather";
import WeatherIcon from "./WeatherIcon";

/** Five days, every low-to-high bar drawn on one shared temperature scale. Tapping works as in DayColumns. */
export default function Days({ w, picked, onPick }: { w: Weather; picked: string | null; onPick: (date: string | null) => void }) {
  const d = w.daily, n = 5;
  const lo = Math.min(...d.temperature_2m_min.slice(0, n));
  const hi = Math.max(...d.temperature_2m_max.slice(0, n));
  const span = Math.max(hi - lo, 1);
  const pct = (v: number) => ((v - lo) / span) * 100;
  const nowPct = Math.max(0, Math.min(100, pct(w.current.temperature_2m)));

  return (
    <section className="days" aria-label="Next five days">
      {d.time.slice(0, n).map((t, i) => {
        const a = d.temperature_2m_min[i], b = d.temperature_2m_max[i], p = d.precipitation_probability_max[i];
        const [label, kind] = describe(d.weather_code[i]);
        return (
          <button type="button" className="day" key={t} aria-pressed={picked ? picked === t : i === 0}
            {...press(() => onPick(i === 0 || picked === t ? null : t))}>
            <span className="day-name">{dayName(t, i)}</span>
            <WeatherIcon kind={kind} className="day-icon" />
            <span className="sr-only">{label}</span>
            <span className={p >= 50 ? "day-rain wet" : "day-rain"}>{p >= 20 ? `${fmt(p)}%` : ""}</span>
            <span className="day-lo">{fmt(a)}°</span>
            <span className="range">
              <i style={{ left: `${pct(a)}%`, right: `${100 - pct(b)}%` }} />
              {i === 0 && <em style={{ left: `${nowPct}%` }} title="Now" />}
            </span>
            <span className="day-hi">{fmt(b)}°</span>
          </button>
        );
      })}
    </section>
  );
}
