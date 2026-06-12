import { Resend } from "resend";
import { REMINDER_MESSAGE, APP_NAME } from "./config";
import type { EkadashiEvent } from "./ekadashi";
import { buildAllEkadashiICS } from "./calendar";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const fromEmail =
  process.env.RESEND_FROM_EMAIL ?? "Ekadashi Reminders <onboarding@resend.dev>";

export async function sendWelcomeWithCalendar(
  email: string,
  events: EkadashiEvent[],
): Promise<{ sent: boolean; reason?: string }> {
  if (!resend) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const uidSuffix = email.replace(/[^a-z0-9]/gi, "");
  const ics = buildAllEkadashiICS(events, uidSuffix);

  const { error } = await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: `Welcome — Your Ekadashi reminders from ${APP_NAME}`,
    html: `
      <div style="font-family: Georgia, serif; color: #1a1a2e; max-width: 520px; line-height: 1.7;">
        <p>Hare Krishna 🙏</p>
        <p>Thank you for subscribing. You will receive gentle reminders one day before each Ekadashi at 5:00 PM.</p>
        <p>We have attached calendar invitations for your upcoming Ekadashis so they appear in your calendar automatically.</p>
        <p style="color: #4a5568;">${REMINDER_MESSAGE.replace(/\n/g, "<br>")}</p>
      </div>
    `,
    attachments: [
      {
        filename: "ekadashi-calendar.ics",
        content: Buffer.from(ics).toString("base64"),
      },
    ],
  });

  if (error) {
    return { sent: false, reason: error.message };
  }
  return { sent: true };
}

export async function sendEkadashiReminder(
  email: string,
  event: EkadashiEvent,
): Promise<{ sent: boolean; reason?: string }> {
  if (!resend) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const { error } = await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: `Tomorrow is Ekadashi — ${event.name}`,
    html: `
      <div style="font-family: Georgia, serif; color: #1a1a2e; max-width: 520px; line-height: 1.7;">
        <p>${REMINDER_MESSAGE.replace(/\n/g, "<br>")}</p>
      </div>
    `,
  });

  if (error) {
    return { sent: false, reason: error.message };
  }
  return { sent: true };
}
