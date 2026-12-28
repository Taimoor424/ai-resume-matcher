import type { CSSProperties } from "react";

export function ScoreRing({ score }: { score: number }) {
  const value = Math.min(100, Math.max(0, score));
  const circle = { cx: 60, cy: 60, r: 52, fill: "none", strokeWidth: 9 };

  return (
    <div className="relative size-40 shrink-0" role="img" aria-label={`Match score: ${value}%`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle {...circle} className="stroke-accent-soft" />
        {value > 0 && (
          <circle
            {...circle}
            pathLength={100}
            strokeDasharray={`${value} 100`}
            strokeLinecap="round"
            className="ring-fill stroke-accent"
            style={{ "--score": value } as CSSProperties}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center" aria-hidden>
        <span className="text-4xl font-semibold tracking-tight">
          {value}
          <span className="text-xl text-muted">%</span>
        </span>
        <span className="text-sm text-muted">match score</span>
      </div>
    </div>
  );
}
