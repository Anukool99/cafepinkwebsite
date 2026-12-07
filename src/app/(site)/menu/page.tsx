import Link from "next/link";
import { ArrowUpRight, Leaf } from "lucide-react";

import { MenuNav } from "@/components/site/menu-nav";
import { MenuSection } from "@/components/site/menu-section";
import { getStore } from "@/lib/data";
import { siteContent } from "@/lib/config/content";

export const metadata = {
  title: "The menu",
  description:
    "All-day breakfast, wood-fired plates, single-origin coffee and pastries baked every morning at Café Pink, Indiranagar.",
};

export default async function MenuPage() {
  const store = getStore();
  const [categories, items] = await Promise.all([
    store.listCategories(false),
    store.listMenuItems(true),
  ]);

  const visible = categories
    .map((category) => ({
      category,
      items: items
        .filter((item) => item.categoryId === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }))
    .filter((entry) => entry.items.length > 0);

  return (
    <>
      <section className="border-b border-ink/10 bg-parchment pb-16 pt-[122px] sm:pb-20 sm:pt-[146px]">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-gold/70" aria-hidden />
                <p className="eyebrow">The menu · Printed daily</p>
              </div>
              <h1 className="display mt-5 text-[clamp(3rem,7vw,5.5rem)] text-ink">
                What’s on
                <br />
                <em className="italic text-rose">the table.</em>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="max-w-sm text-[13px] leading-[1.95] text-taupe">
                A deliberately short menu, cooked to order. Our coffee is roasted weekly;
                the kitchen follows the market. If something has run out, it means we made
                too little of it.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[8px] uppercase tracking-[0.2em] text-taupe">
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="size-3" strokeWidth={1.4} />
                  Seasonal
                </span>
                <span>Prices in INR, taxes included</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MenuNav categories={visible.map((entry) => entry.category)} />

      <div className="shell">
        <div className="divide-y divide-ink/10">
          {visible.map((entry, index) => (
            <MenuSection
              key={entry.category.id}
              category={entry.category}
              items={entry.items}
              index={index}
            />
          ))}
        </div>

        <div className="flex flex-col gap-8 border-t border-ink/10 py-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-gold/70" aria-hidden />
              <p className="eyebrow">A note on allergies</p>
            </div>
            <p className="mt-4 text-[12.5px] leading-[1.95] text-taupe">
              Please tell your server about any allergies or dietary needs. Most dishes can
              be adapted, and our kitchen handles nuts, gluten and dairy. Menu changes with
              the season and the market.
            </p>
          </div>
          <Link href="/reserve" className="link-elegant group self-start sm:self-auto">
            Reserve a table
            <ArrowUpRight className="size-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <section className="bg-ink py-16">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow text-cream/35">{siteContent.reservationCta.kicker}</p>
            <p className="mt-3 font-serif text-[26px] font-light text-cream">
              Hungry already? Your table is waiting.
            </p>
          </div>
          <Link
            href="/reserve"
            className="inline-flex items-center gap-2 border-b border-gold/50 pb-1.5 text-[9.5px] uppercase tracking-[0.24em] text-cream/80 transition-colors hover:border-cream hover:text-cream"
          >
            Book a table
            <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </section>
    </>
  );
}
