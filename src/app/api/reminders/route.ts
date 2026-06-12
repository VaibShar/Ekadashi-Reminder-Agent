import { NextResponse } from "next/server";
import {
  getEkadashisFromSubscription,
  getReminderDateForEkadashi,
  ekadashiDateKey,
} from "@/lib/ekadashi";
import {
  getActiveSubscribers,
  markReminderSent,
  setCalendarEventIds,
} from "@/lib/subscribers";
import { sendCalendarInvite } from "@/lib/google/calendar";
import { sendEkadashiReminder } from "@/lib/google/gmail";
import { getISTParts, isSameISTDay } from "@/lib/timezone";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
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
  const results: {
    email: string;
    ekadashi: string;
    inviteSent: boolean;
    emailSent: boolean;
    reason?: string;
  }[] = [];

  for (const subscriber of subscribers) {
    const subscribedAt = new Date(subscriber.subscribedAt);
    const events = getEkadashisFromSubscription(subscribedAt);
    const existingIds = subscriber.calendarEventIds ?? {};

    for (const event of events) {
      const key = ekadashiDateKey(event.date);
      const reminderAt = getReminderDateForEkadashi(event.date);

      // Skip if invite already sent (including the immediate one on subscribe)
      if (existingIds[key]) continue;
      if (!isSameISTDay(now, reminderAt)) continue;

      const inviteResult = await sendCalendarInvite(subscriber.email, event);
      let emailSent = false;

      if (inviteResult.sent && inviteResult.eventId) {
        await setCalendarEventIds(subscriber.email, {
          [inviteResult.dateKey]: inviteResult.eventId,
        });
        const emailResult = await sendEkadashiReminder(subscriber.email, event);
        emailSent = emailResult.sent;
        await markReminderSent(subscriber.email, key);
      }

      results.push({
        email: subscriber.email,
        ekadashi: event.name,
        inviteSent: inviteResult.sent,
        emailSent,
        reason: inviteResult.reason,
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
