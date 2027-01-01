import { useEffect, useState } from "react";
import { LAT, LON, TZ } from "../config";
import { localIso } from "./time";
import { mockFor } from "./mock";

export interface Weather {
  current: {
    time: string; temperature_2m: number; apparent_temperature: number;
    relative_humidity_2m: number; weather_code: number; wind_speed_10m: number;
    wind_gusts_10m: number; is_day: number; cloud_cover?: number;
  };
  hourly: {
    time: string[]; temperature_2m: number[]; apparent_temperature: number[];
    precipitation_probability: number[]; weather_code: number[]; is_day: number[];
  };
  daily: {
    time: string[]; weather_code: number[]; temperature_2m_max: number[];
    temperature_2m_min: number[]; precipitation_probability_max: number[];
    sunrise: string[]; sunset: string[];
  };
}

export interface Air {
  current: {
    time: string; european_aqi: number | null; pm2_5: number | null; pm10: number | null;
    nitrogen_dioxide: number | null; ozone: number | null;
  };
  hourly: { time: string[]; european_aqi: (number | null)[] };
}

const tz = encodeURIComponent(TZ);
export const WEATHER_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&timezone=${tz}&forecast_days=6` +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_gusts_10m,is_day,cloud_cover" +
  "&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,is_day" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset";
export const AIR_URL =
  `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&timezone=${tz}&forecast_days=2` +
  "&current=european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=european_aqi";

const TIMEOUT = 20e3;   // a request that hangs counts as failed, so the next try still happens

export interface Feed<T> { data: T | null; updatedAt: Date | null; failing: boolean }

/** Fetches a JSON feed, then again every 10 minutes, or every minute while it fails. */
export function useFeed<T>(url: string): Feed<T> {
  const [feed, setFeed] = useState<Feed<T>>({ data: null, updatedAt: null, failing: false });
  useEffect(() => {
    let timer: number, alive = true;
    const mock = mockFor(url);
    if (mock) { setFeed({ data: mock as T, updatedAt: new Date(), failing: false }); return; }
    const load = async () => {
      let ok = false;
      try {
        const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });
        if (!r.ok) throw new Error(String(r.status));
        const data = (await r.json()) as T;
        if (alive) setFeed({ data, updatedAt: new Date(), failing: false });
        ok = true;
      } catch {
        if (alive) setFeed((f) => ({ ...f, failing: true }));
      }
      if (alive) timer = window.setTimeout(load, ok ? 10 * 60e3 : 60e3);
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [url]);
  return feed;
}

/** Whether the forecast service answers right now. */
export async function online(): Promise<boolean> {
  try {
    return (await fetch(WEATHER_URL, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) })).ok;
  } catch {
    return false;
  }
}

/**
 * ?time=12:30 pretends it is that time today in the house's time zone, for
 * previewing other times of day on a computer. The clock still runs from there.
 */
const MOCK_OFFSET = (() => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(new URLSearchParams(location.search).get("time") ?? "");
  if (!m) return 0;
  const want = Number(m[1]) * 60 + Number(m[2]);
  const nowIso = localIso();
  const have = Number(nowIso.slice(11, 13)) * 60 + Number(nowIso.slice(14, 16));
  return (want - have) * 60e3;
})();

const current = () => new Date(Date.now() + MOCK_OFFSET);

/** The current time, updated every `ms`. */
export function useNow(ms = 10e3): Date {
  const [now, setNow] = useState(current);
  useEffect(() => {
    const t = setInterval(() => setNow(current()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
