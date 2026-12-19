// European Air Quality Index: official band names, colours and limits.
export const BANDS: { name: string; color: string; advice: string }[] = [
  { name: "Good", color: "#50f0e6", advice: "A good time to open the windows." },
  { name: "Fair", color: "#50ccaa", advice: "Fine for being outside." },
  { name: "Moderate", color: "#f0e641", advice: "Sensitive people may want to take it easier outside." },
  { name: "Poor", color: "#ff5050", advice: "Keep windows closed and cut down on hard exercise outside." },
  { name: "Very poor", color: "#960032", advice: "Avoid hard exercise outside." },
  { name: "Extremely poor", color: "#7d2181", advice: "Stay inside and keep windows closed." },
];

export const AQI_LIMITS = [20, 40, 60, 80, 100];

export function band(v: number): number {
  let i = 0;
  while (i < AQI_LIMITS.length && v > AQI_LIMITS[i]) i++;
  return i;
}

/** Position 0..1 on a scale of six equal bands, placed within its own band. */
export function scalePos(v: number): number {
  const l = [0, ...AQI_LIMITS, 150], b = band(v);
  return Math.max(0, Math.min(1, (b + (v - l[b]) / (l[b + 1] - l[b])) / 6));
}
