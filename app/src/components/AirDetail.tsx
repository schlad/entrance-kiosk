import { press } from "../lib/press";
import { useEffect, useState } from "react";
import type { Air } from "../lib/openMeteo";
import { AQI_LIMITS, BANDS, band, scalePos, type Measure } from "../lib/air";
import { hhmm, hourIndex } from "../lib/time";
import { fmt } from "../lib/weather";
import { PLACE } from "../config";
import { useSize } from "./useSize";

const POLLUTANTS: { key: Exclude<Measure, "aqi">; name: string; full: string }[] = [
  { key: "pm2_5", name: "PM2.5", full: "Fine particles" },
  { key: "pm10", name: "PM10", full: "Coarse particles" },
  { key: "nitrogen_dioxide", name: "NO₂", full: "Nitrogen dioxide" },
  { key: "ozone", name: "O₃", full: "Ozone" },
];

function Scale({ v, m, ticks = false }: { v: number | null; m: Measure; ticks?: boolean }) {
  return (
    <div className="ad-scale">
      <div className="aq-scale" aria-hidden="true">
        {BANDS.map((x) => <i key={x.name} style={{ background: x.color }} />)}
        {v != null && <em style={{ left: `${scalePos(v, m) * 100}%` }} />}
      </div>
      {ticks && (
        <div className="ad-ticks" aria-hidden="true">
          {AQI_LIMITS.map((t, i) => <span key={t} style={{ left: `${((i + 1) / 6) * 100}%` }}>{t}</span>)}
        </div>
      )}
    </div>
  );
}

const pfmt = (v: number | null) => fmt(v, v != null && v < 10 ? 1 : 0);

