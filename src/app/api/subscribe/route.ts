import { NextResponse } from "next/server";
import { getFirstReminderEkadashi } from "@/lib/ekadashi";
import { addSubscriber, setCalendarEventIds, markReminderSent } from "@/lib/subscribers";
import { sendCalendarInvite } from "@/lib/google/calendar";
import { sendWelcomeEmail } from "@/lib/google/gmail";
import { ekadashiDateKey } from "@/lib/ekadashi";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const { subscriber, isNew, reactivated } = await addSubscriber(email);

    if (!isNew && !reactivated) {
      return NextResponse.json({
        success: true,
        email: subscriber.email,
        alreadySubscribed: true,
        message: "You are already subscribed.",
      });
    }

    const subscribedAt = new Date(subscriber.subscribedAt);
    const firstEkadashi = getFirstReminderEkadashi(subscribedAt);

    if (!firstEkadashi) {
      return NextResponse.json({
        success: true,
        email: subscriber.email,
        note: "Subscribed, but no upcoming Ekadashi found.",
      });
    }

    // Only the next Ekadashi invite — sent immediately on first subscribe
    const calendarResult = await sendCalendarInvite(
      subscriber.email,
      firstEkadashi,
    );

    if (calendarResult.sent && calendarResult.eventId) {
      await setCalendarEventIds(subscriber.email, {
        [calendarResult.dateKey]: calendarResult.eventId,
      });
      await markReminderSent(subscriber.email, calendarResult.dateKey);
    }

    const emailResult = calendarResult.sent
      ? await sendWelcomeEmail(subscriber.email, firstEkadashi.name)
      : { sent: false, reason: calendarResult.reason };

    return NextResponse.json({
      success: true,
      email: subscriber.email,
      firstEkadashi: firstEkadashi.name,
      firstEkadashiDate: ekadashiDateKey(firstEkadashi.date),
      calendarInviteSent: calendarResult.sent,
      emailSent: emailResult.sent,
      note: calendarResult.sent
        ? `Calendar invite sent for ${firstEkadashi.name}. Future invites arrive one day before each Ekadashi at 5 PM.`
        : calendarResult.reason ?? emailResult.reason ?? "Google not configured",
    });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
