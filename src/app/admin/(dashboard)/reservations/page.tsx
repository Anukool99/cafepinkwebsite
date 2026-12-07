import { ReservationTable } from "@/components/admin/reservation-table";
import { getStore } from "@/lib/data";
import { cafeNow } from "@/lib/reservations/availability";

export const metadata = {
  title: "Reservations",
  robots: { index: false, follow: false },
};

export default async function AdminReservationsPage() {
  const store = getStore();
  const [reservations, settings] = await Promise.all([
    store.listReservations(),
    store.getSettings(),
  ]);
  const today = cafeNow().date;
  const pending = reservations.filter((reservation) => reservation.status === "pending").length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-espresso/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Front of house</p>
          <h1 className="display mt-2 text-[clamp(2rem,3.4vw,2.9rem)]">Reservations.</h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-clay">
            {pending > 0
              ? `${pending} request${pending === 1 ? "" : "s"} still need a reply. Confirming a table sends the guest a WhatsApp.`
              : "Everything is answered. Confirmations are sent over WhatsApp automatically."}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[9px] uppercase tracking-[0.16em] text-clay/60">
            Online bookings up to
          </p>
          <p className="mt-1 font-serif text-[18px] text-espresso">
            {settings.reservation.maxPartySize} guests
          </p>
          <p className="text-[10px] text-clay/70">
            {settings.reservation.advanceBookingDays} days ahead
          </p>
        </div>
      </header>

      <ReservationTable reservations={reservations} today={today} />
    </div>
  );
}
