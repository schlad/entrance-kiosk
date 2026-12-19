import type { Kind } from "../lib/weather";

const Cloud = ({ y = 0 }: { y?: number }) => (
  <path transform={`translate(0 ${y})`} d="M18 46h28a10 10 0 0 0 1-19.9A14 14 0 0 0 20.5 24 11 11 0 0 0 18 46z" fill="var(--cloud)" />
);

function Sun({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g fill="var(--sun)" stroke="var(--sun)" strokeWidth={3} strokeLinecap="round">
      <circle cx={cx} cy={cy} r={r} stroke="none" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
        return <line key={i} x1={cx + c * (r + 4)} y1={cy + s * (r + 4)} x2={cx + c * (r + 9)} y2={cy + s * (r + 9)} />;
      })}
    </g>
  );
}

const Moon = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => (
  <path
    d={`M${cx + r * 0.35} ${cy - r}A${r} ${r} 0 1 0 ${cx + r} ${cy + r * 0.35}A${r * 0.8} ${r * 0.8} 0 0 1 ${cx + r * 0.35} ${cy - r}z`}
    fill="var(--moon)"
  />
);

export default function WeatherIcon({ kind, day = true, className }: { kind: Kind; day?: boolean; className?: string }) {
  let body;
  switch (kind) {
    case "clear": body = day ? <Sun cx={32} cy={32} r={13} /> : <Moon cx={32} cy={32} r={16} />; break;
    case "partly": body = <>{day ? <Sun cx={24} cy={22} r={9} /> : <Moon cx={24} cy={22} r={11} />}<Cloud /></>; break;
    case "fog":
      body = (
        <g stroke="var(--cloud)" strokeWidth={4} strokeLinecap="round">
          <line x1={12} y1={24} x2={52} y2={24} /><line x1={8} y1={34} x2={48} y2={34} /><line x1={14} y1={44} x2={54} y2={44} />
        </g>
      ); break;
    case "rain":
      body = (
        <><Cloud y={-7} /><g stroke="var(--rain)" strokeWidth={3.5} strokeLinecap="round">
          <line x1={24} y1={45} x2={21} y2={54} /><line x1={33} y1={45} x2={30} y2={54} /><line x1={42} y1={45} x2={39} y2={54} />
        </g></>
      ); break;
    case "snow":
      body = (
        <><Cloud y={-7} /><g fill="var(--snow)">
          <circle cx={23} cy={49} r={2.8} /><circle cx={32} cy={55} r={2.8} /><circle cx={41} cy={49} r={2.8} />
        </g></>
      ); break;
    case "storm":
      body = <><Cloud y={-7} /><polygon points="35,38 26,51 32,51 28,62 41,46 35,46 39,38" fill="var(--sun)" /></>; break;
    default: body = <Cloud />;
  }
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">{body}</svg>;
}
