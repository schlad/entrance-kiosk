import { press } from "../lib/press";
import { useMemo } from "react";
import type { Weather } from "../lib/openMeteo";
import { compass, darkness, moonPhaseName, skyNow, type Place } from "../lib/astro";
import { SHAPES } from "../lib/stars";
import { clockFmt } from "../lib/time";
import { fmt } from "../lib/weather";

/* The chart is the sky overhead as if lying on your back with your head to the north:
   the horizon is the edge, straight up is the centre, east is on the left. */
const R = 100;
const xy = ({ alt, az }: Place) => {
  const r = ((90 - alt) / 90) * R, a = (az * Math.PI) / 180;
  return [-r * Math.sin(a), -r * Math.cos(a)] as const;
};
const pt = (p: Place) => { const [x, y] = xy(p); return { x, y }; };
const starR = (mag: number) => Math.min(3.2, Math.max(0.7, 2.4 - 0.5 * mag));

interface Label { x: number; y: number; r: number; text: string; cls: string; size: number; must?: boolean }
type Box = [number, number, number, number];
type Anchor = "start" | "end" | "middle";
const hit = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** Puts each name beside its mark where it covers no other mark or name; stars give way if crowded. */
function place(labels: Label[], dots: Box[]) {
  const taken: Box[] = [...dots], out: { x: number; y: number; anchor: Anchor; l: Label }[] = [];
  for (const l of labels) {
    const w = l.text.length * l.size * 0.56, h = l.size, g = l.r + 1.6;
    const tries: [number, number, Anchor, Box][] = [
      [l.x + g, l.y + h * 0.35, "start", [l.x + g, l.y - h / 2, l.x + g + w, l.y + h / 2]],
      [l.x - g, l.y + h * 0.35, "end", [l.x - g - w, l.y - h / 2, l.x - g, l.y + h / 2]],
      [l.x, l.y + g + h * 0.8, "middle", [l.x - w / 2, l.y + g, l.x + w / 2, l.y + g + h]],
      [l.x, l.y - g - h * 0.2, "middle", [l.x - w / 2, l.y - g - h, l.x + w / 2, l.y - g]],
    ];
    const inside = (b: Box) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].every(([x, y]) => Math.hypot(x, y) < R - 1);
    const free = (t: (typeof tries)[number]) => !taken.some((b) => hit(b, t[3]));
    const ok = tries.find((t) => free(t) && inside(t[3])) ?? (l.must ? tries.find(free) ?? tries[0] : null);
    if (!ok) continue;
    taken.push(ok[3]);
    out.push({ x: ok[0], y: ok[1], anchor: ok[2], l });
  }
  return out;
}

function Moon({ at, sun, lit }: { at: Place; sun: Place; lit: number }) {
  const [x, y] = xy(at);
  // the bright side faces the Sun: take a short step from the Moon along the great circle
  // toward the Sun and see which way that step points on the chart
  const rad = Math.PI / 180;
  const v = (p: Place) => [Math.cos(p.alt * rad) * Math.sin(p.az * rad), Math.cos(p.alt * rad) * Math.cos(p.az * rad), Math.sin(p.alt * rad)];
  const mv = v(at), sv = v(sun), dot = mv[0] * sv[0] + mv[1] * sv[1] + mv[2] * sv[2];
  const t = sv.map((c, i) => c - dot * mv[i]), tl = Math.hypot(...t) || 1;
  const q = mv.map((c, i) => c + (0.02 * t[i]) / tl);
  const [sx, sy] = xy({ alt: Math.asin(q[2] / Math.hypot(...q)) / rad, az: Math.atan2(q[0], q[1]) / rad });
  const rot = (Math.atan2(sy - y, sx - x) * 180) / Math.PI;
  const r = 5.5, rx = r * Math.abs(1 - 2 * lit);
  const d = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${rx} ${r} 0 0 ${lit < 0.5 ? 0 : 1} 0 ${-r}z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 5} className="sky-moon-glow" />
      <circle r={r} className="sky-moon-dark" />
      <path d={d} transform={`rotate(${rot})`} className="sky-moon-lit" />
    </g>
  );
}

