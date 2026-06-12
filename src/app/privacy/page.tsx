import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `Privacy Policy — ${APP_NAME}`,
  description: "How Vaibhav's Ekadashi Agent collects, uses, and protects your email address.",
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-sm text-cream-muted/70">Last updated: 11 June 2026</p>
        </header>

        <article className="space-y-6 text-sm sm:text-base text-cream-muted/90 leading-relaxed">
          <section>
            <h2 className="font-display text-xl text-cream mb-2">Overview</h2>
            <p>
              {APP_NAME} (&ldquo;the Service&rdquo;) is a personal devotional assistant
              operated by Vaibhav Sharma. It sends Google Calendar invites and email
              reminders before Ekadashi observances. This policy explains what
              information we collect and how we use it.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Information we collect</h2>
            <p className="mb-3">When you subscribe, we collect:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-cream">Email address</strong> — to send calendar
                invites and reminder emails
              </li>
              <li>
                <strong className="text-cream">Subscription date</strong> — to schedule
                reminders correctly
              </li>
              <li>
                <strong className="text-cream">Reminder history</strong> — which Ekadashi
                invites have already been sent
              </li>
            </ul>
            <p className="mt-3">
              We do not collect passwords, payment information, or your Google account
              credentials. Subscribers are not required to sign in with Google.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">How we use your information</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Send Google Calendar invites for upcoming Ekadashi dates</li>
              <li>Send welcome and reminder emails from our Gmail account</li>
              <li>Track which reminders have been sent to avoid duplicates</li>
              <li>Process unsubscribe requests and cancel scheduled calendar events</li>
            </ul>
            <p className="mt-3">
              We do not sell, rent, or share your email address with third parties for
              marketing purposes.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Third-party services</h2>
            <p className="mb-3">The Service uses:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-cream">Google Calendar &amp; Gmail APIs</strong> —
                to create calendar events and send emails on your behalf as an attendee
              </li>
              <li>
                <strong className="text-cream">Vercel</strong> — to host the website
              </li>
              <li>
                <strong className="text-cream">Upstash Redis</strong> — to store
                subscriber email addresses securely
              </li>
            </ul>
            <p className="mt-3">
              These providers process data only as needed to operate the Service. Google&apos;s
              privacy policy applies to calendar invites and emails delivered through Google
              services.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Data retention</h2>
            <p>
              We retain your email and subscription data while you remain subscribed. When
              you unsubscribe, your email is marked as inactive and we stop sending
              reminders. You may request deletion of your data by contacting us.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Your choices</h2>
            <p>
              You can unsubscribe at any time using the unsubscribe field on the home page.
              This stops future reminders and cancels stored calendar events associated with
              your subscription.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-cream mb-2">Contact</h2>
            <p>
              For privacy questions or data deletion requests, contact:{" "}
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
            <Link href="/terms" className="hover:text-cream-muted/60 transition-colors">
              Terms
            </Link>
            {" · "}
            Sent with devotion by Vaibhav&apos;s Personal Agent
          </p>
        </footer>
      </main>
    </div>
  );
}
