import { google } from "googleapis";
import { APP_NAME, REMINDER_MESSAGE } from "../config";
import type { EkadashiEvent } from "../ekadashi";
import { GMAIL_FROM, getOAuth2Client, isGoogleConfigured } from "./client";

function encodeMimeMessage(
  to: string,
  subject: string,
  htmlBody: string,
): string {
  const message = [
    `From: ${GMAIL_FROM}`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    "",
    htmlBody,
  ].join("\r\n");

  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sendHtmlEmail(
  to: string,
  subject: string,
  html: string,
): Promise<{ sent: boolean; reason?: string }> {
  if (!isGoogleConfigured()) {
    return { sent: false, reason: "Google OAuth not configured" };
  }

  try {
    const auth = getOAuth2Client();
    const gmail = google.gmail({ version: "v1", auth });

    await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodeMimeMessage(to, subject, html),
      },
    });

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gmail API error";
    return { sent: false, reason: message };
  }
}

export async function sendWelcomeEmail(
  email: string,
  firstEkadashi: string | null,
): Promise<{ sent: boolean; reason?: string }> {
  return sendHtmlEmail(
    email,
    `Welcome — Your Ekadashi reminders from ${APP_NAME}`,
    `
      <div style="font-family: Georgia, serif; color: #1a1a2e; max-width: 520px; line-height: 1.7;">
        <p>Jai ho Thakur ji ki 🙏</p>
        <p>Thank you for subscribing via ${APP_NAME}.</p>
        <p>A Google Calendar invite for your next Ekadashi${
          firstEkadashi ? ` — <strong>${firstEkadashi}</strong>` : ""
        } has been sent. Please accept it to add it to your calendar.</p>
        <p>Future Ekadashi invites will arrive one day before each observance at 5:00 PM.</p>
        <p style="color: #4a5568;">${REMINDER_MESSAGE.replace(/\n/g, "<br>")}</p>
        <p style="font-size: 12px; color: #718096;">Sent from ${GMAIL_FROM}</p>
      </div>
    `,
  );
}

export async function sendEkadashiReminder(
  email: string,
  event: EkadashiEvent,
): Promise<{ sent: boolean; reason?: string }> {
  return sendHtmlEmail(
    email,
    `Tomorrow is Ekadashi — ${event.name}`,
    `
      <div style="font-family: Georgia, serif; color: #1a1a2e; max-width: 520px; line-height: 1.7;">
        <p>${REMINDER_MESSAGE.replace(/\n/g, "<br>")}</p>
        <p style="font-size: 12px; color: #718096;">Sent from ${GMAIL_FROM}</p>
      </div>
    `,
  );
}
