type SemicircleGaugeProps = {
  value: number;
  max?: number;
  accent: string;
  label: string;
};

export function SemicircleGauge({
  value,
  max = 100,
  accent,
  label,
}: SemicircleGaugeProps) {
  const p = Math.min(1, Math.max(0, value / max));
  const r = 76;
  const cx = 100;
  const cy = 100;
  const start = Math.PI;
  const angle = start - start * p;
  const x = cx + r * Math.cos(angle);
  const y = cy - r * Math.sin(angle);
  const largeArc = p > 0.5 ? 1 : 0;

  const dBg = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const dFg = `M ${cx - r} ${cy} A ${r} ${r} 0 ${largeArc} 1 ${x} ${y}`;

  return (
    <svg viewBox="0 0 200 120" className="w-full max-w-[280px] mx-auto">
      <path
        d={dBg}
        fill="none"
        stroke="rgba(90,112,144,0.35)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d={dFg}
        fill="none"
        stroke={accent}
        strokeWidth="12"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 8px rgba(0,255,209,0.25))" }}
      />
      <text
        x={cx}
        y={cy - 12}
        textAnchor="middle"
        className="font-data fill-[var(--text-primary)] text-2xl font-semibold"
      >
        {Math.round(value)}
      </text>
      <text
        x={cx}
        y={cy + 8}
        textAnchor="middle"
        className="font-heading fill-[var(--accent-amber)] text-xs font-bold tracking-[0.2em]"
      >
        {label}
      </text>
    </svg>
  );
}
