import { NextResponse } from "next/server";
import {
  getEkadashisFromSubscription,
  getReminderDateForEkadashi,
} from "@/lib/ekadashi";
import { getActiveSubscribers, markReminderSent } from "@/lib/subscribers";
import { sendEkadashiReminder } from "@/lib/email";
import { getISTParts, isSameISTDay } from "@/lib/timezone";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const { hour: istHour } = getISTParts(now);

  if (istHour < 17) {
    return NextResponse.json({
      skipped: true,
      reason: "Before 5 PM IST — no reminders sent yet",
      istHour,
      timestamp: now.toISOString(),
    });
  }

  const subscribers = await getActiveSubscribers();
  const results: { email: string; ekadashi: string; sent: boolean; reason?: string }[] = [];

  for (const subscriber of subscribers) {
    const subscribedAt = new Date(subscriber.subscribedAt);
    const events = getEkadashisFromSubscription(subscribedAt);

    for (const event of events) {
      const reminderAt = getReminderDateForEkadashi(event.date);
      const key = dateKey(event.date);

      if (subscriber.remindersSent.includes(key)) continue;
      if (!isSameISTDay(now, reminderAt)) continue;

      const result = await sendEkadashiReminder(subscriber.email, event);
      if (result.sent) {
        await markReminderSent(subscriber.email, key);
      }
      results.push({
        email: subscriber.email,
        ekadashi: event.name,
        sent: result.sent,
        reason: result.reason,
      });
    }
  }

  return NextResponse.json({
    processed: results.length,
    results,
    subscriberCount: subscribers.length,
    timestamp: now.toISOString(),
  });
}
