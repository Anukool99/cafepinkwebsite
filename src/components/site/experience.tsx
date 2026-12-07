import Image from "next/image";

import { SectionHeading } from "@/components/site/section-heading";
import { siteContent, images } from "@/lib/config/content";

export function Experience() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              kicker={siteContent.experience.kicker}
              title={
                <>
                  Built for the long,
                  <br className="hidden lg:block" /> unhurried{" "}
                  <em className="italic text-terracotta">meal.</em>
                </>
              }
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="max-w-xl text-[15px] leading-[1.8] text-clay">
              {siteContent.experience.description}
            </p>
            <div className="mt-8 flex items-center gap-5 border-t border-espresso/10 pt-6">
              <div className="relative size-14 shrink-0 overflow-hidden">
                <Image
                  src={images.barista}
                  alt="Barista at work"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <p className="text-[12px] leading-relaxed text-clay">
                Every table is looked after by someone who knows the menu by heart —
                and will tell you honestly what’s good today.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-3 lg:mt-20 lg:gap-6">
          {siteContent.experience.cards.map((card, index) => (
            <article
              key={card.title}
              className={`group ${index === 1 ? "sm:mt-12" : ""} ${index === 2 ? "sm:mt-4" : ""}`}
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                <Image
                  src={card.image}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 flex size-8 items-center justify-center rounded-full bg-cream/90 font-serif text-[11px] text-espresso">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-[21px] font-normal tracking-[-0.01em] text-espresso">
                {card.title}
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-clay">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
