"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setMessage("Sending your first calendar invite…");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong.");
        return;
      }

      setStatus("success");
      setMessage(
        data.calendarInviteSent
          ? `Jai ho Thakur ji ki 🙏 Invite sent for ${data.firstEkadashi ?? "your next Ekadashi"}. Future invites arrive one day before at 5 PM.`
          : `Subscribed.${data.note ? ` (${data.note})` : ""}`,
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Unable to connect. Please try again.");
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          disabled={status === "loading" || status === "success"}
          className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-deep-night/60 border border-gold/20
            text-cream placeholder:text-cream-muted/50 text-sm sm:text-base
            focus:outline-none focus:border-gold/50 focus:ring-2 focus:ring-gold/10
            transition-all duration-300 disabled:opacity-60"
          aria-label="Email address for Ekadashi reminders"
        />
        <button
          type="submit"
          disabled={status === "loading" || status === "success"}
          className="shrink-0 px-5 py-3 rounded-xl font-medium text-deep-night text-sm sm:text-base
            bg-gradient-to-r from-gold-soft via-gold to-gold-muted
            hover:brightness-110 active:scale-[0.98]
            transition-all duration-300 shadow-lg shadow-gold/10
            disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {status === "loading"
            ? "Sending invites…"
            : "Get Reminders"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-2.5 text-xs sm:text-sm text-center leading-relaxed ${
            status === "error" ? "text-red-300/90" : "text-cream-muted"
          }`}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