export default function SkyView({ w, now, onBack }: { w: Weather; now: Date; onBack: () => void }) {
  // positions shift a quarter of a degree a minute: recompute once a minute
  const minute = Math.floor(now.getTime() / 60e3);
  const sky = useMemo(() => skyNow(new Date(minute * 60e3)), [minute]);

  const dark = darkness(sky.sun.alt);
  const day = sky.sun.alt > 0;
  const up = <T extends Place>(xs: T[]) => xs.filter((x) => x.alt > 0);
  const byName = new Map(sky.stars.map((s) => [s.name, s]));
  const planets = up(sky.planets).sort((a, b) => (a.mag ?? 9) - (b.mag ?? 9));
  // the rest, in the order they come up
  const later = sky.planets.filter((p) => p.alt <= 0).sort((a, b) => (a.rise?.getTime() ?? Infinity) - (b.rise?.getTime() ?? Infinity));
  const cc = w.current.cloud_cover;
  const time = (d: Date | null) => (d ? clockFmt.format(d) : "not in the next day");
  const m = sky.moon;

  const dot = (p: Place, r: number): Box => { const [x, y] = xy(p); return [x - r, y - r, x + r, y + r]; };
  const shown = up(sky.stars);
  const labels: Label[] = [
    ...(m.alt > 0 ? [{ ...pt(m), r: 6.5, text: "Moon", cls: "sky-label", size: 4.4, must: true }] : []),
    ...planets.map((p) => ({ ...pt(p), r: 2.6, text: p.name, cls: `sky-label sky-planet-label sky-needs-${p.needs}`, size: p.needs === "eye" ? 5 : 4.2, must: true })),
    ...shown.filter((s) => s.label).map((s) => ({ ...pt(s), r: starR(s.mag!), text: s.name, cls: "sky-label sky-star-label", size: 4.4 })),
    ...SHAPES.filter((s) => byName.get(s.at)!.alt > 5).map((s) => ({ ...pt(byName.get(s.at)!), r: 3, text: s.name, cls: "sky-shape-name", size: 4.2 })),
  ];
  const placed = place(labels, [
    ...shown.map((s) => dot(s, starR(s.mag!) + 0.6)),
    ...planets.map((p) => dot(p, 3.2)),
    ...(m.alt > 0 ? [dot(m, 7)] : []),
    ...(sky.sun.alt > 0 ? [dot(sky.sun, 7)] : []),
  ]);

  return (
    <div className="air-view sky-view">
      <div className="ad-head">
        <button type="button" className="back" {...press(onBack)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          Back
        </button>
        <h1>The sky now</h1>
      </div>

      <div className="sky-main">
        <figure className="sky-chart">
          <svg viewBox="-118 -118 236 236" role="img" aria-label="Map of the sky overhead">
            <defs>
              <clipPath id="dome"><circle r={R} /></clipPath>
              <radialGradient id="domefill">
                <stop offset="0.55" stopColor="var(--dome-top)" />
                <stop offset="1" stopColor="var(--dome-edge)" />
              </radialGradient>
            </defs>
            <circle r={R} fill="url(#domefill)" />
            <circle r={(R * 2) / 3} className="sky-ring" />
            <circle r={R / 3} className="sky-ring" />
            <g clipPath="url(#dome)" className={day ? "sky-faded" : undefined}>
              {SHAPES.map((s) =>
                s.lines.map(([a, b]) => {
                  const p = byName.get(a)!, q = byName.get(b)!;
                  if (p.alt < 0 && q.alt < 0) return null;
                  const [x1, y1] = xy(p), [x2, y2] = xy(q);
                  return <line key={s.name + a + b} x1={x1} y1={y1} x2={x2} y2={y2} className="sky-shape" />;
                }),
              )}
              {up(sky.stars).map((s) => {
                const [x, y] = xy(s);
                return (
                  <g key={s.name}>
                    <circle cx={x} cy={y} r={starR(s.mag!)} className="sky-star" />
                  </g>
                );
              })}
            </g>
            {planets.map((p) => {
              const [x, y] = xy(p);
              return (
                <g key={p.name}>
                  <circle cx={x} cy={y} r={p.needs === "eye" ? 2.6 : 1.6} className={`sky-planet sky-${p.name.toLowerCase()} sky-needs-${p.needs}`} />
                </g>
              );
            })}
            {m.alt > 0 && <Moon at={m} sun={sky.sun} lit={m.lit} />}
            {sky.sun.alt > 0 && (() => {
              const [x, y] = xy(sky.sun);
              return <g><circle cx={x} cy={y} r={14} className="sky-sun-glow" /><circle cx={x} cy={y} r={5.5} className="sky-sun" /></g>;
            })()}
            {placed.map(({ x, y, anchor, l }) => (
              <text key={l.text} x={x} y={y} textAnchor={anchor} className={l.cls} style={{ fontSize: l.size }}>{l.text}</text>
            ))}
            <circle r={R} className="sky-horizon" />
            {[["N", 0, -R - 8], ["E", -R - 8, 0], ["S", 0, R + 8], ["W", R + 8, 0]].map(([l, x, y]) => (
              <text key={l as string} x={x as number} y={(y as number) + 2.5} textAnchor="middle" className="sky-dir">{l}</text>
            ))}
          </svg>
          <figcaption>Lie back with your head to the north: east is on your left.</figcaption>
        </figure>

        <dl className="sky-facts">
          <div>
            <dt>Darkness</dt>
            <dd><b>{dark.name}</b>
              <span>{day ? `Sun ${fmt(sky.sun.alt)}° up, in the ${compass(sky.sun.az)}.` : `Sun ${fmt(-sky.sun.alt)}° below the horizon.`} {dark.note}</span>
            </dd>
          </div>
          <div>
            <dt>Moon</dt>
            <dd><b>{moonPhaseName(m.angle)}, {fmt(m.lit * 100)}% lit</b>
              <span>
                {m.alt > 0 ? `Up in the ${compass(m.az)}, ${fmt(m.alt)}° high. Sets at ${time(m.set)}.` : `Below the horizon. Rises at ${time(m.rise)}.`}
              </span>
            </dd>
          </div>
          <div>
            <dt>Planets</dt>
            <dd>
              <ul className="sky-planets">
                {planets.map((p) => (
                  <li key={p.name}>
                    <b>{p.name}</b> {compass(p.az)}, {fmt(p.alt)}° high{p.set ? `, sets ${time(p.set)}` : ""}
                    {p.needs !== "eye" && <em>{p.needs}</em>}
                  </li>
                ))}
                {later.map((p) => (
                  <li key={p.name} className="later">
                    <b>{p.name}</b> rises {time(p.rise)}{p.riseAz != null ? `, ${compass(p.riseAz)}` : ""}
                    {p.needs !== "eye" && <em>{p.needs}</em>}
                  </li>
                ))}
              </ul>
              {day && planets.some((p) => p.needs === "eye") && <span>Up, but lost in daylight except for Venus at times.</span>}
            </dd>
          </div>
          {cc != null && (
            <div>
              <dt>Clouds</dt>
              <dd><b>{fmt(cc)}% cover</b>
                <span>{cc < 25 ? "A clear view." : cc < 70 ? "Gaps between the clouds." : "Most of the sky is hidden."}</span>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
