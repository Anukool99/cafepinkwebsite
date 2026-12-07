import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";

import { LogoEmblem } from "@/components/site/logo";
import type { CafeSettings } from "@/lib/types";
import { whatsAppLink } from "@/lib/utils";
import { siteContent } from "@/lib/config/content";
import { formatHoursLines } from "@/lib/hours";

export function Footer({ settings }: { settings: CafeSettings }) {
  const year = new Date().getFullYear();
  const hours = formatHoursLines(settings.hours);

  return (
    <footer className="grain bg-ink text-cream">
      <div className="shell relative z-[2] py-18 lg:py-24">
        <div className="grid gap-14 border-b border-cream/10 pb-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <LogoEmblem name={settings.name} tone="light" className="size-[132px]" />
            <p className="mt-6 text-[8px] uppercase tracking-[0.4em] text-cream/35">
              Café &amp; Kitchen
            </p>
            <p className="mt-5 max-w-xs text-[12.5px] leading-[1.95] text-cream/50">
              {settings.description}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <a
                href={settings.instagramUrl || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/60 transition-colors duration-400 hover:border-gold/60 hover:text-cream"
              >
                <InstagramIcon className="size-4" />
              </a>
              <a
                href={settings.facebookUrl || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/60 transition-colors duration-400 hover:border-gold/60 hover:text-cream"
              >
                <FacebookIcon className="size-4" />
              </a>
              <a
                href={whatsAppLink(settings.whatsapp, `Hello ${settings.name}!`)}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/60 transition-colors duration-400 hover:border-gold/60 hover:text-cream"
              >
                <MessageCircle className="size-4" strokeWidth={1.25} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <p className="text-[8px] font-normal uppercase tracking-[0.3em] text-gold/70">
              Explore
            </p>
            <ul className="mt-6 space-y-3.5">
              {siteContent.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[12.5px] text-cream/60 transition-colors hover:text-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/reserve"
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-cream/60 transition-colors hover:text-cream"
                >
                  Reservations
                  <ArrowUpRight className="size-3" strokeWidth={1.5} />
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[8px] font-normal uppercase tracking-[0.3em] text-gold/70">
              Visit
            </p>
            <address className="mt-6 space-y-1.5 text-[12.5px] not-italic leading-[1.9] text-cream/60">
              <p>{settings.address.line1}</p>
              <p>{settings.address.line2}</p>
              <p>
                {settings.address.city} {settings.address.postalCode}
              </p>
            </address>
            <div className="mt-5 space-y-2">
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="block text-[12.5px] text-cream/60 transition-colors hover:text-cream"
              >
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="block text-[12.5px] text-cream/60 transition-colors hover:text-cream"
              >
                {settings.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[8px] font-normal uppercase tracking-[0.3em] text-gold/70">
              Opening hours
            </p>
            <dl className="mt-6 space-y-3">
              {hours.map((line) => (
                <div
                  key={line.days}
                  className="flex items-baseline justify-between gap-4 border-b border-cream/[0.07] pb-3 text-[11.5px]"
                >
                  <dt className="text-cream/40">{line.days}</dt>
                  <dd className="text-cream/70">{line.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-8 text-[8px] uppercase tracking-[0.24em] text-cream/30 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>Indiranagar, Bengaluru</span>
            <span className="hidden h-3 w-px bg-cream/15 sm:block" />
            <Link href="/admin" className="transition-colors hover:text-cream/70">
              Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h2.6l.4-3h-3v-2c0-.6.4-1 1-1Z" />
    </svg>
  );
}
