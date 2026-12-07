import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MessageCircle,
  Users,
  UtensilsCrossed,
} from "lucide-react";

import { QuickActions } from "@/components/admin/quick-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStore } from "@/lib/data";
import {
  cafeNow,
  formatDateLabel,
  formatTimeLabel,
} from "@/lib/reservations/availability";
import { STATUS_LABELS } from "@/lib/types";
import { isWhatsAppConfigured } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const store = getStore();
  const [reservations, notifications] = await Promise.all([
    store.listReservations(),
    store.listNotifications(),
  ]);

  const now = cafeNow();
  const today = reservations.filter(
    (reservation) => reservation.reservationDate === now.date,
  );
  const upcoming = reservations.filter(
    (reservation) => reservation.reservationDate >= now.date,
  );
  const pending = upcoming.filter((reservation) => reservation.status === "pending");
  const activeToday = today.filter((reservation) =>
    ["pending", "confirmed", "seated"].includes(reservation.status),
  );
  const coversToday = activeToday
    .filter((reservation) => reservation.status !== "cancelled")
    .reduce((sum, reservation) => sum + reservation.partySize, 0);

  const weekEnd = new Date(`${now.date}T12:00:00`);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekEndString = weekEnd.toISOString().slice(0, 10);
  const confirmedThisWeek = upcoming.filter(
    (reservation) =>
      reservation.status === "confirmed" &&
      reservation.reservationDate <= weekEndString,
  ).length;

  const hour = Number(now.time.slice(0, 2));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = [
    {
      label: "Pending requests",
      value: pending.length,
      note: "Awaiting your reply",
      href: "/admin/reservations",
    },
    {
      label: "Covers today",
      value: coversToday,
      note: `${activeToday.length} bookings`,
      href: "/admin/reservations",
    },
    {
      label: "Confirmed this week",
      value: confirmedThisWeek,
      note: "Next seven days",
      href: "/admin/reservations",
    },
    {
      label: "Active menu items",
      value: 0,
      note: "Available to guests",
      href: "/admin/menu",
    },
  ];

  const menuItems = await store.listMenuItems(false);
  stats[3].value = menuItems.filter((item) => item.isAvailable).length;

  const recentNotifications = notifications.slice(0, 6);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 border-b border-espresso/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            Overview · {formatDateLabel(now.date, "EEEE, d MMMM")}
          </p>
          <h1 className="display mt-2 text-[clamp(2rem,3.4vw,2.9rem)]">{greeting}.</h1>
          <p className="mt-2 text-[12.5px] text-clay">
            {pending.length > 0
              ? `${pending.length} request${pending.length === 1 ? "" : "s"} waiting on a reply. ${activeToday.length} bookings on the floor today.`
              : `Nothing waiting on you. ${activeToday.length} bookings on the floor today.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/reserve"
            target="_blank"
            className="inline-flex h-10 items-center gap-2 border border-espresso/15 px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:border-espresso/40"
          >
            Booking page
            <ArrowUpRight className="size-3" strokeWidth={1.5} />
          </Link>
          <Link
            href="/admin/reservations"
            className="inline-flex h-10 items-center gap-2 bg-espresso px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-espresso-soft"
          >
            <CalendarDays className="size-3.5" strokeWidth={1.5} />
            All reservations
          </Link>
        </div>
      </header>

      {!isWhatsAppConfigured() && (
        <div className="flex flex-col gap-2 border border-[#b98a5e]/30 bg-[#b98a5e]/[0.06] px-4 py-3 text-[11.5px] leading-relaxed text-[#7d5735] sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="font-medium">WhatsApp is in log-only mode.</strong> Booking
            confirmations are recorded in the notification log but not sent. Add the
            Cloud API credentials to enable messaging.
          </p>
          <Link
            href="/admin/settings"
            className="shrink-0 text-[9px] uppercase tracking-[0.14em] underline decoration-[#7d5735]/40 underline-offset-4"
          >
            Settings
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-px border border-espresso/10 bg-espresso/10 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group bg-[#f8f5ef] p-5 transition-colors hover:bg-white/70 sm:p-6"
          >
            <p className="text-[9px] uppercase tracking-[0.16em] text-clay">{stat.label}</p>
            <p className="mt-3 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-light leading-none tracking-[-0.03em] text-espresso">
              {stat.value}
            </p>
            <p className="mt-2 text-[10px] text-clay/70">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="border border-espresso/10 bg-[#f8f5ef] lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-espresso/10 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <UtensilsCrossed className="size-3.5 text-terracotta" strokeWidth={1.5} />
              <h2 className="text-[10px] font-medium uppercase tracking-[0.16em] text-espresso">
                Today&apos;s service
              </h2>
            </div>
            <span className="text-[9px] uppercase tracking-[0.14em] text-clay">
              {today.length} bookings
            </span>
          </div>

          {today.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-serif text-xl font-light italic text-espresso/50">
                A quiet room, for now.
              </p>
              <p className="mt-2 text-[11.5px] text-clay">
                No bookings on the books for today.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-espresso/[0.07]">
              {today.map((reservation) => (
                <li
                  key={reservation.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-14 shrink-0 font-serif text-[15px] tabular-nums text-espresso">
                      {formatTimeLabel(reservation.reservationTime)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] text-espresso">
                        {reservation.guestName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-[10px] text-clay">
                        <Users className="size-2.5" strokeWidth={1.5} />
                        {reservation.partySize} guests · {reservation.reference}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <StatusBadge status={reservation.status} />
                    <QuickActions
                      reservationId={reservation.id}
                      status={reservation.status}
                      reference={reservation.reference}
                      compact
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-espresso/10 bg-[#f8f5ef] lg:col-span-5">
          <div className="flex items-center justify-between gap-4 border-b border-espresso/10 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="size-3.5 text-terracotta" strokeWidth={1.5} />
              <h2 className="text-[10px] font-medium uppercase tracking-[0.16em] text-espresso">
                Needs a reply
              </h2>
            </div>
            <Link
              href="/admin/reservations"
              className="text-[9px] uppercase tracking-[0.14em] text-clay transition-colors hover:text-espresso"
            >
              View all
            </Link>
          </div>

          {pending.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-serif text-xl font-light italic text-espresso/50">
                All caught up.
              </p>
              <p className="mt-2 text-[11.5px] text-clay">
                Every request has been answered.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-espresso/[0.07]">
              {pending.slice(0, 5).map((reservation) => (
                <li key={reservation.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] text-espresso">{reservation.guestName}</p>
                      <p className="mt-0.5 text-[10.5px] text-clay">
                        {formatDateLabel(reservation.reservationDate, "EEE d MMM")} ·{" "}
                        {formatTimeLabel(reservation.reservationTime)} ·{" "}
                        {reservation.partySize} guests
                      </p>
                    </div>
                    <span className="shrink-0 font-serif text-[11px] tabular-nums text-clay/60">
                      {reservation.reference.split("-").at(-1)}
                    </span>
                  </div>
                  <div className="mt-3">
                    <QuickActions
                      reservationId={reservation.id}
                      status={reservation.status}
                      reference={reservation.reference}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-espresso/10 bg-[#f8f5ef] lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-espresso/10 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="size-3.5 text-terracotta" strokeWidth={1.5} />
              <h2 className="text-[10px] font-medium uppercase tracking-[0.16em] text-espresso">
                WhatsApp log
              </h2>
            </div>
            <span className="text-[9px] uppercase tracking-[0.14em] text-clay">
              {isWhatsAppConfigured() ? "Live" : "Log only"}
            </span>
          </div>

          {recentNotifications.length === 0 ? (
            <p className="px-5 py-10 text-[11.5px] leading-relaxed text-clay">
              No messages yet. When a booking is requested or confirmed, the WhatsApp
              messages we send (or would send) appear here.
            </p>
          ) : (
            <ul className="divide-y divide-espresso/[0.07]">
              {recentNotifications.map((notification) => (
                <li
                  key={notification.id}
                  className="flex items-center justify-between gap-4 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] text-espresso/85">
                      {notification.template.replaceAll("_", " ")}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] text-clay">
                      {notification.recipient} · {notification.status}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      notification.status === "sent" && "bg-sage",
                      notification.status === "failed" && "bg-[#9c4132]",
                      notification.status === "skipped" && "bg-clay/40",
                    )}
                    title={notification.status}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-espresso/10 bg-espresso p-5 text-cream lg:col-span-5">
          <p className="text-[8px] uppercase tracking-[0.22em] text-cream/35">Housekeeping</p>
          <h2 className="mt-3 font-serif text-[24px] font-light leading-snug">
            Keep the menu honest.
          </h2>
          <p className="mt-2 text-[11.5px] leading-relaxed text-cream/50">
            Sold out of the burrata? Mark it unavailable — guests only ever see what’s
            actually being served.
          </p>
          <Link
            href="/admin/menu"
            className="mt-5 inline-flex items-center gap-2 border-b border-cream/25 pb-1 text-[9px] uppercase tracking-[0.16em] text-cream/75 transition-colors hover:border-cream hover:text-cream"
          >
            Manage the menu
            <ArrowRight className="size-3" strokeWidth={1.5} />
          </Link>
          <div className="mt-6 flex items-center gap-3 border-t border-cream/10 pt-4">
            <div className="flex size-8 items-center justify-center border border-cream/15 text-cream/60">
              <CalendarDays className="size-3.5" strokeWidth={1.5} />
            </div>
            <p className="text-[10px] leading-relaxed text-cream/45">
              Status counts update the moment you change a booking.
            </p>
          </div>
        </section>
      </div>

      <footer className="flex flex-col gap-2 border-t border-espresso/10 pt-4 text-[9px] uppercase tracking-[0.16em] text-clay/60 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {STATUS_LABELS.pending} requests expire from view after their date passes
        </span>
        <span>All times in IST</span>
      </footer>
    </div>
  );
}
