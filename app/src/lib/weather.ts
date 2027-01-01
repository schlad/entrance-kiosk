export type Kind = "clear" | "partly" | "cloud" | "fog" | "rain" | "snow" | "storm";

const WMO: Record<number, [string, Kind]> = {
  0: ["Clear sky", "clear"], 1: ["Mainly clear", "clear"], 2: ["Partly cloudy", "partly"], 3: ["Overcast", "cloud"],
  45: ["Fog", "fog"], 48: ["Freezing fog", "fog"],
  51: ["Light drizzle", "rain"], 53: ["Drizzle", "rain"], 55: ["Heavy drizzle", "rain"],
  56: ["Freezing drizzle", "rain"], 57: ["Freezing drizzle", "rain"],
  61: ["Light rain", "rain"], 63: ["Rain", "rain"], 65: ["Heavy rain", "rain"],
  66: ["Freezing rain", "rain"], 67: ["Freezing rain", "rain"],
  71: ["Light snow", "snow"], 73: ["Snow", "snow"], 75: ["Heavy snow", "snow"], 77: ["Snow grains", "snow"],
  80: ["Rain showers", "rain"], 81: ["Rain showers", "rain"], 82: ["Heavy showers", "rain"],
  85: ["Snow showers", "snow"], 86: ["Heavy snow showers", "snow"],
  95: ["Thunderstorm", "storm"], 96: ["Thunderstorm with hail", "storm"], 99: ["Thunderstorm with hail", "storm"],
};

export const describe = (code: number): [string, Kind] => WMO[code] ?? ["Unknown", "cloud"];

/** Freezing drizzle and freezing rain: liquid that turns to ice on the ground. */
const isFreezing = (code: number) => code === 56 || code === 57 || code === 66 || code === 67;

export type Falling = "rain" | "freezing rain" | "snow";

/** What a weather code says is falling, or null if it is dry. */
export function falling(code: number): Falling | null {
  if (isFreezing(code)) return "freezing rain";
  const kind = describe(code)[1];
  return kind === "snow" ? "snow" : kind === "rain" || kind === "storm" ? "rain" : null;
}

export function fmt(v: number | null | undefined, digits = 0): string {
  if (v == null || Number.isNaN(v)) return "–";
  const s = v.toFixed(digits);
  return Number(s) === 0 ? (0).toFixed(digits) : s.replace("-", "−");
}
