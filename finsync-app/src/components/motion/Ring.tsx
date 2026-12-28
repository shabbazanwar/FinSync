const RADIUS = 46;
const LENGTH = 2 * Math.PI * RADIUS;

/** A percentage that draws itself round. */
export function Ring({ pct, label, size = "h-20 w-20" }: { pct: number; label: string; size?: string }) {
  const value = Math.max(0, Math.min(100, pct));
  return (
    <div role="img" aria-label={`${label}: ${Math.round(pct)}%`} className={`relative flex-none ${size}`}>
      <svg aria-hidden viewBox="0 0 112 112" className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={RADIUS} fill="none" stroke="var(--ui-tint)" strokeWidth="10" />
        {value > 0 && (
          <circle cx="56" cy="56" r={RADIUS} fill="none" stroke="var(--brand-blue)" strokeWidth="10" strokeLinecap="round" className="ui-ring"
            strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - value / 100)} style={{ "--ring-length": LENGTH } as React.CSSProperties} />
        )}
      </svg>
      <span aria-hidden className="absolute inset-0 grid place-content-center text-sm font-semibold tabular-nums">{Math.round(pct)}%</span>
    </div>
  );
}
