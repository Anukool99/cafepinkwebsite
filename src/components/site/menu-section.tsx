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
    <section id={category.slug} className="scroll-mt-[140px] py-12 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-[12px] tabular-nums text-terracotta">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="h-px w-8 bg-espresso/20" />
          </div>
          <h2 className="mt-4 font-serif text-[clamp(1.8rem,3vw,2.5rem)] font-light leading-[1.05] tracking-[-0.02em] text-espresso">
            {category.name}
          </h2>
          {category.description && (
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-clay">
              {category.description}
            </p>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="grid gap-x-10 sm:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.id}
                className="group flex gap-4 border-t border-espresso/10 py-5 first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
              >
                <div className="relative hidden size-[68px] shrink-0 overflow-hidden bg-sand sm:block">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="68px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="flex flex-wrap items-center gap-2 font-serif text-[17px] font-normal leading-snug tracking-[-0.01em] text-espresso">
                      {item.name}
                      <VegBadge vegetarian={item.isVegetarian} />
                      {item.isFeatured && (
                        <span className="inline-flex items-center gap-1 text-[8px] uppercase tracking-[0.14em] text-terracotta">
                          <Star className="size-2.5 fill-terracotta" strokeWidth={0} />
                          Favourite
                        </span>
                      )}
                    </h3>
                    <p className="shrink-0 font-serif text-[16px] tabular-nums text-espresso">
                      {formatINR(item.price)}
                    </p>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-clay">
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
