import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";

import { Logo } from "@/components/site/logo";
import type { CafeSettings } from "@/lib/types";
import { whatsAppLink } from "@/lib/utils";
import { siteContent } from "@/lib/config/content";
import { formatHoursLines } from "@/lib/hours";

export function Footer({ settings }: { settings: CafeSettings }) {
  const year = new Date().getFullYear();
  const hours = formatHoursLines(settings.hours);

  return (
    <footer className="grain bg-espresso text-cream">
      <div className="shell relative z-[2] py-16 lg:py-20">
        <div className="grid gap-12 border-b border-cream/12 pb-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo name={settings.name} tone="light" />
            <p className="mt-6 max-w-xs text-[13px] leading-relaxed text-cream/55">
              {settings.description}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <a
                href={settings.instagramUrl || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/70 transition-colors hover:border-cream/40 hover:text-cream"
              >
                <InstagramIcon className="size-4" />
              </a>
              <a
                href={settings.facebookUrl || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/70 transition-colors hover:border-cream/40 hover:text-cream"
              >
                <FacebookIcon className="size-4" />
              </a>
              <a
                href={whatsAppLink(settings.whatsapp, `Hello ${settings.name}!`)}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="flex size-9 items-center justify-center border border-cream/15 text-cream/70 transition-colors hover:border-cream/40 hover:text-cream"
              >
                <MessageCircle className="size-4" strokeWidth={1.25} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-cream/35">
              Explore
            </p>
            <ul className="mt-5 space-y-3">
              {siteContent.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[13px] text-cream/65 transition-colors hover:text-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/reserve"
                  className="inline-flex items-center gap-1 text-[13px] text-cream/65 transition-colors hover:text-cream"
                >
                  Reservations
                  <ArrowUpRight className="size-3" strokeWidth={1.5} />
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-cream/35">
              Visit
            </p>
            <address className="mt-5 space-y-1.5 text-[13px] not-italic leading-relaxed text-cream/65">
              <p>{settings.address.line1}</p>
              <p>{settings.address.line2}</p>
              <p>
                {settings.address.city} {settings.address.postalCode}
              </p>
            </address>
            <div className="mt-5 space-y-2">
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="block text-[13px] text-cream/65 transition-colors hover:text-cream"
              >
                {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="block text-[13px] text-cream/65 transition-colors hover:text-cream"
              >
                {settings.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-cream/35">
              Opening hours
            </p>
            <dl className="mt-5 space-y-2.5">
              {hours.map((line) => (
                <div
                  key={line.days}
                  className="flex items-baseline justify-between gap-4 border-b border-cream/[0.06] pb-2.5 text-[12px]"
                >
                  <dt className="text-cream/45">{line.days}</dt>
                  <dd className="text-cream/75">{line.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-7 text-[10px] uppercase tracking-[0.18em] text-cream/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>Indiranagar, Bengaluru</span>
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
