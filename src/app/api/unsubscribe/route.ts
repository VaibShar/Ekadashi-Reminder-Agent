import { NextResponse } from "next/server";
import { unsubscribeEmail } from "@/lib/subscribers";
import { cancelCalendarInvites } from "@/lib/google/calendar";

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

    const result = await unsubscribeEmail(email);

    if (!result.success) {
      return NextResponse.json({ error: result.reason }, { status: 404 });
    }

    if (!result.already && result.calendarEventIds) {
      await cancelCalendarInvites(result.calendarEventIds);
    }

    return NextResponse.json({
      success: true,
      message: result.already
        ? "This email is already unsubscribed."
        : "Unsubscribed. Calendar invites cancelled and reminders stopped.",
    });
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
