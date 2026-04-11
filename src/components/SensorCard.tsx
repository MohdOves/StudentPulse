import type { ReactNode } from "react";

type SensorCardProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

export function SensorCard({
  children,
  className = "",
  delayMs = 0,
}: SensorCardProps) {
  return (
    <div
      className={`group rounded-2xl border border-[var(--border-dim)] bg-[var(--bg-card)] p-5 transition-all duration-300 hover:border-[var(--border-glow)] hover:shadow-[0_0_24px_rgba(0,255,209,0.12)] sp-card-animate ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
