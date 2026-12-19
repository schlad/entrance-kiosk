import type { Weather } from "../lib/openMeteo";
import { adviceFor } from "../lib/advice";
import { describe, fmt } from "../lib/weather";
import WeatherIcon from "./WeatherIcon";

export default function Now({ w, nowIso }: { w: Weather; nowIso: string }) {
  const c = w.current;
  const [label, kind] = describe(c.weather_code);
  const { outlook, wear } = adviceFor(w, nowIso);
  return (
    <section className="now" aria-label="Weather now">
      <div className="now-reading">
        <WeatherIcon kind={kind} day={!!c.is_day} className="now-icon" />
        <p className="now-temp">{fmt(c.temperature_2m)}°</p>
        <p className="now-cond">
          {label}
          <span>Feels like {fmt(c.apparent_temperature)}°, wind {fmt(c.wind_speed_10m)} km/h</span>
        </p>
      </div>
      <p className="advice">
        {outlook} <span>{wear}</span>
      </p>
    </section>
  );
}
