/** India Standard Time helpers — Vercel servers run in UTC, so always use these for user-facing rules. */

const TZ = "Asia/Kolkata";

export function getISTParts(date: Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

export function isSameISTDay(a: Date, b: Date): boolean {
  const pa = getISTParts(a);
  const pb = getISTParts(b);
  return pa.year === pb.year && pa.month === pb.month && pa.day === pb.day;
}

export function isBeforeElevenAMIST(date: Date): boolean {
  const { hour } = getISTParts(date);
  return hour < 11;
}
