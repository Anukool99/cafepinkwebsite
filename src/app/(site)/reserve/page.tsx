import Image from "next/image";
import Link from "next/link";
import { Clock, MessageCircle, Phone, Users, Utensils } from "lucide-react";

import { ReservationForm } from "@/components/site/reservation-form";
import { getStore } from "@/lib/data";
import { images } from "@/lib/config/content";
import {
  addDaysToDateString,
  cafeNow,
  getDayAvailability,
} from "@/lib/reservations/availability";
import { whatsAppLink } from "@/lib/utils";

export const metadata = {
  title: "Reserve a table",
  description:
    "Request a table at Café Pink, Indiranagar. Choose your date, party size and seating time — we confirm every booking personally on WhatsApp.",
};

const notes = [
  {
    icon: Clock,
    title: "Fifteen minutes",
    body: "We hold your table for fifteen minutes past the booking. If the day runs away from you, call and we'll do our best.",
  },
  {
    icon: Users,
    title: "Groups of nine or more",
    body: "Online bookings cover up to eight guests. Message us on WhatsApp and we'll plan a larger table with the kitchen.",
  },
  {
    icon: Utensils,
    title: "Allergies & diets",
    body: "Tell us in the notes and we'll flag it with the kitchen. We can adapt most dishes, and we handle nuts, gluten and dairy.",
  },
];

export default async function ReservePage() {
  const store = getStore();
  const settings = await store.getSettings();
  const today = cafeNow().date;
  const lastDate = addDaysToDateString(today, settings.reservation.advanceBookingDays);

  let initialDate = today;
  const lookahead = await store.listReservations({
    fromDate: today,
    toDate: addDaysToDateString(today, Math.min(settings.reservation.advanceBookingDays, 14)),
  });
  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = addDaysToDateString(today, offset);
    const availability = getDayAvailability({
      date: candidate,
      partySize: 2,
      settings,
      reservations: lookahead.filter(
        (reservation) => reservation.reservationDate === candidate,
      ),
    });
    const hasSpace = availability.slots.some(
      (slot) => slot.status === "available" || slot.status === "limited",
    );
    if (availability.isOpen && hasSpace) {
      initialDate = candidate;
      break;
    }
  }

  const closedWeekdays = settings.hours.filter((entry) => entry.closed).map((entry) => entry.day);

  return (
    <>
      <section className="border-b border-espresso/10 bg-parchment pb-12 pt-24 sm:pb-14 sm:pt-28">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Reservations</p>
              <h1 className="display mt-4 text-[clamp(2.9rem,6vw,5rem)]">
                A table, held
                <br />
                <em className="italic text-terracotta">for you.</em>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="max-w-sm text-[14px] leading-[1.8] text-clay">
                We take bookings up to {settings.reservation.advanceBookingDays} days ahead.
                Every request is read by a person, and confirmed on WhatsApp — usually
                within the hour.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-clay">
                <span className="size-1 rounded-full bg-sage" />
                Open daily · {settings.reservation.specialNotice}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="border border-espresso/12 bg-white/45 p-5 sm:p-8">
              <div className="mb-7 flex items-start justify-between gap-4 border-b border-espresso/10 pb-5">
                <div>
                  <h2 className="font-serif text-[26px] font-light tracking-[-0.02em]">
                    Request a table
                  </h2>
                  <p className="mt-1 text-[11.5px] text-clay">
                    Takes about a minute. No card, no deposit.
                  </p>
                </div>
                <span className="hidden text-[9px] uppercase tracking-[0.16em] text-clay/60 sm:block">
                  Est. 2019
                </span>
              </div>
              <ReservationForm
                maxPartySize={settings.reservation.maxPartySize}
                initialDate={initialDate}
                today={today}
                lastDate={lastDate}
                closedWeekdays={closedWeekdays}
                blockedDates={settings.reservation.blockedDates}
                specialNotice={settings.reservation.specialNotice}
              />
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                <Image
                  src={images.table}
                  alt="A table with coffee at Café Pink"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/45 to-transparent" />
                <p className="absolute bottom-4 left-4 right-4 font-serif text-[17px] italic leading-snug text-cream/90">
                  &ldquo;The best seat in the house is the one by the window, at four
                  o&apos;clock.&rdquo;
                </p>
              </div>

              <div className="mt-8">
                <p className="eyebrow">Good to know</p>
                <dl className="mt-5 space-y-5">
                  {notes.map((note) => (
                    <div key={note.title} className="flex gap-3.5">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center border border-espresso/12 text-terracotta">
                        <note.icon className="size-3.5" strokeWidth={1.4} />
                      </span>
                      <div>
                        <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-espresso">
                          {note.title}
                        </dt>
                        <dd className="mt-1 text-[12px] leading-relaxed text-clay">
                          {note.body}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-8 border-t border-espresso/10 pt-6">
                <p className="eyebrow">Would rather talk?</p>
                <div className="mt-3 flex flex-col gap-2.5">
                  <a
                    href={whatsAppLink(settings.whatsapp, `Hello ${settings.name}, I'd like help with a reservation.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-[13px] text-espresso/80 transition-colors hover:text-terracotta"
                  >
                    <MessageCircle className="size-4" strokeWidth={1.5} />
                    WhatsApp the reservation desk
                  </a>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2.5 text-[13px] text-espresso/80 transition-colors hover:text-terracotta"
                  >
                    <Phone className="size-4" strokeWidth={1.5} />
                    {settings.phone}
                  </a>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-clay/80">
                  Still deciding? Look at{" "}
                  <Link href="/menu" className="underline underline-offset-4 hover:text-espresso">
                    the menu
                  </Link>
                  , or read a little{" "}
                  <Link href="/story" className="underline underline-offset-4 hover:text-espresso">
                    about the café
                  </Link>
                  .
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
