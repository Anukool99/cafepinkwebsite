import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ReservationCta } from "@/components/site/reservation-cta";
import { getStore } from "@/lib/data";
import { siteContent, images } from "@/lib/config/content";

export const metadata = {
  title: "Our story",
  description:
    "A small independent caf� in Indiranagar, Bengaluru. Direct-trade coffee, a wood-fired kitchen and a courtyard under the frangipani.",
};

export default async function StoryPage() {
  const settings = await getStore().getSettings();

  return (
    <>
      <section className="border-b border-ink/10 bg-parchment pb-16 pt-[122px] sm:pb-24 sm:pt-[146px]">
        <div className="shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-gold/70" aria-hidden />
                <p className="eyebrow">{siteContent.story.heroKicker}</p>
              </div>
              <h1 className="display mt-6 text-[clamp(2.9rem,6.5vw,5.4rem)] text-ink">
                A caf� is a room,
                <br />
                a ritual, a way of
                <br />
                <em className="italic text-rose">paying attention.</em>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-sm text-[13px] leading-[1.95] text-taupe">
                {siteContent.story.intro}
              </p>
              <div className="mt-7 flex items-center gap-3 text-[8px] uppercase tracking-[0.26em] text-taupe">
                <span className="h-px w-8 bg-gold/50" />
                Indiranagar, Bengaluru
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative h-[46svh] min-h-[320px] w-full overflow-hidden bg-linen sm:h-[58svh]">
        <Image
          src={images.people}
          alt="Friends gathered around the communal table at Caf� Pink"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-ink/15" />
      </div>

      <section className="py-20 sm:py-24 lg:py-28">
        <div className="shell space-y-20 sm:space-y-24">
          {siteContent.story.sections.map((section, index) => (
            <article
              key={section.title}
              className={`grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12 ${
                index === 1 ? "lg:[&>figure]:order-2" : ""
              }`}
            >
              <figure
                className={`relative aspect-[5/4] overflow-hidden bg-linen lg:col-span-6 ${
                  index % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={section.image}
                  alt={section.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </figure>
              <div className={`lg:col-span-5 ${index % 2 === 1 ? "lg:order-1" : "lg:col-start-8"}`}>
                <span className="font-serif text-[12px] tabular-nums text-rose">
                  0{index + 1}
                </span>
                <h2 className="mt-4 font-serif text-[clamp(1.9rem,3.4vw,2.7rem)] font-light leading-[1.08] tracking-[-0.015em] text-ink">
                  {section.title}
                </h2>
                <p className="mt-5 text-[13px] leading-[1.95] text-taupe">{section.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-parchment py-20 sm:py-24">
        <div className="shell">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-gold/70" aria-hidden />
            <p className="eyebrow">What we hold to</p>
          </div>
          <div className="mt-10 grid gap-8 border-t border-ink/10 pt-10 sm:grid-cols-3 sm:gap-10">
            {siteContent.story.values.map((value, index) => (
              <div key={value.title}>
                <p className="font-serif text-[11px] tabular-nums text-rose">
                  0{index + 1}
                </p>
                <h3 className="mt-3 font-serif text-xl font-normal tracking-[-0.01em]">
                  {value.title}
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-[1.9] text-taupe">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 lg:py-28">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gold/70" aria-hidden />
              <p className="eyebrow">A short history</p>
            </div>
            <h2 className="display mt-5 text-[clamp(2rem,3.4vw,2.7rem)]">
              Six years,
              <br />
              <em className="italic text-rose">one room.</em>
            </h2>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ol className="border-t border-ink/10">
              {siteContent.story.timeline.map((entry) => (
                <li
                  key={entry.year}
                  className="grid grid-cols-[4.5rem_1fr] gap-6 border-b border-ink/10 py-6 sm:grid-cols-[6rem_1fr]"
                >
                  <span className="font-serif text-xl font-light tabular-nums text-rose">
                    {entry.year}
                  </span>
                  <div>
                    <h3 className="font-serif text-[19px] font-normal tracking-[-0.01em]">
                      {entry.title}
                    </h3>
                    <p className="mt-2 max-w-md text-[12.5px] leading-[1.9] text-taupe">
                      {entry.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              href="/reserve"
              className="link-elegant group mt-9"
            >
              Come sit with us
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      <ReservationCta settings={settings} />
    </>
  );
}
