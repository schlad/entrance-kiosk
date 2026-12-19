import * as A from "astronomy-engine";
import { LAT, LON } from "../config";
import { STARS } from "./stars";

const HERE = new A.Observer(LAT, LON, 150);

export interface Place { alt: number; az: number }
export interface Body extends Place { name: string; mag?: number }
/** How you can see it: the five classical planets by eye, Uranus with binoculars, Neptune with a telescope. */
export type Needs = "eye" | "binoculars" | "telescope";
export interface Planet extends Body { needs: Needs; rise: Date | null; riseAz: number | null; set: Date | null }

const place = (t: A.AstroTime, ra: number, dec: number): Place => {
  const h = A.Horizon(t, HERE, ra, dec, "normal");
  return { alt: h.altitude, az: h.azimuth };
};
const ofBody = (t: A.AstroTime, b: A.Body): Place => {
  const e = A.Equator(b, t, HERE, true, true);
  return place(t, e.ra, e.dec);
};

const PLANETS: [A.Body, Needs][] = [
  [A.Body.Mercury, "eye"], [A.Body.Venus, "eye"], [A.Body.Mars, "eye"], [A.Body.Jupiter, "eye"],
  [A.Body.Saturn, "eye"], [A.Body.Uranus, "binoculars"], [A.Body.Neptune, "telescope"],
];

const POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
export const compass = (az: number) => POINTS[Math.round(az / 45) % 8];

export function darkness(sunAlt: number): { name: string; note: string } {
  if (sunAlt > 0) return { name: "Daylight", note: "The stars are there, hidden by the bright sky." };
  if (sunAlt > -6) return { name: "Twilight", note: "Only the planets and the brightest stars show." };
  if (sunAlt > -12) return { name: "Getting dark", note: "The main star shapes are visible." };
  if (sunAlt > -18) return { name: "Almost fully dark", note: "Most stars are out." };
  return { name: "Fully dark", note: "As many stars as the sky here allows." };
}

export function moonPhaseName(angle: number): string {
  if (angle < 6 || angle >= 354) return "New Moon";
  if (angle < 84) return "Waxing crescent";
  if (angle < 96) return "First quarter";
  if (angle < 174) return "Waxing gibbous";
  if (angle < 186) return "Full Moon";
  if (angle < 264) return "Waning gibbous";
  if (angle < 276) return "Last quarter";
  return "Waning crescent";
}

export interface SkyNow {
  sun: Place;
  moon: Place & { lit: number; angle: number; rise: Date | null; set: Date | null };
  planets: Planet[];
  stars: (Body & { label?: boolean })[];
}

export function skyNow(when: Date): SkyNow {
  const t = A.MakeTime(when);
  const rise = A.SearchRiseSet(A.Body.Moon, HERE, +1, t, 1.2);
  const set = A.SearchRiseSet(A.Body.Moon, HERE, -1, t, 1.2);
  return {
    sun: ofBody(t, A.Body.Sun),
    moon: {
      ...ofBody(t, A.Body.Moon),
      lit: A.Illumination(A.Body.Moon, t).phase_fraction,
      angle: A.MoonPhase(t),
      rise: rise ? rise.date : null,
      set: set ? set.date : null,
    },
    planets: PLANETS.map(([b, needs]) => {
      const r = A.SearchRiseSet(b, HERE, +1, t, 1.2), s = A.SearchRiseSet(b, HERE, -1, t, 1.2);
      return {
        name: b, needs, mag: A.Illumination(b, t).mag, ...ofBody(t, b),
        rise: r ? r.date : null, riseAz: r ? ofBody(r, b).az : null, set: s ? s.date : null,
      };
    }),
    stars: STARS.map((s) => ({ name: s.name, mag: s.mag, label: s.label, ...place(t, s.ra, s.dec) })),
  };
}
