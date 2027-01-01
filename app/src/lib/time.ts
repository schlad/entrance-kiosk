import { TZ } from "../config";

const partsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

/** Local time in the house's time zone, as Open-Meteo writes it: "2026-12-19T14:05". */
export function localIso(d = new Date()): string {
  const p = Object.fromEntries(partsFmt.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Minutes since the epoch for a local ISO string, for differences only. */
export const minutes = (iso: string) => Date.parse(iso + ":00Z") / 60e3;

export const hhmm = (iso: string) => iso.slice(11, 16);

export const clockFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });

const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekday = (date: string) => WD[new Date(date + "T12:00:00Z").getUTCDay()];
export const dayName = (date: string, i: number) => (i === 0 ? "Today" : i === 1 ? "Tomorrow" : weekday(date));

/** Index of the hour that contains `nowIso` in an hourly time list. */
export function hourIndex(times: string[], nowIso: string): number {
  const key = nowIso.slice(0, 13) + ":00";
  const i = times.findIndex((t) => t >= key);
  return i < 0 ? 0 : i;
}
