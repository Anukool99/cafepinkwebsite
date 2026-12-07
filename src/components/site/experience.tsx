import Image from "next/image";

import { SectionHeading } from "@/components/site/section-heading";
import { siteContent, images } from "@/lib/config/content";

export function Experience() {
  return (
    <section className="py-20 sm:py-28 lg:py-36">
      <div className="shell">
        <SectionHeading
          align="center"
          kicker={siteContent.experience.kicker}
          title={
            <>
              Built for the long, unhurried{" "}
              <em className="italic text-rose">meal.</em>
            </>
          }
          description={siteContent.experience.description}
        />

        <div className="mt-14 grid gap-10 sm:grid-cols-3 lg:mt-20 lg:gap-8">
          {siteContent.experience.cards.map((card, index) => (
            <article key={card.title} className="group text-center">
              <div className="frame-gold">
                <div className="relative aspect-[3/4] overflow-hidden bg-linen">
                  <Image
                    src={card.image}
                    alt={card.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 font-serif text-[15px] italic text-cream drop-shadow-[0_1px_6px_rgba(36,27,30,0.5)]">
                    0{index + 1}
                  </span>
                </div>
              </div>
              <h3 className="mt-5 font-serif text-[22px] font-normal tracking-[-0.01em] text-ink">
                {card.title}
              </h3>
              <p className="mx-auto mt-2 max-w-[19rem] text-[12.5px] leading-[1.9] text-taupe">
                {card.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-16 flex max-w-2xl flex-col items-center gap-5 border-t border-gold/35 pt-9 text-center sm:flex-row sm:text-left">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-linen">
            <Image
              src={images.barista}
              alt="Barista at work"
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <p className="text-[12px] leading-[1.9] text-taupe">
            Every table is looked after by someone who knows the menu by heart — and
            will tell you honestly what’s good today.
          </p>
        </div>
      </div>
    </section>
  );
}
