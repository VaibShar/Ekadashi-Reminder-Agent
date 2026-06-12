"use client";

import { UnsubscribeField } from "./UnsubscribeField";

export function ClientFooter() {
  return (
    <footer className="relative z-10 text-center pb-4 px-5">
      <UnsubscribeField />
      <p className="text-[10px] sm:text-xs text-cream-muted/40 tracking-wide mt-3">
        <a href="/privacy" className="hover:text-cream-muted/60 transition-colors">
          Privacy
        </a>
        {" · "}
        <a href="/terms" className="hover:text-cream-muted/60 transition-colors">
          Terms
        </a>
        {" · "}
        Sent with devotion by Vaibhav&apos;s Personal Agent
      </p>
    </footer>
  );
}
