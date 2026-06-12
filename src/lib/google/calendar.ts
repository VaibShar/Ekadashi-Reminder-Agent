import { google } from "googleapis";
import type { EkadashiEvent } from "../ekadashi";
import { ekadashiDateKey } from "../ekadashi";
import { REMINDER_MESSAGE } from "../config";
import {
  getCalendarId,
  getOAuth2Client,
  isGoogleConfigured,
} from "./client";

function endDateKey(startKey: string): string {
  const [y, m, d] = startKey.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

/** Create one Google Calendar invite — Google emails the attendee immediately. */
export async function sendCalendarInvite(
  subscriberEmail: string,
  event: EkadashiEvent,
): Promise<{
  sent: boolean;
  dateKey: string;
  eventId?: string;
  reason?: string;
}> {
  const dateKey = ekadashiDateKey(event.date);

  if (!isGoogleConfigured()) {
    return { sent: false, dateKey, reason: "Google OAuth not configured" };
  }

  const auth = getOAuth2Client();
  const calendar = google.calendar({ version: "v3", auth });

  try {
    const res = await calendar.events.insert({
      calendarId: getCalendarId(),
      sendUpdates: "all",
      requestBody: {
        summary: event.name,
        description: REMINDER_MESSAGE,
        start: { date: dateKey, timeZone: "Asia/Kolkata" },
        end: { date: endDateKey(dateKey), timeZone: "Asia/Kolkata" },
        attendees: [{ email: subscriberEmail }],
        guestsCanModify: false,
        guestsCanInviteOthers: false,
        transparency: "transparent",
      },
    });

    const eventId = res.data.id;
    if (!eventId) {
      return { sent: false, dateKey, reason: `No event ID for ${event.name}` };
    }

    return { sent: true, dateKey, eventId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Calendar API error";
    console.error(`Calendar invite failed for ${event.name}:`, message);
    return { sent: false, dateKey, reason: message };
  }
}

export async function cancelCalendarInvites(
  eventIds: Record<string, string>,
): Promise<{ cancelled: number; failed: number }> {
  if (!isGoogleConfigured() || Object.keys(eventIds).length === 0) {
    return { cancelled: 0, failed: 0 };
  }

  const auth = getOAuth2Client();
  const calendar = google.calendar({ version: "v3", auth });
  let cancelled = 0;
  let failed = 0;

  for (const eventId of Object.values(eventIds)) {
    try {
      await calendar.events.delete({
        calendarId: getCalendarId(),
        eventId,
        sendUpdates: "all",
      });
      cancelled++;
    } catch (err) {
      failed++;
      console.error(`Failed to delete calendar event ${eventId}:`, err);
    }
  }

  return { cancelled, failed };
}
