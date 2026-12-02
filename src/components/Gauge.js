import { useEffect, useState } from "react";
import { GAUGE_MAX, HIGH_FROM, LOW_BELOW } from "../utils/risk";

const CX = 120;
const CY = 118;
const R = 90;

const point = (frac, r = R) => {
  const a = Math.PI * (1 - frac);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
};
const arc = (f0, f1) => {
  const [x0, y0] = point(f0);
  const [x1, y1] = point(f1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const frac = (p) => Math.min(Math.max(p / GAUGE_MAX, 0), 1);

const GAP = 0.008;
const SEGMENTS = [
  { from: 0, to: frac(LOW_BELOW), color: "var(--low)" },
  { from: frac(LOW_BELOW), to: frac(HIGH_FROM), color: "var(--mod-fill)" },
  { from: frac(HIGH_FROM), to: 1, color: "var(--high)" },
];

const LABELS = [
  { p: 0, text: "0%", edge: true },
  { p: LOW_BELOW, text: "10%" },
  { p: HIGH_FROM, text: "30%" },
  { p: GAUGE_MAX, text: "60%+", edge: true },
];

/** Semicircle dial. `value` is a probability between 0 and 1. */
export default function Gauge({ value, delay = 250 }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setShown(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  const angle = -90 + frac(shown) * 180;

  return (
    <svg
      className="gauge"
      viewBox="0 0 240 150"
      role="img"
      aria-label={`Risk dial pointing at ${Math.round(value * 100)} percent`}
    >
      {SEGMENTS.map((s) => (
        <path
          key={s.color}
          d={arc(s.from + GAP, s.to - GAP)}
          fill="none"
          stroke={s.color}
          strokeWidth="16"
        />
      ))}

      {LABELS.map((l) => {
        const [x, y] = l.edge ? point(frac(l.p)) : point(frac(l.p), R + 17);
        return (
          <text
            key={l.text}
            x={x}
            y={l.edge ? CY + 18 : y + 3}
            textAnchor="middle"
            className="gauge-tick"
          >
            {l.text}
          </text>
        );
      })}

      <g className="gauge-needle" style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${CX}px ${CY}px` }}>
        <path d={`M${CX} ${CY} L${CX} ${CY - R + 16}`} stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r="8" fill="var(--ink)" />
      <circle cx={CX} cy={CY} r="3" fill="var(--surface)" />
    </svg>
  );
}
