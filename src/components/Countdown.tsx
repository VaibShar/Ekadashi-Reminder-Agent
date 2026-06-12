"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  targetDate: Date;
  ekadashiName: string;
  displayDate: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

type CountdownState = { status: "pending" } | { status: "active"; time: TimeLeft } | { status: "expired" };

function calcTimeLeft(target: Date): TimeLeft | null {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[2.75rem] sm:min-w-[3.25rem]">
      <span className="text-xl sm:text-2xl font-display font-semibold gold-text tabular-nums leading-none">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-cream-muted mt-0.5">
        {label}
      </span>
    </div>
  );
}

const PLACEHOLDER: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

export function Countdown({ targetDate, ekadashiName, displayDate }: CountdownProps) {
  const [state, setState] = useState<CountdownState>({ status: "pending" });

  useEffect(() => {
    const tick = () => {
      const time = calcTimeLeft(targetDate);
      setState(time ? { status: "active", time } : { status: "expired" });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const time = state.status === "active" ? state.time : PLACEHOLDER;

  return (
    <section
      className="rounded-xl border border-gold/15 bg-indigo-glow/40 backdrop-blur-sm px-4 py-3 sm:px-5 sm:py-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="text-center sm:text-left min-w-0">
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold-muted mb-0.5">
            Next Ekadashi
          </p>
          <p className="font-display text-base sm:text-lg text-cream truncate">
            {ekadashiName}
          </p>
          <p className="text-xs text-cream-muted truncate">{displayDate}</p>
        </div>

        {state.status === "expired" ? (
          <p className="text-sm text-gold font-display text-center sm:text-right">
            Ekadashi is upon us 🙏
          </p>
        ) : (
          <div
            className={`flex justify-center sm:justify-end items-center gap-1.5 sm:gap-2 shrink-0${
              state.status === "pending" ? " opacity-50" : ""
            }`}
          >
            <Unit value={time.days} label="Days" />
            <span className="text-gold/30 text-lg font-display pb-3">:</span>
            <Unit value={time.hours} label="Hrs" />
            <span className="text-gold/30 text-lg font-display pb-3">:</span>
            <Unit value={time.minutes} label="Min" />
            <span className="text-gold/30 text-lg font-display pb-3 hidden sm:inline">:</span>
            <div className="hidden sm:block">
              <Unit value={time.seconds} label="Sec" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
