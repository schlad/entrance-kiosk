import { press } from "../lib/press";
import type { Air, Weather } from "../lib/openMeteo";
import { BANDS, band, scalePos } from "../lib/air";
import { hhmm, minutes } from "../lib/time";
import { fmt } from "../lib/weather";

export function AirTile({ air, onOpen }: { air: Air | null; onOpen: () => void }) {
  if (!air) return <section className="tile"><h2>Air quality</h2><p className="tile-wait">Waiting for air quality data…</p></section>;
  const c = air.current, aqi = c.european_aqi;
  const info = aqi == null ? null : BANDS[band(aqi)];   // no value is not the same as good air
  const name = info?.name ?? "No reading";
  return (
    <button type="button" className="tile tile-button" {...press(onOpen)} aria-label={`Air quality: ${name}. Show details`}>
      <span className="tile-title">Air quality <span className="more">Tap for details</span></span>
      <span className="tile-figure">
        {info && <span className="swatch" style={{ background: info.color }} aria-hidden="true" />}
        {name}
        {info && <small>Index {fmt(aqi)}</small>}
      </span>
      <span className="aq-scale" aria-hidden="true">
        {BANDS.map((x) => <i key={x.name} style={{ background: x.color }} />)}
        {aqi != null && <em style={{ left: `${scalePos(aqi) * 100}%` }} />}
      </span>
      <span className="tile-note">{info?.advice ?? "No air quality index right now."}{c.pm2_5 != null && ` Fine particles ${fmt(c.pm2_5, c.pm2_5 < 10 ? 1 : 0)} µg/m³.`}</span>
    </button>
  );
}

export function SunTile({ w }: { w: Weather }) {
  const d = w.daily;
  const len = (i: number) => minutes(d.sunset[i]) - minutes(d.sunrise[i]);
  const today = Math.round(len(0)), change = Math.round(len(1) - len(0));
  return (
    <section className="tile" aria-label="Daylight">
      <h2>Daylight</h2>
      <p className="tile-figure">
        {Math.floor(today / 60)} h {String(today % 60).padStart(2, "0")} min
      </p>
      <p className="tile-sun">
        <span>Sunrise <b>{hhmm(d.sunrise[0])}</b></span>
        <span>Sunset <b>{hhmm(d.sunset[0])}</b></span>
      </p>
      <p className="tile-note">
        {change === 0 ? "Tomorrow is about as long." : `Tomorrow is ${Math.abs(change)} min ${change > 0 ? "longer" : "shorter"}.`}
      </p>
    </section>
  );
}

/**
 * Placeholder until Home Assistant is connected: the values are samples and say so.
 * Never put a lock or alarm here: someone at the door could believe it.
 */
const SAMPLE = [
  { name: "Living room", value: "21.5°" },
  { name: "Bedroom", value: "19.0°" },
];

export function HomeTile() {
  return (
    <section className="tile tile-home" aria-label="Home">
      <h2>Home <span className="sample">Sample values</span></h2>
      <ul className="home-list">
        {SAMPLE.map((x) => <li key={x.name}><span>{x.name}</span><b>{x.value}</b></li>)}
      </ul>
      <p className="tile-note">Connect Home Assistant to see your own rooms.</p>
    </section>
  );
}
