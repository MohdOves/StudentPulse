import { useEffect, useState } from "react";

export function DigitalClock() {
  const [t, setT] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, "0");
  const h = pad(t.getHours());
  const m = pad(t.getMinutes());
  const s = pad(t.getSeconds());

  return (
    <span
      className="font-data text-lg tracking-[0.2em] text-[var(--accent-cyan)]"
      style={{ textShadow: "0 0 12px rgba(0,255,209,0.35)" }}
    >
      {h}:{m}:{s}
    </span>
  );
}
