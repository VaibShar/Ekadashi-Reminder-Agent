export function FluteDecoration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 60"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="flute-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d4a853" stopOpacity="0" />
          <stop offset="30%" stopColor="#d4a853" stopOpacity="0.4" />
          <stop offset="70%" stopColor="#d4a853" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#d4a853" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M20 35 Q100 25 200 30 Q300 35 380 28"
        stroke="url(#flute-grad)"
        strokeWidth="1.5"
        fill="none"
      />
      {[80, 120, 160, 200, 240, 280, 320].map((x) => (
        <circle
          key={x}
          cx={x}
          cy={30 + Math.sin(x / 40) * 3}
          r="2"
          fill="#d4a853"
          opacity="0.3"
        />
      ))}
    </svg>
  );
}
