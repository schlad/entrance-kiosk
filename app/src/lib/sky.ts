import { minutes } from "./time";

export type Sky = "night" | "dawn" | "day" | "overcast" | "dusk";

/**
 * Which sky to paint: dawn and dusk are the 50 minutes either side of sunrise
 * and sunset; daytime turns grey when the sky is overcast, foggy or wet.
 */
export function skyFor(nowIso: string, sunrise: string, sunset: string, cloudy: boolean): Sky {
  const n = minutes(nowIso), up = minutes(sunrise), down = minutes(sunset);
  if (Math.abs(n - up) <= 50) return "dawn";
  if (Math.abs(n - down) <= 50) return "dusk";
  if (n > up && n < down) return cloudy ? "overcast" : "day";
  return "night";
}

export const SKIES: Sky[] = ["night", "dawn", "day", "overcast", "dusk"];
