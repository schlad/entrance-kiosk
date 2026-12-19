// European Air Quality Index: official band names, colours and limits.
export const BANDS: { name: string; color: string; advice: string }[] = [
  { name: "Good", color: "#50f0e6", advice: "A good time to open the windows." },
  { name: "Fair", color: "#50ccaa", advice: "Fine for being outside." },
  { name: "Moderate", color: "#f0e641", advice: "Sensitive people may want to take it easier outside." },
  { name: "Poor", color: "#ff5050", advice: "Keep windows closed and cut down on hard exercise outside." },
  { name: "Very poor", color: "#960032", advice: "Avoid hard exercise outside." },
  { name: "Extremely poor", color: "#7d2181", advice: "Stay inside and keep windows closed." },
];

/** Upper limits of the first five bands: the index itself, and each pollutant in µg/m³. */
export const LIMITS = {
  aqi: [20, 40, 60, 80, 100],
  pm2_5: [10, 20, 25, 50, 75],
  pm10: [20, 40, 50, 100, 150],
  nitrogen_dioxide: [40, 90, 120, 230, 340],
  ozone: [50, 100, 130, 240, 380],
} as const;
export type Measure = keyof typeof LIMITS;

export const AQI_LIMITS = LIMITS.aqi;

export function band(v: number, m: Measure = "aqi"): number {
  const l = LIMITS[m];
  let i = 0;
  while (i < l.length && v > l[i]) i++;
  return i;
}

/** Position 0..1 on a scale of six equal bands, placed within its own band. */
export function scalePos(v: number, m: Measure = "aqi"): number {
  const lim = LIMITS[m], l = [0, ...lim, lim[4] * 1.5], b = band(v, m);
  return Math.max(0, Math.min(1, (b + (v - l[b]) / (l[b + 1] - l[b])) / 6));
}
