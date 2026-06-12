import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `Terms of Service — ${APP_NAME}`,
  description: "Terms of use for Vaibhav's Ekadashi Agent reminder service.",
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh temple-light peacock-pattern">
      <main className="max-w-2xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gold-soft/80 hover:text-gold transition-colors mb-8"
        >
          ← Back to home
        </Link>

        <header className="mb-8">
          <p className="text-xs tracking-wide text-cream-muted/60 uppercase mb-2">
            {APP_NAME}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold gold-text mb-3">
            Terms of Service
          </h1>
          <p className="text-sm text-cream-muted/70">Last updated: 11 June 2026</p>
        </header>

        <article className="space-y-6 text-sm sm:text-base text-cream-muted/90 leading-relaxed">
          <section>
            <h2 className="font-display text-xl text-cream mb-2">Agreement</h2>
            <p>
              By subscribing to {APP_NAME} (&ldquo;the Service&rdquo;), you agree to these
              Terms of Service. The Service is operated by Vaibhav Sharma as a personal
              devotional assistant to help subscribers remember Ekadashi observances.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">The Service</h2>
            <p className="mb-3">When you subscribe with your email address, the Service:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Sends Google Calendar invites for upcoming Ekadashi dates</li>
              <li>Sends welcome and reminder emails before each Ekadashi</li>
              <li>Schedules future invites one day before each observance at 5:00 PM IST</li>
            </ul>
            <p className="mt-3">
              Ekadashi dates are calculated using astronomical approximations. You should
              consult your local temple, acharya, or panchang if precise timing is important
              for your observance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Eligibility</h2>
            <p>
              You must provide a valid email address you control. By subscribing, you
              confirm that you consent to receive calendar invites and reminder emails at
              that address.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">No warranty</h2>
            <p>
              The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              without warranties of any kind. We do not guarantee that reminders will be
              delivered on time, that Ekadashi dates will match every panchang source, or
              that the Service will be uninterrupted or error-free.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Limitation of liability</h2>
            <p>
              To the fullest extent permitted by law, Vaibhav Sharma and the Service shall
              not be liable for any indirect, incidental, or consequential damages arising
              from your use of the Service, including missed observances or undelivered
              reminders.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Unsubscribe</h2>
            <p>
              You may stop receiving reminders at any time using the unsubscribe field on
              the home page. Unsubscribing cancels future reminders and removes stored
              calendar events associated with your subscription.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Changes</h2>
            <p>
              These terms may be updated from time to time. Continued use of the Service
              after changes are posted constitutes acceptance of the revised terms. The
              &ldquo;Last updated&rdquo; date at the top of this page indicates when terms
              were last revised.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Privacy</h2>
            <p>
              Our collection and use of your information is described in our{" "}
              <Link href="/privacy" className="text-gold-soft hover:text-gold underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Contact</h2>
            <p>
              Questions about these terms? Contact:{" "}
              <a
                href="mailto:vaibhavsharma2013@gmail.com"
                className="text-gold-soft hover:text-gold underline underline-offset-2"
              >
                vaibhavsharma2013@gmail.com
              </a>
            </p>
          </section>
        </article>

        <footer className="mt-12 pt-6 border-t border-gold/10 text-center">
          <p className="text-xs text-cream-muted/40">
            <Link href="/privacy" className="hover:text-cream-muted/60 transition-colors">
              Privacy
            </Link>
            {" · "}
            Sent with devotion by Vaibhav&apos;s Personal Agent
          </p>
        </footer>
      </main>
    </div>
  );
}
