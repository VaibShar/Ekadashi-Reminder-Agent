import { NextResponse } from "next/server";
import {
  getNextEkadashi,
  formatEkadashiDisplay,
} from "@/lib/ekadashi";

export async function GET() {
  const next = getNextEkadashi();
  if (!next) {
    return NextResponse.json({ error: "No upcoming Ekadashi found" }, { status: 404 });
  }

  return NextResponse.json({
    name: next.name,
    paksha: next.paksha,
    date: next.date.toISOString(),
    display: formatEkadashiDisplay(next),
  });
}
