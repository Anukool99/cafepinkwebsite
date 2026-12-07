import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/site/section-heading";
import { VegBadge } from "@/components/site/veg-badge";
import { siteContent } from "@/lib/config/content";
import type { MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function FeaturedMenu({ items }: { items: MenuItem[] }) {
  return (
    <section className="bg-parchment py-20 sm:py-24 lg:py-32">
      <div className="shell">
        <SectionHeading
          kicker={siteContent.featured.kicker}
          title={
            <>
              A few things worth
              <br className="hidden sm:block" /> ordering{" "}
              <em className="italic text-terracotta">twice.</em>
            </>
          }
          description={siteContent.featured.description}
          action={
            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso"
            >
              {siteContent.featured.cta}
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {items.map((item, index) => (
            <article
              key={item.id}
              className={`group ${index % 2 === 1 ? "lg:mt-10" : ""}`}
            >
              <Link href="/menu" className="block">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-espresso/0 transition-colors duration-500 group-hover:bg-espresso/[0.04]" />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="flex items-center gap-2 font-serif text-[19px] font-normal leading-snug tracking-[-0.01em] text-espresso">
                      {item.name}
                      <VegBadge vegetarian={item.isVegetarian} />
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-clay">
                      {item.description}
                    </p>
                  </div>
                  <p className="shrink-0 font-serif text-[17px] tabular-nums text-espresso">
                    {formatINR(item.price)}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
