"use client";

import { useRef, useState, useCallback } from "react";

export function Diya() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [intensity, setIntensity] = useState(0.35);

  const updateIntensity = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.3;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    const maxDist = 180;
    const proximity = Math.max(0, 1 - dist / maxDist);
    setIntensity(0.35 + proximity * 0.65);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => updateIntensity(e.clientX, e.clientY),
    [updateIntensity],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updateIntensity(touch.clientX, touch.clientY);
    },
    [updateIntensity],
  );

  const dim = () => setIntensity(0.35);

  const glowSize = 80 + intensity * 120;
  const flameScale = 0.85 + intensity * 0.35;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 left-6 z-40 select-none touch-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={dim}
      onTouchMove={handleTouchMove}
      onTouchEnd={dim}
      aria-hidden="true"
    >
      {/* Ambient glow */}
      <div
        className="absolute rounded-full transition-all duration-500 ease-out pointer-events-none"
        style={{
          width: glowSize,
          height: glowSize,
          left: 20 - glowSize / 2 + 24,
          top: -glowSize / 2 + 10,
          background: `radial-gradient(circle, rgba(240, 160, 80, ${intensity * 0.35}) 0%, rgba(212, 168, 83, ${intensity * 0.12}) 40%, transparent 70%)`,
          filter: "blur(8px)",
        }}
      />

      {/* Diya body */}
      <div className="relative w-16 h-12 sm:w-20 sm:h-14">
        {/* Bowl */}
        <svg
          viewBox="0 0 80 56"
          className="w-full h-full drop-shadow-lg"
          fill="none"
        >
          <defs>
            <linearGradient id="diya-bowl" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B6914" />
              <stop offset="50%" stopColor="#D4A853" />
              <stop offset="100%" stopColor="#6B4E0A" />
            </linearGradient>
            <linearGradient id="diya-oil" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1a2340" />
              <stop offset="100%" stopColor="#0c0f1a" />
            </linearGradient>
          </defs>
          <path
            d="M8 32 C8 20 20 14 40 14 C60 14 72 20 72 32 C72 42 60 48 40 48 C20 48 8 42 8 32 Z"
            fill="url(#diya-bowl)"
          />
          <ellipse cx="40" cy="30" rx="28" ry="8" fill="url(#diya-oil)" opacity="0.6" />
          <path
            d="M6 34 C4 38 6 44 12 46 L68 46 C74 44 76 38 74 34"
            stroke="#B8924A"
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
          />
        </svg>

        {/* Flame */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -top-1 transition-transform duration-300"
          style={{ transform: `translateX(-50%) scale(${flameScale})` }}
        >
          <div className="relative">
            <div
              className="w-3 h-5 sm:w-4 sm:h-6 rounded-full animate-flame"
              style={{
                background: `radial-gradient(ellipse at 50% 80%, #ffc870 ${intensity * 100}%, #f0a050 40%, #e87830 70%, transparent 100%)`,
                filter: `blur(0.5px) brightness(${0.8 + intensity * 0.4})`,
              }}
            />
            <div
              className="absolute inset-0 w-3 h-5 sm:w-4 sm:h-6 rounded-full"
              style={{
                background: `radial-gradient(ellipse at 50% 90%, rgba(255, 200, 112, ${intensity * 0.8}) 0%, transparent 60%)`,
                filter: "blur(4px)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
