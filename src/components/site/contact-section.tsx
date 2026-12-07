import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";

import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { siteContent, images } from "@/lib/config/content";
import { formatHoursLines } from "@/lib/hours";
import type { CafeSettings } from "@/lib/types";
import { whatsAppLink } from "@/lib/utils";

export function ContactSection({
  settings,
  showHeading = true,
}: {
  settings: CafeSettings;
  showHeading?: boolean;
}) {
  const hours = formatHoursLines(settings.hours);

  const actions = (
    <div className="flex flex-wrap gap-3">
      <Button asChild variant="outline">
        <a href={settings.mapsUrl} target="_blank" rel="noreferrer">
          <MapPin className="size-4" strokeWidth={1.5} />
          {siteContent.contact.directionsLabel}
        </a>
      </Button>
      <Button asChild variant="terracotta">
        <a
          href={whatsAppLink(
            settings.whatsapp,
            `Hello ${settings.name}, I'd like to ask about a table.`,
          )}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="size-4" strokeWidth={1.5} />
          WhatsApp
        </a>
      </Button>
    </div>
  );

  return (
    <section id="contact" className="bg-cream py-20 sm:py-24 lg:py-32">
      <div className="shell">
        {showHeading ? (
          <SectionHeading
            kicker={siteContent.contact.kicker}
            title={siteContent.contact.title}
            description={siteContent.contact.description}
            action={actions}
          />
        ) : (
          <div className="mb-10 flex justify-end border-b border-espresso/10 pb-6">
            {actions}
          </div>
        )}

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <p className="eyebrow">The address</p>
                <address className="mt-4 space-y-1 text-[15px] not-italic leading-relaxed text-espresso/80">
                  <p>{settings.address.line1}</p>
                  <p>{settings.address.line2}</p>
                  <p>
                    {settings.address.city} {settings.address.postalCode}
                  </p>
                  <p>{settings.address.country}</p>
                </address>
                <div className="mt-5 space-y-2.5">
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2.5 text-[13px] text-clay transition-colors hover:text-espresso"
                  >
                    <Phone className="size-3.5" strokeWidth={1.5} />
                    {settings.phone}
                  </a>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2.5 text-[13px] text-clay transition-colors hover:text-espresso"
                  >
                    <span className="text-[11px]">@</span>
                    {settings.email}
                  </a>
                </div>
              </div>

              <div>
                <p className="eyebrow flex items-center gap-2">
                  <Clock className="size-3" strokeWidth={1.5} />
                  Opening hours
                </p>
                <dl className="mt-4">
                  {hours.map((line) => (
                    <div
                      key={line.days}
                      className="flex items-baseline justify-between gap-6 border-b border-espresso/10 py-2.5 text-[13px]"
                    >
                      <dt className="text-espresso/55">{line.days}</dt>
                      <dd className="text-espresso/85">{line.hours}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-clay">
                  <span className="mt-1.5 inline-block size-1 shrink-0 rounded-full bg-sage" />
                  {settings.announcement}
                </p>
              </div>
            </div>

            <Link
              href="/reserve"
              className="group mt-10 inline-flex items-center gap-2 border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso"
            >
              Reserve a table
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-espresso/10 bg-sand lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <div
                aria-hidden
                className="absolute inset-0 bg-[#e7e0d2]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(51,37,31,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(51,37,31,0.06) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
                <span className="flex size-10 items-center justify-center rounded-full border border-espresso/20 text-terracotta">
                  <MapPin className="size-4" strokeWidth={1.4} />
                </span>
                <p className="font-serif text-[17px] text-espresso/60">
                  {settings.address.line1}
                </p>
                <p className="text-[9px] uppercase tracking-[0.18em] text-clay/60">
                  Loading map…
                </p>
              </div>
              <iframe
                title={`Map showing ${settings.name}`}
                src={settings.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="relative z-10 size-full border-0 bg-[#ece7db] grayscale-[0.25] sepia-[0.12]"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.18em] text-clay">
              <span className="flex items-center gap-2">
                <MapPin className="size-3" strokeWidth={1.5} />
                Indiranagar · 2 min from the metro
              </span>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 transition-colors hover:text-espresso sm:flex"
              >
                Open in maps
                <ArrowUpRight className="size-3" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-6 border-t border-espresso/10 pt-10 sm:grid-cols-3">
          {[
            {
              image: images.exterior,
              title: "By metro",
              body: "Indiranagar station, exit B. Walk two minutes towards 100 Feet Road.",
            },
            {
              image: images.table,
              title: "By car",
              body: "Limited parking in the lane behind the café. Valet on Friday and Saturday.",
            },
            {
              image: images.cafeCounter,
              title: "With a dog",
              body: "The courtyard is dog-friendly, water bowls included. Inside is not, alas.",
            },
          ].map((entry) => (
            <div key={entry.title} className="flex items-start gap-4">
              <div className="relative size-12 shrink-0 overflow-hidden">
                <Image src={entry.image} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-espresso">
                  {entry.title}
                </h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-clay">{entry.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
