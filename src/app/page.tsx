import { getNextEkadashi, formatEkadashiDisplay } from "@/lib/ekadashi";
import { Countdown } from "@/components/Countdown";
import { SubscribeForm } from "@/components/SubscribeForm";
import { Diya } from "@/components/Diya";
import { AudioControl } from "@/components/AudioControl";
import { PeacockFeather } from "@/components/PeacockFeather";
import { UnsubscribeField } from "@/components/UnsubscribeField";

export default function Home() {
  const nextEkadashi = getNextEkadashi();

  return (
    <div className="h-dvh temple-light peacock-pattern relative overflow-hidden flex flex-col">
      <PeacockFeather
        className="absolute -top-10 -right-16 w-40 h-64 opacity-15 pointer-events-none rotate-12"
      />
      <PeacockFeather
        className="absolute bottom-20 -left-16 w-32 h-52 opacity-10 pointer-events-none -rotate-45"
      />

      <main className="relative z-10 flex-1 flex flex-col justify-center max-w-xl mx-auto w-full px-5 sm:px-6 py-6">
        <header className="text-center mb-5 sm:mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold/20 bg-indigo-glow/50 backdrop-blur-sm mb-4">
            <span className="text-gold text-xs">🙏</span>
            <span className="text-[11px] sm:text-xs tracking-wide text-cream-muted">
              Vaibhav&apos;s Personal Devotional Assistant
            </span>
          </div>

          <blockquote
            className="shloka-block font-devanagari text-sm sm:text-base
              text-gold-soft/90 leading-[1.75] max-w-md mx-auto mb-4"
            lang="sa"
          >
            <p>ॐ कृष्णाय वासुदेवाय हरये परमात्मने ।</p>
            <p>प्रणतः क्लेशनाशाय गोविंदाय नमो नमः ॥</p>
          </blockquote>

          <h1 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold leading-tight mb-3">
            <span className="gold-text">Never Miss </span>
            <span className="text-cream">Ekadashi Again</span>
          </h1>

          <p className="text-sm text-cream-muted/80 leading-relaxed">
            Enter your email — reminders &amp; calendar invites, automatically.
          </p>
        </header>

        <section className="mb-4 sm:mb-5">
          <SubscribeForm />
        </section>

        {nextEkadashi && (
          <section>
            <Countdown
              targetDate={nextEkadashi.date}
              ekadashiName={nextEkadashi.name}
              displayDate={formatEkadashiDisplay(nextEkadashi)}
            />
          </section>
        )}
      </main>

      <footer className="relative z-10 text-center pb-4 px-5">
        <UnsubscribeField />
        <p className="text-[10px] sm:text-xs text-cream-muted/40 tracking-wide mt-3">
          Sent with devotion by Vaibhav&apos;s Personal Agent
        </p>
      </footer>

      <Diya />
      <AudioControl />
    </div>
  );
}
