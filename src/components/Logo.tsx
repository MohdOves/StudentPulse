type LogoProps = {
  className?: string;
  size?: number;
};

export function Logo({ className = "", size = 48 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="sp-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00ffd1" />
          <stop offset="100%" stopColor="#00a896" />
        </linearGradient>
      </defs>
      <path
        fill="none"
        stroke="url(#sp-cyan)"
        strokeWidth="2"
        d="M12 32 L20 32 L26 18 L32 46 L38 24 L44 32 L52 32"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fill="none"
        stroke="url(#sp-cyan)"
        strokeWidth="1.5"
        d="M8 20 L16 12 L28 12 L36 20 L48 20 L56 28 L56 44 L48 52 L36 52 L28 44 L16 44 L8 36 Z"
        opacity="0.9"
      />
    </svg>
  );
}
