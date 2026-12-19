/**
 * The brightest stars seen from mid-northern latitudes, plus the stars that draw three easy
 * shapes. Positions are J2000 (right ascension in hours, declination in degrees);
 * precession since then moves them well under a degree, invisible at this scale.
 */
export interface Star { name: string; ra: number; dec: number; mag: number; label?: boolean }

const hms = (h: number, m: number, s: number) => h + m / 60 + s / 3600;
const dms = (d: number, m: number) => Math.sign(d || 1) * (Math.abs(d) + m / 60);

export const STARS: Star[] = [
  { name: "Sirius", ra: hms(6, 45, 9), dec: dms(-16, 43), mag: -1.46, label: true },
  { name: "Arcturus", ra: hms(14, 15, 40), dec: dms(19, 11), mag: -0.05, label: true },
  { name: "Vega", ra: hms(18, 36, 56), dec: dms(38, 47), mag: 0.03, label: true },
  { name: "Capella", ra: hms(5, 16, 41), dec: dms(46, 0), mag: 0.08, label: true },
  { name: "Rigel", ra: hms(5, 14, 32), dec: dms(-8, 12), mag: 0.13, label: true },
  { name: "Procyon", ra: hms(7, 39, 18), dec: dms(5, 14), mag: 0.34, label: true },
  { name: "Betelgeuse", ra: hms(5, 55, 10), dec: dms(7, 24), mag: 0.5, label: true },
  { name: "Altair", ra: hms(19, 50, 47), dec: dms(8, 52), mag: 0.77, label: true },
  { name: "Aldebaran", ra: hms(4, 35, 55), dec: dms(16, 31), mag: 0.85, label: true },
  { name: "Spica", ra: hms(13, 25, 12), dec: dms(-11, 10), mag: 0.98, label: true },
  { name: "Antares", ra: hms(16, 29, 24), dec: dms(-26, 26), mag: 1.09, label: true },
  { name: "Pollux", ra: hms(7, 45, 19), dec: dms(28, 2), mag: 1.14, label: true },
  { name: "Fomalhaut", ra: hms(22, 57, 39), dec: dms(-29, 37), mag: 1.16, label: true },
  { name: "Deneb", ra: hms(20, 41, 26), dec: dms(45, 17), mag: 1.25, label: true },
  { name: "Regulus", ra: hms(10, 8, 22), dec: dms(11, 58), mag: 1.35, label: true },
  { name: "Castor", ra: hms(7, 34, 36), dec: dms(31, 53), mag: 1.58 },
  { name: "Polaris", ra: hms(2, 31, 49), dec: dms(89, 16), mag: 1.98, label: true },
  { name: "Pleiades", ra: hms(3, 47, 29), dec: dms(24, 6), mag: 2.87, label: true },
  // Orion
  { name: "Bellatrix", ra: hms(5, 25, 8), dec: dms(6, 21), mag: 1.64 },
  { name: "Alnilam", ra: hms(5, 36, 13), dec: dms(-1, 12), mag: 1.69 },
  { name: "Alnitak", ra: hms(5, 40, 46), dec: dms(-1, 57), mag: 1.74 },
  { name: "Mintaka", ra: hms(5, 32, 0), dec: dms(-0, 18), mag: 2.23 },
  { name: "Saiph", ra: hms(5, 47, 45), dec: dms(-9, 40), mag: 2.06 },
  // Big Dipper
  { name: "Dubhe", ra: hms(11, 3, 44), dec: dms(61, 45), mag: 1.79 },
  { name: "Merak", ra: hms(11, 1, 51), dec: dms(56, 23), mag: 2.37 },
  { name: "Phecda", ra: hms(11, 53, 50), dec: dms(53, 42), mag: 2.44 },
  { name: "Megrez", ra: hms(12, 15, 26), dec: dms(57, 2), mag: 3.31 },
  { name: "Alioth", ra: hms(12, 54, 2), dec: dms(55, 58), mag: 1.77 },
  { name: "Mizar", ra: hms(13, 23, 56), dec: dms(54, 56), mag: 2.27 },
  { name: "Alkaid", ra: hms(13, 47, 32), dec: dms(49, 19), mag: 1.86 },
  // Cassiopeia
  { name: "Caph", ra: hms(0, 9, 11), dec: dms(59, 9), mag: 2.27 },
  { name: "Schedar", ra: hms(0, 40, 30), dec: dms(56, 32), mag: 2.24 },
  { name: "Gamma Cas", ra: hms(0, 56, 43), dec: dms(60, 43), mag: 2.47 },
  { name: "Ruchbah", ra: hms(1, 25, 49), dec: dms(60, 14), mag: 2.68 },
  { name: "Segin", ra: hms(1, 54, 24), dec: dms(63, 40), mag: 3.37 },
];

/** Shapes drawn as thin lines, by star name, with where to put the shape's name. */
export const SHAPES: { name: string; lines: [string, string][]; at: string }[] = [
  {
    name: "Orion", at: "Saiph",
    lines: [["Betelgeuse", "Bellatrix"], ["Bellatrix", "Mintaka"], ["Betelgeuse", "Alnitak"],
      ["Mintaka", "Alnilam"], ["Alnilam", "Alnitak"], ["Alnitak", "Saiph"], ["Mintaka", "Rigel"]],
  },
  {
    name: "Big Dipper", at: "Alkaid",
    lines: [["Dubhe", "Merak"], ["Merak", "Phecda"], ["Phecda", "Megrez"], ["Megrez", "Dubhe"],
      ["Megrez", "Alioth"], ["Alioth", "Mizar"], ["Mizar", "Alkaid"]],
  },
  {
    name: "Cassiopeia", at: "Segin",
    lines: [["Caph", "Schedar"], ["Schedar", "Gamma Cas"], ["Gamma Cas", "Ruchbah"], ["Ruchbah", "Segin"]],
  },
];
