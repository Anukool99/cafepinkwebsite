import { NextResponse } from "next/server";

import { getStore } from "@/lib/data";
import {
  addDaysToDateString,
  cafeNow,
  getDayAvailability,
} from "@/lib/reservations/availability";
import { availabilityQuerySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    date: url.searchParams.get("date") ?? "",
    partySize: url.searchParams.get("partySize") ?? "2",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const store = getStore();
  const settings = await store.getSettings();
  const { date, partySize } = parsed.data;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  const reservations = await store.listReservations({ fromDate: date, toDate: date });
  const availability = getDayAvailability({ date, partySize, settings, reservations });

  return NextResponse.json(
    {
      ...availability,
      bookingWindow: {
        today: cafeNow().date,
        lastDate: addDaysToDateString(cafeNow().date, settings.reservation.advanceBookingDays),
      },
      rules: {
        maxPartySize: settings.reservation.maxPartySize,
        minLeadTimeMinutes: settings.reservation.minLeadTimeMinutes,
        specialNotice: settings.reservation.specialNotice,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
