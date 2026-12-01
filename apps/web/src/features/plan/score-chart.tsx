"use client";

import { usePrefs } from "@/components/providers/prefs-provider";

/** Model test scores over time against the target line (PLN-04). Plain SVG, one scale for marks and labels. */
export function ScoreChart({ points, target }: { points: { label: string; score: number }[]; target: number }) {
  const { fmt } = usePrefs();
  const w = 640;
  const h = 220;
  const pad = { l: 34, r: 12, t: 12, b: 26 };
  const min = 50;
  const max = 100;
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / (points.length - 1);
  const y = (v: number) => pad.t + ((max - v) * (h - pad.t - pad.b)) / (max - min);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.score)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="score trend">
      {[50, 60, 70, 80, 90, 100].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} className="stroke-border" strokeWidth={1} />
          <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
            {fmt.num(v)}
          </text>
        </g>
      ))}
      <line x1={pad.l} x2={w - pad.r} y1={y(target)} y2={y(target)} className="stroke-marigold" strokeWidth={2} strokeDasharray="6 5" />
      <path d={path} fill="none" className="stroke-primary" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.score)} r={5} className="fill-card stroke-primary" strokeWidth={2.5} />
          <text x={x(i)} y={h - 6} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {fmt.date(p.label, { day: "numeric", month: "short" })}
          </text>
        </g>
      ))}
    </svg>
  );
}
