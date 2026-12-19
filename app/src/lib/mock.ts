import type { Air, Weather } from "./openMeteo";
import { localIso } from "./time";

/**
 * Made-up data for previewing looks on a computer: ?mock=sunny.
 * Never used unless the URL asks for it.
 */
export const MOCK = new URLSearchParams(location.search).get("mock");

const pad = (n: number) => String(n).padStart(2, "0");
function days(n: number): string[] {
  const today = localIso().slice(0, 10);
  const base = Date.parse(today + "T12:00:00Z");
  return Array.from({ length: n }, (_, i) => new Date(base + i * 86400e3).toISOString().slice(0, 10));
}

/** A clear summer day: 14° at dawn, 26° mid-afternoon, sunrise 04:40, sunset 21:00. */
function sunnyWeather(): Weather {
  const ds = days(6), time: string[] = [], temp: number[] = [], feel: number[] = [], rain: number[] = [], isDay: number[] = [];
  const highs = [26, 27, 25, 23, 24, 26], lows = [14, 15, 15, 13, 12, 14];
  ds.forEach((d, di) => {
    for (let h = 0; h < 24; h++) {
      // coolest at 05:00, warmest at 15:00
      const k = (1 - Math.cos(((h - 5 + 24) % 24) / 10 * Math.PI)) / 2;
      const t = h >= 5 && h <= 15 ? lows[di] + (highs[di] - lows[di]) * k
        : lows[di] + (highs[di] - lows[di]) * (1 - (((h - 15 + 24) % 24) / 14));
      time.push(`${d}T${pad(h)}:00`);
      temp.push(Math.round(t * 10) / 10);
      feel.push(Math.round((t + 1) * 10) / 10);
      rain.push(di === 3 && h >= 16 && h <= 19 ? 35 : h % 5 === 0 ? 5 : 0);
      isDay.push(h >= 5 && h <= 20 ? 1 : 0);
    }
  });
  const now = localIso(), i = time.indexOf(now.slice(0, 13) + ":00");
  return {
    current: {
      time: now, temperature_2m: temp[i] ?? 24, apparent_temperature: feel[i] ?? 25,
      relative_humidity_2m: 45, weather_code: 0, wind_speed_10m: 9, wind_gusts_10m: 18,
      is_day: isDay[i] ?? 1, cloud_cover: 5,
    },
    hourly: { time, temperature_2m: temp, apparent_temperature: feel, precipitation_probability: rain, weather_code: time.map(() => 0), is_day: isDay },
    daily: {
      time: ds, weather_code: [0, 1, 2, 80, 1, 0], temperature_2m_max: highs, temperature_2m_min: lows,
      precipitation_probability_max: [5, 5, 10, 35, 5, 0],
      sunrise: ds.map((d) => `${d}T04:40`), sunset: ds.map((d) => `${d}T21:00`).map((s, k) => k === 1 ? s.replace("21:00", "21:01") : s),
    },
  };
}

function sunnyAir(): Air {
  const ds = days(2), time = ds.flatMap((d) => Array.from({ length: 24 }, (_, h) => `${d}T${pad(h)}:00`));
  return {
    current: { time: localIso().slice(0, 13) + ":00", european_aqi: 18, pm2_5: 6.2, pm10: 11, nitrogen_dioxide: 8, ozone: 72 },
    hourly: { time, european_aqi: time.map((t) => { const h = Number(t.slice(11, 13)); return 12 + Math.round(10 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + 8); }) },
  };
}

export function mockFor(url: string): unknown | null {
  if (MOCK !== "sunny") return null;
  return url.includes("air-quality") ? sunnyAir() : sunnyWeather();
}
