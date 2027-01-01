import type { Weather } from "./openMeteo";
import { hhmm, hourIndex, minutes } from "./time";
import { describe, fmt, isFreezing } from "./weather";

export interface Advice { outlook: string; wear: string }

type Falling = "rain" | "freezing rain" | "snow";

/** What a weather code says is falling, or null if it is dry. */
function falling(code: number): Falling | null {
  if (isFreezing(code)) return "freezing rain";
  const kind = describe(code)[1];
  return kind === "snow" ? "snow" : kind === "rain" || kind === "storm" ? "rain" : null;
}

/** What you need to know on the way out: rain over the next 12 hours, and what to put on. */
export function adviceFor(w: Weather, nowIso: string): Advice {
  const h = w.hourly, s = hourIndex(h.time, nowIso), n = Math.min(12, h.time.length - s);
  const P = h.precipitation_probability.slice(s, s + n);
  const T = h.temperature_2m.slice(s, s + n);
  const F = h.apparent_temperature.slice(s, s + 3);
  const at = (i: number) => hhmm(h.time[s + i]);

  // What is falling outside now counts for the first hour, whatever the forecast said,
  // unless the reading is old because the service can't be reached.
  const c = w.current;
  const now = minutes(nowIso) - minutes(c.time) < 60 ? falling(c.weather_code) : null;
  const wet = P.map((p, i) => p >= 50 || (i === 0 && now != null));
  const first = wet.indexOf(true);
  // the forecast's own weather code says rain or snow; temperature decides only if it says neither
  const what = (i: number): Falling =>
    (i === 0 && now) || falling(h.weather_code[s + i]) || (T[i] <= 1 ? "snow" : "rain");
  const pMax = Math.max(...P);

  let outlook: string;
  if (first < 0) {
    outlook = pMax < 20 ? "Dry for the next 12 hours." : `Mostly dry, with up to a ${fmt(pMax)}% chance of rain.`;
  } else {
    let last = first;
    while (last + 1 < n && wet[last + 1]) last++;
    const kind = what(first);
    if (first > 0) {
      outlook = `Dry until ${at(first)}, then ${kind} likely.`;
    } else {
      const again = wet.indexOf(true, last + 1);
      const then = again < 0 ? "then drier" : `then ${what(again) === kind ? "again" : what(again)} from ${at(again)}`;
      if (last === n - 1) outlook = now ? `${cap(kind)} now, and likely for the next 12 hours.` : `${cap(kind)} likely for the next 12 hours.`;
      else if (P[0] < 50 && last === 0) outlook = again < 0 ? `${cap(kind)} now, less likely from ${at(1)}.` : `${cap(kind)} now, ${then}.`;
      else outlook = now ? `${cap(kind)} now, likely until ${at(last + 1)}, ${then}.` : `${cap(kind)} likely until ${at(last + 1)}, ${then}.`;
    }
  }

  const feel = Math.min(...F);
  const take: string[] = [];
  if (feel <= -5) take.push("a winter coat", "hat", "gloves");
  else if (feel <= 3) take.push("a warm coat", "gloves");
  else if (feel <= 10) take.push("a warm coat");
  else if (feel <= 16) take.push("a jacket");
  else if (feel <= 20) take.push("a light layer");
  if (first >= 0 && what(first) !== "snow") take.push("an umbrella");

  let wear = take.length ? `Take ${join(take)}.` : "No jacket needed.";
  const icy = wet.some((x, i) => x && what(i) === "freezing rain")
    || (Math.min(...T) <= 1 && Math.max(...T) >= -3 && (pMax >= 40 || now != null));
  if (icy) wear += " Paths may be icy.";
  if (w.current.wind_gusts_10m >= 50) wear += ` Gusts up to ${fmt(w.current.wind_gusts_10m)} km/h.`;
  return { outlook, wear };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const join = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
