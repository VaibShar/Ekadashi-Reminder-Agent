export function PeacockFeather({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 200"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="feather-stem" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1a7a7a" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0d4f4f" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="feather-eye" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d4a853" stopOpacity="0.5" />
          <stop offset="40%" stopColor="#1a7a7a" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0c0f1a" stopOpacity="0.1" />
        </radialGradient>
      </defs>
      <path
        d="M60 200 Q55 120 60 60 Q62 30 60 10"
        stroke="url(#feather-stem)"
        strokeWidth="2"
        fill="none"
      />
      <ellipse cx="60" cy="50" rx="35" ry="45" fill="url(#feather-eye)" opacity="0.5" />
      <ellipse cx="60" cy="50" rx="12" ry="14" fill="#d4a853" opacity="0.25" />
      <ellipse cx="60" cy="50" rx="5" ry="6" fill="#0d4f4f" opacity="0.4" />
      <path
        d="M25 80 Q40 70 60 65 Q80 70 95 80"
        stroke="#1a7a7a"
        strokeWidth="0.5"
        opacity="0.3"
        fill="none"
      />
      <path
        d="M20 100 Q45 88 60 85 Q75 88 100 100"
        stroke="#1a7a7a"
        strokeWidth="0.5"
        opacity="0.25"
        fill="none"
      />
    </svg>
  );
}
