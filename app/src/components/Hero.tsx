import type { Weather } from "../lib/openMeteo";
import { adviceFor } from "../lib/advice";
import { hhmm, minutes } from "../lib/time";
import { describe, fmt } from "../lib/weather";

/* The arc is half an ellipse standing on the horizon: sunrise on the left, sunset on the right. */
const W = 640, H = 250, CX = W / 2, BASE = 232, RX = 290, RY = 205;
const at = (f: number) => {
  const a = Math.PI * (1 - f);
  return [CX + RX * Math.cos(a), BASE - RY * Math.sin(a)] as const;
};

/** Horizon look: the day's sun path with the temperature standing under it. */
export default function Hero({ w, nowIso }: { w: Weather; nowIso: string }) {
  const c = w.current, d = w.daily;
  const [label] = describe(c.weather_code);
  const { outlook, wear } = adviceFor(w, nowIso);

  const n = minutes(nowIso), up = minutes(d.sunrise[0]), down = minutes(d.sunset[0]);
  const f = (n - up) / (down - up);
  const daytime = f >= 0 && f <= 1;
  const [sx, sy] = at(Math.min(1, Math.max(0, f)));
  const [x0, y0] = at(0), [x1, y1] = at(1);
  const nextRise = n < up ? d.sunrise[0] : d.sunrise[1];
  const left = Math.round(down - n);

  return (
    <section className="hero" aria-label="Weather now">
      <div className="arc">
        <svg viewBox={`0 0 ${W} ${H + 30}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <defs>
            <radialGradient id="glow">
              <stop offset="0" stopColor="var(--sun)" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <line className="arc-horizon" x1={0} x2={W} y1={BASE} y2={BASE} />
          <path className="arc-path" d={`M${x0} ${y0} A${RX} ${RY} 0 0 1 ${x1} ${y1}`} />
          {daytime && (
            <>
              <path className="arc-done" d={`M${x0} ${y0} A${RX} ${RY} 0 0 1 ${sx} ${sy}`} />
              <circle cx={sx} cy={sy} r={46} fill="url(#glow)" />
              <circle className="arc-sun" cx={sx} cy={sy} r={11} />
            </>
          )}
          <text className="arc-time" x={x0} y={BASE + 26} textAnchor="middle">{hhmm(d.sunrise[0])}</text>
          <text className="arc-time" x={x1} y={BASE + 26} textAnchor="middle">{hhmm(d.sunset[0])}</text>
          <text className="arc-note" x={CX} y={BASE + 26} textAnchor="middle">
            {daytime
              ? `Sunset in ${left < 60 ? `${left} min` : `${Math.floor(left / 60)} h ${String(left % 60).padStart(2, "0")} min`}`
              : `Sunrise at ${hhmm(nextRise)}`}
          </text>
        </svg>
        <div className="arc-center">
          <p className="hero-temp">{fmt(c.temperature_2m)}°</p>
          <p className="hero-cond">{label}</p>
          <p className="hero-sub">
            Feels like {fmt(c.apparent_temperature)}°, wind {fmt(c.wind_speed_10m)} km/h
          </p>
        </div>
      </div>
      <p className="advice hero-advice">
        {outlook} <span>{wear}</span>
      </p>
    </section>
  );
}