export default function AirDetail({ air, nowIso, onBack }: { air: Air; nowIso: string; onBack: () => void }) {
  const c = air.current, info = c.european_aqi == null ? null : BANDS[band(c.european_aqi)];
  return (
    <main className="air-view" aria-label="Air quality details">
      <div className="ad-head">
        <button type="button" className="back" {...press(onBack)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          Back
        </button>
        <h1>Air quality in {PLACE}</h1>
      </div>

      <div className="ad-main">
        <section className="ad-index" aria-label="European air quality index">
          <p className="ad-band">
            {info && <span className="swatch" style={{ background: info.color }} aria-hidden="true" />}
            {info?.name ?? "No reading"}
          </p>
          <p className="ad-value">European index <b>{fmt(c.european_aqi)}</b></p>
          <p className="ad-advice">{info?.advice ?? "No air quality index right now."}</p>
          <Scale v={c.european_aqi} m="aqi" ticks />
          <p className="ad-note">Lower is better. The index follows whichever pollutant is worst right now.</p>
        </section>

        <section className="ad-pols" aria-label="Pollutants">
          {POLLUTANTS.map((p) => {
            const v = c[p.key], pb = v == null ? null : BANDS[band(v, p.key)];
            return (
              <div className="pol" key={p.key}>
                <p className="pol-name">{p.name}<span>{p.full}</span></p>
                <p className="pol-value">{pfmt(v)}<span>µg/m³</span></p>
                <div className="pol-scale">
                  <Scale v={v} m={p.key} />
                  <p className="pol-band">{pb && <span className="swatch" style={{ background: pb.color }} aria-hidden="true" />}{pb?.name ?? "No reading"}</p>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <AirChart air={air} nowIso={nowIso} />

      <p className="ad-source">
        Hourly model estimate for the area from the Copernicus CAMS service, not a sensor at the house. Measured at {hhmm(c.time)}.
      </p>
    </main>
  );
}

/** Next 24 hours of the index, one bar per hour in its band colour. */
function AirChart({ air, nowIso }: { air: Air; nowIso: string }) {
  const [ref, { w: W, h: H }] = useSize<HTMLDivElement>();
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => {
    if (pick == null) return;
    const t = setTimeout(() => setPick(null), 6000);
    return () => clearTimeout(t);
  }, [pick]);

  const h = air.hourly, s = hourIndex(h.time, nowIso), n = Math.min(24, h.time.length - s);
  const V = h.european_aqi.slice(s, s + n), tm = h.time.slice(s, s + n);
  const vals = V.filter((v): v is number => v != null);
  const today = nowIso.slice(0, 10);
  const when = (i: number) => hhmm(tm[i]) + (tm[i].slice(0, 10) !== today ? " tomorrow" : "");

  let heading = "No forecast for the next 24 hours";
  if (vals.length) {
    const mx = Math.max(...vals), iMax = V.indexOf(mx);
    const worst = BANDS[band(mx)].name.toLowerCase();
    const iWorse = V.findIndex((v) => v != null && band(v) >= 2);
    heading = iWorse < 0
      ? `Stays ${worst === "good" ? "good" : "good to fair"} for the next 24 hours, worst at ${when(iMax)}`
      : `Becomes ${BANDS[band(V[iWorse]!)].name.toLowerCase()} at ${when(iWorse)}, worst at ${when(iMax)} (${worst})`;
  }

  let svg = null;
  if (W > 0 && H > 0 && vals.length) {
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const cw = W / 24, X = (i: number) => (i + 0.5) * cw;
    const axis = fs * 1.6, top = fs * 2, base = H - axis - 4;
    const mx = Math.max(60, ...vals);
    const y = (v: number) => base - (v / mx) * (base - top);
    const barW = Math.min(cw - 2, fs * 2.4);
    const iMax = V.indexOf(Math.max(...vals));
    const nowX = (0.5 + Number(nowIso.slice(14, 16)) / 60) * cw;

    svg = (
      <svg width={W} height={H} role="img" aria-label={`European air quality index for the next 24 hours. ${heading}.`}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPick(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / cw))));
        }}>
        {[40, 60].map((t) => t <= mx && (
          <g key={t}>
            <line x1={0} x2={W} y1={y(t)} y2={y(t)} className="guide" />
            <text x={W} y={y(t) - fs * 0.35} textAnchor="end" className="tick">{t === 40 ? "Moderate above 40" : "Poor above 60"}</text>
          </g>
        ))}
        <line x1={0} x2={W} y1={base} y2={base} className="base" />
        {V.map((v, i) => {
          if (v == null) return null;
          const bh = Math.max(2, base - y(v)), r = Math.min(4, barW / 2, bh), x = X(i) - barW / 2, t = base - bh;
          return (
            <g key={i}>
              <path d={`M${x} ${base}V${t + r}Q${x} ${t} ${x + r} ${t}H${x + barW - r}Q${x + barW} ${t} ${x + barW} ${t + r}V${base}Z`}
                fill={BANDS[band(v)].color} />
              {(i % 3 === 0 || i === iMax) && (
                <text x={X(i)} y={t - fs * 0.4} textAnchor="middle" className={i === iMax ? "val key" : "val"}>{fmt(v)}</text>
              )}
            </g>
          );
        })}
        {tm.map((t, i) => i % 3 === 0 && i > 0 && (
          <text key={t} x={X(i)} y={H - fs * 0.3} textAnchor="middle" className="tick">{hhmm(t)}</text>
        ))}
        <line x1={nowX} x2={nowX} y1={top - fs} y2={base} className="now-line" />
        <text x={nowX} y={H - fs * 0.3} textAnchor="middle" className="now-label">Now</text>
        {pick != null && V[pick] != null && (() => {
          const v = V[pick]!, label = `${hhmm(tm[pick])}   index ${fmt(v)}   ${BANDS[band(v)].name}`;
          const bw = label.length * fs * 0.55 + fs * 1.6, bx = Math.max(0, Math.min(W - bw, X(pick) - bw / 2));
          return (
            <g className="readout">
              <line x1={X(pick)} x2={X(pick)} y1={0} y2={base} />
              <rect x={bx} y={0} width={bw} height={fs * 2} rx={fs * 0.5} />
              <text x={bx + bw / 2} y={fs * 1.35} textAnchor="middle">{label}</text>
            </g>
          );
        })()}
      </svg>
    );
  }

  return (
    <section className="chart ad-chart" aria-label="Next 24 hours">
      <h2>{heading}</h2>
      <div className="chart-fig" ref={ref}>{svg}</div>
    </section>
  );
}
