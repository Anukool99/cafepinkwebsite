import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { LogoEmblem } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { siteContent, images } from "@/lib/config/content";

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-porcelain pb-16 pt-[104px] sm:pt-[120px] lg:pb-24 lg:pt-[132px]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -right-48 -top-40 size-[620px] rounded-full bg-blush/25 blur-[140px]" />
        <div className="absolute -left-40 bottom-0 size-[460px] rounded-full bg-linen/70 blur-[130px]" />
      </div>

      <div className="shell relative">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="flex animate-fade-in items-center gap-5 sm:gap-7">
              <LogoEmblem className="size-[104px] sm:size-[124px]" />
              <div>
                <p className="eyebrow text-[8px]">{siteContent.hero.kicker}</p>
                <p className="mt-3 max-w-[10rem] font-serif text-[14px] italic leading-relaxed text-taupe">
                  Café &amp; kitchen, Indiranagar
                </p>
              </div>
            </div>

            <h1 className="display mt-8 animate-fade-up text-[clamp(3.3rem,7.2vw,6.4rem)] text-ink [animation-delay:120ms]">
              Where the day
              <br />
              <em className="italic text-rose">{siteContent.hero.titleAccent}</em>
            </h1>

            <p className="mt-8 max-w-md animate-fade-up text-[14.5px] leading-[1.95] text-taupe [animation-delay:260ms]">
              {siteContent.hero.description}
            </p>

            <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-8 gap-y-5 [animation-delay:380ms]">
              <Button asChild size="lg" variant="rose">
                <Link href="/reserve">
                  Reserve a table
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
              </Button>
              <Link href="/menu" className="link-elegant group">
                Explore the menu
                <ArrowRight
                  className="size-3.5 transition-transform duration-500 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>

            <dl className="mt-14 grid max-w-lg animate-fade-in grid-cols-3 gap-6 border-t border-gold/35 pt-6 [animation-delay:520ms]">
              {[
                { term: "Serving since", detail: "2019" },
                { term: "Open daily", detail: "8 am – 11 pm" },
                { term: "Find us", detail: "Indiranagar" },
              ].map((item) => (
                <div key={item.term}>
                  <dd className="font-serif text-[22px] leading-none text-ink">
                    {item.detail}
                  </dd>
                  <dt className="mt-2 text-[8px] uppercase leading-relaxed tracking-[0.22em] text-taupe">
                    {item.term}
                  </dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[500px] lg:ml-auto lg:mr-0">
              <div className="frame-gold">
                <div className="relative aspect-[4/5] overflow-hidden bg-linen">
                  <Image
                    src={images.hero}
                    alt="Sunlit café interior with marble tables and warm timber"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 40vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[8px] uppercase tracking-[0.26em] text-taupe">
                <span>The front room · 4 pm</span>
                <span className="flex items-center gap-2">
                  <span className="h-px w-6 bg-gold/60" />
                  12.9784° N
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
