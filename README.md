# Vaibhav's Ekadashi Agent

A peaceful, premium web application that ensures devotees never miss an Ekadashi reminder.

## Features

- Krishna-inspired landing page with live Ekadashi countdown
- Interactive diya with warm glow on hover
- Optional soft flute ambience (Web Audio — no files needed)
- Email subscription with automatic calendar invitations (.ics)
- Reminder emails one day before each Ekadashi at 5:00 PM
- Subscription logic: same-day Ekadashi before 11 AM included; after 11 AM starts from next
- Responsive across mobile, tablet, and desktop

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | API key from [Resend](https://resend.com) for sending emails |
| `RESEND_FROM_EMAIL` | Verified sender address |
| `CRON_SECRET` | Bearer token to protect `/api/reminders` |
| `EKADASHI_LAT` / `EKADASHI_LON` / `EKADASHI_TZ_OFFSET` | Location for calculations (default: Delhi IST) |

Without `RESEND_API_KEY`, subscriptions are saved locally but emails are not sent.

## Reminder Cron

`GET /api/reminders` processes pending reminders. On Vercel, this runs hourly via `vercel.json`. For other hosts, schedule a cron job and pass:

```
Authorization: Bearer <CRON_SECRET>
```

## Data

Subscribers are stored in `data/subscribers.json` (gitignored).

## Stack

- Next.js 15 (App Router)
- Tailwind CSS 4
- Resend (email)
- Custom Vedic tithi calculator (no external ephemeris dependency)
