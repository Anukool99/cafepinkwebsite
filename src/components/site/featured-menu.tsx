import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionHeading } from "@/components/site/section-heading";
import { VegBadge } from "@/components/site/veg-badge";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/lib/config/content";
import type { MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function FeaturedMenu({ items }: { items: MenuItem[] }) {
  return (
    <section className="bg-parchment py-20 sm:py-28 lg:py-32">
      <div className="shell">
        <SectionHeading
          align="center"
          kicker={siteContent.featured.kicker}
          title={
            <>
              A few things worth ordering{" "}
              <em className="italic text-rose">twice.</em>
            </>
          }
          description={siteContent.featured.description}
        />

        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {items.map((item) => (
            <article key={item.id} className="group">
              <Link href="/menu" className="block">
                <div className="frame-gold">
                  <div className="relative aspect-[3/4] overflow-hidden bg-linen">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div className="mt-5 text-center">
                  <h3 className="flex items-center justify-center gap-2 font-serif text-[21px] font-normal leading-snug tracking-[-0.01em] text-ink">
                    {item.name}
                    <VegBadge vegetarian={item.isVegetarian} />
                  </h3>
                  <p className="mx-auto mt-2 line-clamp-2 max-w-[17rem] text-[12px] leading-relaxed text-taupe">
                    {item.description}
                  </p>
                  <p className="mt-3 font-serif text-[16px] tabular-nums text-rose">
                    {formatINR(item.price)}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Button asChild variant="outline">
            <Link href="/menu">
              {siteContent.featured.cta}
              <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
