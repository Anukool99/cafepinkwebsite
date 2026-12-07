import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteContent, images } from "@/lib/config/content";

export function Hero() {
  return (
    <section id="top" className="relative min-h-[94svh] overflow-hidden bg-espresso">
      <Image
        src={images.hero}
        alt="Sunlit café interior with marble tables and warm timber"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/55 to-espresso/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/10 to-espresso/30" />

      <div className="shell relative flex min-h-[94svh] flex-col justify-end pb-9 pt-32 sm:pb-12">
        <div className="max-w-4xl">
          <p className="eyebrow animate-fade-up text-cream/55 [animation-delay:100ms]">
            {siteContent.hero.kicker}
          </p>
          <h1 className="display animate-fade-up mt-5 text-[clamp(3.2rem,8.4vw,7.2rem)] text-cream [animation-delay:200ms] sm:mt-7">
            {siteContent.hero.titleTop}
            <br />
            <span className="italic text-blush">{siteContent.hero.titleAccent}</span>
          </h1>
          <div className="mt-7 flex flex-col gap-8 sm:mt-9 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-sm animate-fade-up text-[14px] leading-relaxed text-cream/70 [animation-delay:350ms] sm:text-[15px]">
              {siteContent.hero.description}
            </p>
            <div className="flex animate-fade-up flex-wrap items-center gap-6 [animation-delay:450ms]">
              <Button asChild size="lg" variant="light">
                <Link href="/reserve">
                  Reserve a table
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
              </Button>
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2.5 border-b border-cream/30 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-cream/85 transition-colors hover:border-cream hover:text-cream"
              >
                Explore our menu
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex animate-fade-in items-center justify-between border-t border-cream/15 pt-5 text-[9px] uppercase tracking-[0.24em] text-cream/45 [animation-delay:600ms] sm:text-[10px]">
          <span>Indiranagar · Bengaluru</span>
          <span className="hidden sm:block">{siteContent.hero.footnote}</span>
          <span className="flex items-center gap-2">
            Scroll
            <span className="inline-block h-4 w-px animate-pulse bg-cream/40" />
          </span>
        </div>
      </div>
    </section>
  );
}
