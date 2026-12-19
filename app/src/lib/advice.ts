import type { Weather } from "./openMeteo";
import { hhmm, hourIndex } from "./time";
import { fmt } from "./weather";

export interface Advice { outlook: string; wear: string }

/** What you need to know on the way out: rain over the next 12 hours, and what to put on. */
export function adviceFor(w: Weather, nowIso: string): Advice {
  const h = w.hourly, s = hourIndex(h.time, nowIso), n = Math.min(12, h.time.length - s);
  const P = h.precipitation_probability.slice(s, s + n);
  const T = h.temperature_2m.slice(s, s + n);
  const F = h.apparent_temperature.slice(s, s + 3);
  const at = (i: number) => hhmm(h.time[s + i]);

  const wet = P.map((p) => p >= 50);
  const first = wet.indexOf(true);
  const what = (i: number) => (T[i] <= 1 ? "snow" : "rain");
  const pMax = Math.max(...P);

  let outlook: string;
  if (first < 0) {
    outlook = pMax < 20 ? "Dry for the next 12 hours." : `Mostly dry, with up to a ${fmt(pMax)}% chance of rain.`;
  } else {
    let last = first;
    while (last + 1 < n && wet[last + 1]) last++;
    const kind = what(first);
    if (first === 0) {
      outlook = last === n - 1 ? `${cap(kind)} likely for the next 12 hours.` : `${cap(kind)} likely until ${at(last + 1)}, then drier.`;
    } else {
      outlook = `Dry until ${at(first)}, then ${kind} likely.`;
    }
  }

  const feel = Math.min(...F);
  const take: string[] = [];
  if (feel <= -5) take.push("a winter coat, hat and gloves");
  else if (feel <= 3) take.push("a warm coat and gloves");
  else if (feel <= 10) take.push("a warm coat");
  else if (feel <= 16) take.push("a jacket");
  else if (feel <= 20) take.push("a light layer");
  if (first >= 0 && what(first) === "rain") take.push("an umbrella");

  let wear = take.length ? `Take ${join(take)}.` : "No jacket needed.";
  const icy = Math.min(...T) <= 1 && Math.max(...T) >= -3 && pMax >= 40;
  if (icy) wear += " Paths may be icy.";
  if (w.current.wind_gusts_10m >= 50) wear += ` Gusts up to ${fmt(w.current.wind_gusts_10m)} km/h.`;
  return { outlook, wear };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const join = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
