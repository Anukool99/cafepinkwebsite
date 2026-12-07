import Image from "next/image";
import { Star } from "lucide-react";

import { VegBadge } from "@/components/site/veg-badge";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function MenuSection({
  category,
  items,
  index,
}: {
  category: MenuCategory;
  items: MenuItem[];
  index: number;
}) {
  if (items.length === 0) return null;

  return (
    <section id={category.slug} className="scroll-mt-[150px] py-14 sm:py-16">
      <div className="grid gap-9 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-[11px] italic tabular-nums text-gold">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="h-px w-8 bg-gold/50" />
          </div>
          <h2 className="mt-4 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-light leading-[1.02] tracking-[-0.015em] text-ink">
            {category.name}
          </h2>
          {category.description && (
            <p className="mt-3 max-w-xs text-[12.5px] leading-[1.9] text-taupe">
              {category.description}
            </p>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="grid gap-x-12 sm:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.id}
                className="group flex gap-4 border-t border-ink/[0.08] py-6 first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
              >
                <div className="relative hidden size-[66px] shrink-0 overflow-hidden bg-linen sm:block">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="66px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <h3 className="flex flex-wrap items-baseline gap-2 font-serif text-[18px] font-normal leading-snug tracking-[-0.01em] text-ink">
                      {item.name}
                      <VegBadge vegetarian={item.isVegetarian} />
                      {item.isFeatured && (
                        <span className="inline-flex items-center gap-1 text-[7.5px] uppercase tracking-[0.18em] text-rose">
                          <Star className="size-2.5 fill-rose" strokeWidth={0} />
                          Favourite
                        </span>
                      )}
                    </h3>
                    <span
                      className="mb-1 hidden h-px flex-1 border-b border-dotted border-ink/25 sm:block"
                      aria-hidden
                    />
                    <p className="shrink-0 font-serif text-[16px] tabular-nums text-ink">
                      {formatINR(item.price)}
                    </p>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-[1.85] text-taupe">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
