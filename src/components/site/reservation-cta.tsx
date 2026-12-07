import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteContent, images } from "@/lib/config/content";
import type { CafeSettings } from "@/lib/types";

export function ReservationCta({ settings }: { settings: CafeSettings }) {
  return (
    <section className="bg-ink text-cream">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[320px] lg:min-h-[640px]">
          <Image
            src={images.tableSetting}
            alt="A table set for dinner at Café Pink"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
          <div className="absolute bottom-7 left-7 hidden items-center gap-3 text-[8px] uppercase tracking-[0.28em] text-cream/70 lg:flex">
            <span className="size-1 rounded-full bg-blush" />
            The back room, 8 pm
          </div>
        </div>

        <div className="flex items-center px-6 py-20 sm:px-12 lg:px-16 lg:py-28 xl:px-24">
          <div className="max-w-md">
            <div className="flex items-center gap-3.5">
              <span className="h-px w-8 bg-gold/60" aria-hidden />
              <p className="eyebrow text-cream/45">{siteContent.reservationCta.kicker}</p>
            </div>
            <h2 className="display mt-6 text-[clamp(2.5rem,4.6vw,4rem)] text-cream">
              Your table is
              <br />
              <em className="italic text-blush">waiting.</em>
            </h2>
            <p className="mt-7 text-[13.5px] leading-[1.95] text-cream/55">
              {siteContent.reservationCta.description}
            </p>
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center">
              <Button asChild variant="light" size="lg">
                <Link href="/reserve">
                  Reserve a table
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
              </Button>
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.2em] text-cream/60 transition-colors hover:text-cream"
              >
                <Phone className="size-3.5" strokeWidth={1.4} />
                {settings.phone}
              </a>
            </div>
            <p className="mt-10 border-t border-cream/10 pt-6 text-[11px] leading-[1.9] text-cream/35">
              {siteContent.reservationCta.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
