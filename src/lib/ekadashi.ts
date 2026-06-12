import { EKADASHI_CONFIG } from "./config";
import { getEkadashiNameForDate, getPaksha, getTithiNumber } from "./astronomy";
import { getISTParts, isBeforeElevenAMIST } from "./timezone";

export interface EkadashiEvent {
  date: Date;
  name: string;
  paksha: string;
}

/** YYYY-MM-DD in IST — use as stable key for tracking invites/reminders. */
export function ekadashiDateKey(date: Date): string {
  const { year, month, day } = getISTParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Convert local IST wall-clock to Date for calculations. */
function istDateAt(hours: number, base: Date): Date {
  const d = new Date(base);
  d.setHours(hours, 0, 0, 0);
  return d;
}

function isEkadashiDay(date: Date): boolean {
  const check = istDateAt(6, date);
  return getTithiNumber(check) === 11;
}

function getEkadashiName(date: Date): { name: string; paksha: string } {
  const check = istDateAt(6, date);
  return {
    name: getEkadashiNameForDate(check),
    paksha: getPaksha(check),
  };
}

/** Scan forward day-by-day to find Ekadashi dates within a range. */
export function findEkadashisBetween(start: Date, end: Date): EkadashiEvent[] {
  const events: EkadashiEvent[] = [];
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);

  while (cursor <= end) {
    if (isEkadashiDay(cursor)) {
      const { name, paksha } = getEkadashiName(cursor);
      const eventDate = new Date(cursor);
      eventDate.setHours(0, 0, 0, 0);
      const last = events[events.length - 1];
      if (!last || last.date.getTime() !== eventDate.getTime()) {
        events.push({ date: eventDate, name, paksha });
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return events;
}

export function getEkadashisForYears(
  fromYear: number,
  yearsAhead: number,
): EkadashiEvent[] {
  const start = new Date(fromYear, 0, 1);
  const end = new Date(fromYear + yearsAhead, 11, 31);
  return findEkadashisBetween(start, end);
}

export function getNextEkadashi(from: Date = new Date()): EkadashiEvent | null {
  const end = new Date(from);
  end.setFullYear(end.getFullYear() + 6);
  const events = findEkadashisBetween(from, end);
  const today = new Date(from);
  today.setHours(0, 0, 0, 0);

  for (const event of events) {
    if (event.date >= today) {
      return event;
    }
  }
  return null;
}

export function isTodayEkadashi(now: Date = new Date()): boolean {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return isEkadashiDay(today);
}

/** Subscription start: first Ekadashi the user should receive reminders for. */
export function getFirstReminderEkadashi(subscribedAt: Date): EkadashiEvent | null {
  const now = new Date(subscribedAt);
  const end = new Date(now);
  end.setFullYear(end.getFullYear() + 6);
  const events = findEkadashisBetween(now, end);

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const onEkadashi = isTodayEkadashi(now);
  const beforeEleven = isBeforeElevenAMIST(now);

  for (const event of events) {
    if (event.date < today) continue;

    if (onEkadashi && event.date.getTime() === today.getTime()) {
      if (beforeEleven) return event;
      continue;
    }

    if (event.date > today || (!onEkadashi && event.date.getTime() === today.getTime())) {
      return event;
    }
  }
  return null;
}

export function getEkadashisFromSubscription(
  subscribedAt: Date,
  yearsAhead = 5,
): EkadashiEvent[] {
  const first = getFirstReminderEkadashi(subscribedAt);
  if (!first) return [];

  const end = new Date(subscribedAt);
  end.setFullYear(end.getFullYear() + yearsAhead);
  const all = findEkadashisBetween(first.date, end);
  return all.filter((e) => e.date >= first.date);
}

/** Reminder fires at 5:00 PM IST on the day before Ekadashi. */
export function getReminderDateForEkadashi(ekadashiDate: Date): Date {
  const { year, month, day } = getISTParts(ekadashiDate);
  // 17:00 IST = 11:30 UTC (IST is UTC+5:30)
  return new Date(Date.UTC(year, month - 1, day - 1, 11, 30, 0, 0));
}

export function formatEkadashiDisplay(event: EkadashiEvent): string {
  return event.date.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

// Re-export config for consumers that need location info
export { EKADASHI_CONFIG };
