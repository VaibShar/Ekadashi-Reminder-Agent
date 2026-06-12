import { NextResponse } from "next/server";
import { getEkadashisFromSubscription } from "@/lib/ekadashi";
import { addSubscriber } from "@/lib/subscribers";
import { sendWelcomeWithCalendar } from "@/lib/email";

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

    const subscriber = await addSubscriber(email);
    const events = getEkadashisFromSubscription(new Date(subscriber.subscribedAt));

    const emailResult = await sendWelcomeWithCalendar(subscriber.email, events);

    return NextResponse.json({
      success: true,
      email: subscriber.email,
      ekadashiCount: events.length,
      firstEkadashi: events[0]?.name ?? null,
      emailSent: emailResult.sent,
      emailNote: emailResult.sent
        ? undefined
        : emailResult.reason ?? "Email service not configured",
    });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
