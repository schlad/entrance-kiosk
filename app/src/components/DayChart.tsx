import { useEffect, useState } from "react";
import type { Weather } from "../lib/openMeteo";
import { hhmm, hourIndex, weekday } from "../lib/time";
import { falling, fmt } from "../lib/weather";
import { useSize } from "./useSize";

const HOURS = 24;

/**
 * The next 24 hours, or one whole day if `date` is given: temperature as a line,
 * chance of rain as bars below, night shaded.
 */
export default function DayChart({ w, nowIso, date }: { w: Weather; nowIso: string; date?: string | null }) {
  const [ref, { w: W, h: H }] = useSize<HTMLDivElement>();
  const [pick, setPick] = useState<number | null>(null);

  useEffect(() => {
    if (pick == null) return;
    const t = setTimeout(() => setPick(null), 6000);
    return () => clearTimeout(t);
  }, [pick]);

  const h = w.hourly;
  const s = date ? h.time.findIndex((t) => t.startsWith(date)) : hourIndex(h.time, nowIso);
  // a day has 23 or 25 hours when the clocks change
  const n = date ? h.time.filter((t) => t.startsWith(date)).length : Math.min(HOURS, h.time.length - s);
  const T = h.temperature_2m.slice(s, s + n), P = h.precipitation_probability.slice(s, s + n);
  const tm = h.time.slice(s, s + n), day = h.is_day.slice(s, s + n);
  const today = nowIso.slice(0, 10);
  const when = (i: number) => hhmm(tm[i]) + (!date && tm[i].slice(0, 10) !== today ? " tomorrow" : "");

  const iMax = T.indexOf(Math.max(...T)), iMin = T.indexOf(Math.min(...T));
  // the forecast can draw a shower at a few percent: say so, since the day's icon shows it
  const codes = h.weather_code.slice(s, s + n), iWet = codes.findIndex((c) => falling(c) != null);
  const unlikely = Math.max(...P) < 10, dry = unlikely && iWet < 0;
  const heading = `${date ? `${weekday(date)}: high` : "High"} of ${fmt(T[iMax])}° at ${when(iMax)}, low of ${fmt(T[iMin])}° at ${when(iMin)}` +
    (dry ? ", no rain or snow expected" : unlikely ? `, slight chance of ${falling(codes[iWet])} around ${when(iWet)}` : "");

  // consecutive night hours as one band each
  const nights: [number, number][] = [];
  day.forEach((d, i) => {
    if (d !== 0) return;
    const last = nights[nights.length - 1];
    if (last && last[1] === i) last[1] = i + 1; else nights.push([i, i + 1]);
  });

  let svg = null;
  if (W > 0 && H > 0) {
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const cw = W / Math.max(HOURS, n), X = (i: number) => (i + 0.5) * cw;
    const axis = fs * 1.6;                       // hour labels
    const tTop = fs * 2.4, tBot = (H - axis) * (dry ? 0.8 : 0.54);
    const rTop = tBot + fs * 1.7, rBot = H - axis - 4;
    let lo = Math.min(...T), hi = Math.max(...T);
    if (hi - lo < 4) { const m = (hi + lo) / 2; lo = m - 2; hi = m + 2; }
    const y = (v: number) => tTop + ((hi - v) / (hi - lo)) * (tBot - tTop);
    const pts = T.map((v, i) => `${X(i)},${y(v)}`).join(" ");
    const nowX = (0.5 + Number(nowIso.slice(14, 16)) / 60) * cw;
    const barW = Math.min(cw * 0.56, fs * 1.6);

    svg = (
      <svg width={W} height={H} role="img" aria-label={`Temperature and chance of rain ${date ? `on ${weekday(date)}` : "for the next 24 hours"}. ${heading}.`}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPick(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / cw))));
        }}>
        <defs>
          <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--temp)" stopOpacity={0.35} />
            <stop offset="1" stopColor="var(--temp)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {nights.map(([a, b]) => <rect key={a} x={a * cw} y={0} width={(b - a) * cw} height={H - axis} rx={fs * 0.4} className="night" />)}
        {tm.map((t, i) => i % 3 === 0 && (i > 0 || date) && (
          <text key={t} x={X(i)} y={H - fs * 0.3} textAnchor="middle" className="tick">{hhmm(t)}</text>
        ))}
        <path d={`M${X(0)},${tBot} L${pts} L${X(n - 1)},${tBot}Z`} fill="url(#tempFill)" />
        <polyline points={pts} fill="none" stroke="var(--temp)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        {T.map((v, i) => {
          const key = i === iMax || i === iMin;
          const near = Math.abs(i - iMax) === 1 || Math.abs(i - iMin) === 1;
          if (!key && (i % 3 !== 0 || near)) return null;
          return (
            <g key={i}>
              <circle cx={X(i)} cy={y(v)} r={key ? 6 : 4.5} fill="var(--temp)" className="ring" />
              <text x={X(i)} y={y(v) - fs * 0.7} textAnchor="middle" className={key ? "val key" : "val"}>{fmt(v)}°</text>
            </g>
          );
        })}
        {!dry && <text x={fs * 0.5} y={rTop - fs * 0.6} className="tick">Chance of rain</text>}
        <line x1={0} x2={W} y1={rBot} y2={rBot} className="base" />
        {P.map((p, i) => {
          const bh = Math.max(0, (p / 100) * (rBot - rTop));
          const r = Math.min(4, barW / 2, bh);
          const x = X(i) - barW / 2, top = rBot - bh;
          return (
            <g key={i}>
              {bh > 0 && <path d={`M${x} ${rBot}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + barW - r}Q${x + barW} ${top} ${x + barW} ${top + r}V${rBot}Z`} fill="var(--rain)" />}
              {p >= 30 && i % 3 === 0 && (i > 0 || p <= 60) && <text x={X(i)} y={top - fs * 0.35} textAnchor="middle" className="val small">{fmt(p)}%</text>}
            </g>
          );
        })}
        {!date && <line x1={nowX} x2={nowX} y1={tTop - fs} y2={H - axis} className="now-line" />}
        {!date && <text x={nowX} y={H - fs * 0.3} textAnchor="middle" className="now-label">Now</text>}
        {pick != null && (() => {
          const label = `${hhmm(tm[pick])}   ${fmt(T[pick])}°   rain ${fmt(P[pick])}%`;
          const bw = label.length * fs * 0.55 + fs * 1.6, bx = Math.max(0, Math.min(W - bw, X(pick) - bw / 2));
          return (
            <g className="readout">
              <line x1={X(pick)} x2={X(pick)} y1={0} y2={H - axis} />
              <rect x={bx} y={0} width={bw} height={fs * 2} rx={fs * 0.5} />
              <text x={bx + bw / 2} y={fs * 1.35} textAnchor="middle">{label}</text>
            </g>
          );
        })()}
      </svg>
    );
  }

  return (
    <section className="chart" aria-label={date ? `${weekday(date)}, hour by hour` : "Next 24 hours"}>
      <h2>{heading}</h2>
      <div className="chart-fig" ref={ref}>{svg}</div>
    </section>
  );
}
