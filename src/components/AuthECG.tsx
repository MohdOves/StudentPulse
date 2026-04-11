import { useState } from "react";

type AuthECGProps = {
  size?: number;
  className?: string;
};

/** Hexagon + ECG trace; animates on hover / active. */
export function AuthECG({ size = 120, className = "" }: AuthECGProps) {
  const [active, setActive] = useState(false);

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 120 120" width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id="ecg-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00ffd1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00ffd1" />
          </linearGradient>
        </defs>
        <path
          fill="none"
          stroke="rgba(0,255,209,0.25)"
          strokeWidth="1.5"
          d="M20 60 L35 45 L50 75 L65 35 L80 85 L95 50 L110 60"
        />
        <path
          fill="none"
          stroke="url(#ecg-grad)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-all duration-300 ${
            active ? "drop-shadow-[0_0_12px_rgba(0,255,209,0.6)]" : ""
          }`}
          d={
            active
              ? "M12 60 L28 60 L36 28 L44 92 L52 60 L68 60 L76 20 L84 100 L92 60 L108 60"
              : "M12 60 L108 60"
          }
        />
        <path
          fill="none"
          stroke="#00ffd1"
          strokeWidth="1.2"
          opacity="0.85"
          d="M24 24 L48 12 L72 12 L96 24 L108 48 L108 72 L96 96 L72 108 L48 108 L24 96 L12 72 L12 48 Z"
        />
      </svg>
    </div>
  );
}
