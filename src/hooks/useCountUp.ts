import { useEffect, useState } from "react";

export function useCountUp(
  target: number,
  durationMs = 800,
  decimals = 0
): number {
  const [v, setV] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    let frame = 0;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(target * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  const factor = Math.pow(10, decimals);
  return Math.round(v * factor) / factor;
}
