type SweepGauge270Props = {
  value: number;
  color: string;
};

/** 270° arc opening downward (like a speedometer). */
export function SweepGauge270({ value, color }: SweepGauge270Props) {
  const p = Math.min(1, Math.max(0, value / 100));
  const r = 92;
  const cx = 120;
  const cy = 118;
  const start = (225 * Math.PI) / 180;
  const sweep = (270 * Math.PI) / 180;
  const current = start + sweep * p;

  const pt = (a: number) => ({
    x: cx + r * Math.cos(a),
    y: cy - r * Math.sin(a),
  });

  const dBg = `M ${pt(start).x} ${pt(start).y} A ${r} ${r} 0 1 1 ${pt(start + sweep).x} ${pt(start + sweep).y}`;
  const dFg = `M ${pt(start).x} ${pt(start).y} A ${r} ${r} 0 ${p > 0.5 ? 1 : 0} 1 ${pt(current).x} ${pt(current).y}`;

  return (
    <svg viewBox="0 0 240 150" className="w-full max-w-md mx-auto">
      <path
        d={dBg}
        fill="none"
        stroke="rgba(90,112,144,0.3)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d={dFg}
        fill="none"
        stroke={color}
        strokeWidth="16"
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 12px ${color}55)` }}
      />
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        className="font-data fill-[var(--text-primary)] text-5xl font-semibold"
        style={{ textShadow: `0 0 24px ${color}66` }}
      >
        {Math.round(value)}
      </text>
      <text
        x={cx}
        y={cy + 22}
        textAnchor="middle"
        className="font-data fill-[var(--text-muted)] text-xs tracking-widest"
      >
        WELLNESS
      </text>
    </svg>
  );
}
