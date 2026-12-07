import { getStore } from "@/lib/data";
import { fromZonedTime } from "date-fns-tz";
import { CAFE_TIME_ZONE, formatDateLabel, formatTimeLabel } from "@/lib/reservations/availability";
import { formatInTimeZone } from "date-fns-tz";

export const dynamic = "force-dynamic";

function icsDate(date: Date): string {
  return formatInTimeZone(date, "UTC", "yyyyMMdd'T'HHmmss'Z'");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;
  const store = getStore();
  const [reservation, settings] = await Promise.all([
    store.findReservationByReference(reference),
    store.getSettings(),
  ]);

  if (!reservation) {
    return new Response("Reservation not found", { status: 404 });
  }

  const start = fromZonedTime(
    `${reservation.reservationDate}T${reservation.reservationTime}:00`,
    CAFE_TIME_ZONE,
  );
  const end = new Date(
    start.getTime() + settings.reservation.durationMinutes * 60 * 1000,
  );

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cafe Pink//Reservations//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reservation.reference}@cafepink`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:Table at ${settings.name} — ${reservation.partySize} guests`,
    `LOCATION:${settings.address.line1}\\, ${settings.address.line2}\\, ${settings.address.city} ${settings.address.postalCode}`,
    `DESCRIPTION:Reference ${reservation.reference}. ${formatDateLabel(reservation.reservationDate, "EEEE d MMMM")} at ${formatTimeLabel(reservation.reservationTime)}. Status: ${reservation.status}.`,
    "STATUS:" + (reservation.status === "cancelled" || reservation.status === "no_show"
      ? "CANCELLED"
      : reservation.status === "confirmed" || reservation.status === "seated"
        ? "CONFIRMED"
        : "TENTATIVE"),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="cafe-pink-${reservation.reference}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
