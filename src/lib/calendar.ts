import type { EkadashiEvent } from "./ekadashi";
import { REMINDER_MESSAGE } from "./config";

function formatICSDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildEkadashiICS(event: EkadashiEvent, uidSuffix: string): string {
  const start = formatICSDate(event.date);
  const endDate = new Date(event.date);
  endDate.setDate(endDate.getDate() + 1);
  const end = formatICSDate(endDate);
  const uid = `ekadashi-${start}-${uidSuffix}@vaibhav-ekadashi-agent`;
  const summary = escapeICS(event.name);
  const description = escapeICS(REMINDER_MESSAGE);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vaibhav Ekadashi Agent//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatICSDate(new Date())}T000000Z`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "STATUS:CONFIRMED",
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "TRIGGER:-PT7H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Ekadashi tomorrow at 5 PM reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function buildAllEkadashiICS(events: EkadashiEvent[], uidSuffix: string): string {
  const vevents = events.map((event) => {
    const start = formatICSDate(event.date);
    const endDate = new Date(event.date);
    endDate.setDate(endDate.getDate() + 1);
    const end = formatICSDate(endDate);
    const uid = `ekadashi-${start}-${uidSuffix}@vaibhav-ekadashi-agent`;
    const summary = escapeICS(event.name);
    const description = escapeICS(REMINDER_MESSAGE);

    return [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${formatICSDate(new Date())}T000000Z`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      `STATUS:CONFIRMED`,
      `TRANSP:TRANSPARENT`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      "DESCRIPTION:Ekadashi tomorrow",
      "END:VALARM",
      "END:VEVENT",
    ].join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vaibhav Ekadashi Agent//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...vevents,
    "END:VCALENDAR",
  ].join("\r\n");
}
