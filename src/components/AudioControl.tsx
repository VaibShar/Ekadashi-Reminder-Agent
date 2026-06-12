"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Soft pentatonic flute-like ambience via Web Audio API — no external file needed. */
function createAmbience(ctx: AudioContext): { start: () => void; stop: () => void } {
  const master = ctx.createGain();
  master.gain.value = 0.12;
  master.connect(ctx.destination);

  const oscillators: OscillatorNode[] = [];
  const gains: GainNode[] = [];
  const freqs = [261.63, 293.66, 329.63, 392.0, 440.0];

  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08 + i * 0.02;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(gain);
    gain.connect(master);
    osc.start();
    lfo.start();

    oscillators.push(osc, lfo);
    gains.push(gain);
  });

  let interval: ReturnType<typeof setInterval> | null = null;
  let noteIndex = 0;

  const breathe = () => {
    gains.forEach((g, i) => {
      const target = i === noteIndex % gains.length ? 0.35 : 0.05;
      g.gain.linearRampToValueAtTime(target, ctx.currentTime + 2);
    });
    noteIndex++;
  };

  return {
    start: () => {
      breathe();
      interval = setInterval(breathe, 4000);
    },
    stop: () => {
      if (interval) clearInterval(interval);
      gains.forEach((g) => {
        g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      });
      setTimeout(() => {
        oscillators.forEach((o) => {
          try {
            o.stop();
          } catch {
            /* already stopped */
          }
        });
      }, 600);
    },
  };
}

export function AudioControl() {
  const ctxRef = useRef<AudioContext | null>(null);
  const ambienceRef = useRef<ReturnType<typeof createAmbience> | null>(null);
  const [playing, setPlaying] = useState(true);

  const startAmbience = useCallback(async () => {
    if (ambienceRef.current) return true;

    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    ambienceRef.current = createAmbience(ctx);
    ambienceRef.current.start();
    setPlaying(true);
    return true;
  }, []);

  const stopAmbience = useCallback(() => {
    ambienceRef.current?.stop();
    ambienceRef.current = null;
    setPlaying(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const tryAutoplay = async () => {
      try {
        await startAmbience();
      } catch {
        if (!cancelled) setPlaying(true);
      }
    };

    tryAutoplay();

    // Browsers often block autoplay until the first user gesture
    const resumeOnInteraction = async () => {
      if (ambienceRef.current) return;
      try {
        await startAmbience();
      } catch {
        /* user can still use the mute button */
      }
      window.removeEventListener("pointerdown", resumeOnInteraction);
      window.removeEventListener("keydown", resumeOnInteraction);
    };

    window.addEventListener("pointerdown", resumeOnInteraction);
    window.addEventListener("keydown", resumeOnInteraction);

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", resumeOnInteraction);
      window.removeEventListener("keydown", resumeOnInteraction);
      ambienceRef.current?.stop();
      ctxRef.current?.close();
    };
  }, [startAmbience]);

  const toggle = useCallback(async () => {
    if (playing) {
      stopAmbience();
      return;
    }
    await startAmbience();
  }, [playing, startAmbience, stopAmbience]);

  return (
    <button
      type="button"
      onClick={toggle}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full
        bg-indigo-glow/80 backdrop-blur-md border border-gold/20
        text-cream-muted hover:text-cream hover:border-gold/40
        transition-all duration-300 shadow-lg shadow-black/20"
      aria-label={playing ? "Mute ambience" : "Play ambience"}
      title={playing ? "Mute flute ambience" : "Play soft flute ambience"}
    >
      <span className="text-gold text-lg leading-none">
        {playing ? "🔊" : "🔇"}
      </span>
      <span className="text-xs font-medium tracking-wide hidden sm:inline">
        {playing ? "Ambience on" : "Ambience"}
      </span>
    </button>
  );
}
