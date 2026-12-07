import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStore } from "@/lib/data";
import { images } from "@/lib/config/content";
import { formatDateLabel, formatTimeLabel } from "@/lib/reservations/availability";
import { OCCASIONS, STATUS_LABELS } from "@/lib/types";
import { whatsAppLink } from "@/lib/utils";

export const metadata = {
  title: "Your reservation",
  robots: { index: false, follow: false },
};

function maskPhone(phone: string): string {
  return phone.replace(/.(?=.{4})/g, "•");
}

const STEPS = ["Request received", "Personally confirmed", "See you at the café"];

export default async function ReservationStatusPage({
  params,
  searchParams,
}: PageProps<"/reservations/[reference]">) {
  const { reference } = await params;
  const { new: isNew } = await searchParams;
  const store = getStore();
  const [reservation, settings] = await Promise.all([
    store.findReservationByReference(reference),
    store.getSettings(),
  ]);

  if (!reservation) notFound();

  const isPending = reservation.status === "pending";
  const isConfirmed = ["confirmed", "seated", "completed"].includes(reservation.status);
  const isCancelled = ["cancelled", "no_show"].includes(reservation.status);
  const occasion = OCCASIONS.find((entry) => entry.value === reservation.occasion)?.label;

  const activeStep = isCancelled ? 0 : isConfirmed ? 2 : 1;
  const headline =
    reservation.status === "pending"
      ? "Your request is with us."
      : reservation.status === "confirmed"
        ? "Your table is confirmed."
        : reservation.status === "cancelled"
          ? "This reservation was cancelled."
          : reservation.status === "no_show"
            ? "We missed you."
            : reservation.status === "seated"
              ? "You're at the table."
              : "Thank you for joining us.";

  const intro =
    reservation.status === "pending"
      ? "We've sent the details to the café. Nothing is confirmed yet — a person will review the request and reply on WhatsApp shortly."
      : reservation.status === "confirmed"
        ? "We've held your table. Show this reference at the door, or simply give your name."
        : reservation.status === "cancelled"
          ? "If this wasn't expected, message us and we'll help sort it out."
          : reservation.status === "no_show"
            ? "We held the table for fifteen minutes. We'd love to welcome you another time."
            : reservation.status === "seated"
              ? "Settle in. Your server has the details — ask them anything."
              : "We hope it was exactly the afternoon you needed.";

  return (
    <>
      <section className="bg-parchment pb-12 pt-24 sm:pb-16 sm:pt-32">
        <div className="shell">
          <Link
            href="/reserve"
            className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-espresso"
          >
            <ArrowLeft className="size-3" strokeWidth={1.5} />
            Reservations
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={reservation.status} />
                <span className="text-[9px] uppercase tracking-[0.16em] text-clay">
                  Reference {reservation.reference}
                </span>
              </div>
              <h1 className="display mt-5 text-[clamp(2.5rem,5.5vw,4.4rem)]">
                {reservation.status === "pending" && isNew ? (
                  <>
                    Request
                    <br />
                    <em className="italic text-terracotta">received.</em>
                  </>
                ) : (
                  headline
                )}
              </h1>
              <p className="mt-5 max-w-lg text-[14px] leading-[1.8] text-clay">{intro}</p>

              {isPending && (
                <div className="mt-7 max-w-lg border border-[#b98a5e]/35 bg-[#b98a5e]/[0.07] p-4 text-[12px] leading-relaxed text-[#7d5735]">
                  <strong className="font-medium">Please note:</strong> this is not a
                  confirmed booking. We&apos;ll message{" "}
                  {maskPhone(reservation.phone)} on WhatsApp once we&apos;ve checked the
                  kitchen and the room.
                </div>
              )}
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                <Image
                  src={images.interior}
                  alt="The front room at Café Pink"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 30vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="border border-espresso/12 bg-white/45">
              <div className="border-b border-espresso/10 px-5 py-4 sm:px-7">
                <p className="text-[9px] uppercase tracking-[0.2em] text-clay">
                  The details
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-espresso/10 sm:grid-cols-4">
                <Detail icon={CalendarDays} label="Date">
                  {formatDateLabel(reservation.reservationDate, "EEE, d MMM")}
                </Detail>
                <Detail icon={Clock} label="Time">
                  {formatTimeLabel(reservation.reservationTime)}
                </Detail>
                <Detail icon={Users} label="Guests">
                  {reservation.partySize}
                </Detail>
                <Detail icon={Check} label="Status">
                  {STATUS_LABELS[reservation.status]}
                </Detail>
              </dl>
              <div className="space-y-4 px-5 py-5 sm:px-7">
                <div className="flex items-baseline justify-between gap-4 border-b border-espresso/[0.07] pb-3">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-clay">Name</span>
                  <span className="text-right text-[13px] text-espresso">
                    {reservation.guestName}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-espresso/[0.07] pb-3">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-clay">Mobile</span>
                  <span className="text-right text-[13px] text-espresso">
                    {maskPhone(reservation.phone)}
                  </span>
                </div>
                {occasion && (
                  <div className="flex items-baseline justify-between gap-4 border-b border-espresso/[0.07] pb-3">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-clay">
                      Occasion
                    </span>
                    <span className="text-right text-[13px] text-espresso">{occasion}</span>
                  </div>
                )}
                {reservation.specialRequests && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-clay">
                      Special requests
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-espresso/80">
                      {reservation.specialRequests}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="terracotta">
                <a
                  href={whatsAppLink(
                    settings.whatsapp,
                    `Hello ${settings.name}, I have a question about reservation ${reservation.reference} (${formatDateLabel(reservation.reservationDate, "d MMM")} at ${formatTimeLabel(reservation.reservationTime)}, ${reservation.partySize} guests).`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4" strokeWidth={1.5} />
                  Message the café
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={`/api/reservations/${reservation.reference}/calendar`}>
                  <CalendarDays className="size-4" strokeWidth={1.5} />
                  Add to calendar
                </a>
              </Button>
              <Button asChild variant="ghost">
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>
                  <Phone className="size-4" strokeWidth={1.5} />
                  Call us
                </a>
              </Button>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <p className="eyebrow">What happens next</p>
            <ol className="mt-5">
              {STEPS.map((step, index) => {
                const done = index < activeStep;
                const current = index === activeStep && !isCancelled;
                return (
                  <li key={step} className="flex gap-4 border-b border-espresso/10 py-4">
                    <span
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[9px] ${
                        done || current
                          ? "border-sage bg-sage text-cream"
                          : "border-espresso/20 text-clay/60"
                      }`}
                    >
                      {done ? <Check className="size-2.5" strokeWidth={2} /> : index + 1}
                    </span>
                    <div>
                      <p
                        className={`text-[12px] ${
                          done || current ? "text-espresso" : "text-clay/70"
                        }`}
                      >
                        {step}
                      </p>
                      {current && (
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-clay">
                          {isPending
                            ? "The team is reviewing your request."
                            : "We've sent a confirmation on WhatsApp."}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 border border-espresso/10 bg-parchment/60 p-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-espresso">
                Finding us
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-clay">
                {settings.address.line1}, {settings.address.line2}, {settings.address.city}{" "}
                {settings.address.postalCode}.
              </p>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-espresso underline decoration-espresso/25 underline-offset-4"
              >
                Get directions
                <ArrowUpRight className="size-3" strokeWidth={1.5} />
              </a>
            </div>

            <div className="mt-6">
              <Link
                href="/menu"
                className="text-[11px] text-clay underline decoration-clay/30 underline-offset-4 transition-colors hover:text-espresso"
              >
                Have a look at the menu while you wait
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-espresso/10 py-12">
        <div className="shell flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif text-[24px] font-light text-espresso">
              Planning another visit?
            </p>
            <p className="mt-1 text-[12px] text-clay">
              We&apos;re open daily from 8 am. Walk-ins are always welcome at the bar.
            </p>
          </div>
          <Button asChild>
            <Link href="/reserve">
              Book another table
              <ArrowUpRight className="size-4" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-cream px-4 py-4 sm:px-5">
      <dt className="flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.16em] text-clay">
        <Icon className="size-3" strokeWidth={1.5} />
        {label}
      </dt>
      <dd className="mt-1.5 font-serif text-[17px] text-espresso">{children}</dd>
    </div>
  );
}
