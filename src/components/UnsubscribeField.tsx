"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export function UnsubscribeField() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/unsubscribe", {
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
      setMessage(data.message ?? "Unsubscribed. You will no longer receive reminders.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Unable to connect. Please try again.");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mt-3">
      <p className="text-[10px] text-cream-muted/50 mb-1.5">Stop reminders</p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          disabled={status === "loading"}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-deep-night/50 border border-gold/10
            text-cream placeholder:text-cream-muted/40 text-xs
            focus:outline-none focus:border-gold/30 disabled:opacity-60"
          aria-label="Email to unsubscribe"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="shrink-0 px-3 py-2 rounded-lg text-xs text-cream-muted
            border border-gold/15 hover:border-gold/30 hover:text-cream
            transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {status === "loading" ? "…" : "Unsubscribe"}
        </button>
      </form>
      {message && (
        <p
          className={`mt-1.5 text-[10px] leading-relaxed ${
            status === "error" ? "text-red-300/80" : "text-cream-muted/60"
          }`}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
