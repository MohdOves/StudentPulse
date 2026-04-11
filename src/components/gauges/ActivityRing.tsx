type ActivityRingProps = {
  current: number;
  goal: number;
  accent?: string;
};

export function ActivityRing({
  current,
  goal,
  accent = "var(--accent-green)",
}: ActivityRingProps) {
  const p = Math.min(1, current / goal);
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - p);

  return (
    <svg width="140" height="140" viewBox="0 0 140 140" className="mx-auto">
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke="rgba(90,112,144,0.25)"
        strokeWidth="10"
      />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke={accent}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 70 70)"
        style={{ filter: "drop-shadow(0 0 8px rgba(0,227,150,0.35))" }}
      />
      <text
        x="70"
        y="64"
        textAnchor="middle"
        className="font-data fill-[var(--text-primary)] text-3xl font-semibold"
      >
        {Math.round(current)}
      </text>
      <text
        x="70"
        y="86"
        textAnchor="middle"
        className="font-heading fill-[var(--text-muted)] text-[9px] tracking-widest uppercase"
      >
        MIN
      </text>
    </svg>
  );
}
