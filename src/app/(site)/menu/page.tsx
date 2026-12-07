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
      <section className="border-b border-espresso/10 bg-parchment pb-14 pt-24 sm:pb-16 sm:pt-28">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">The menu · Printed daily</p>
              <h1 className="display mt-4 text-[clamp(3rem,7vw,5.5rem)]">
                What’s on
                <br />
                <em className="italic text-terracotta">the table.</em>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="max-w-sm text-[14px] leading-[1.8] text-clay">
                A deliberately short menu, cooked to order. Our coffee is roasted weekly;
                the kitchen follows the market. If something has run out, it means we made
                too little of it.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[9px] uppercase tracking-[0.16em] text-clay">
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="size-3" strokeWidth={1.5} />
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
        <div className="divide-y divide-espresso/10">
          {visible.map((entry, index) => (
            <MenuSection
              key={entry.category.id}
              category={entry.category}
              items={entry.items}
              index={index}
            />
          ))}
        </div>

        <div className="flex flex-col gap-8 border-t border-espresso/10 py-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-md">
            <p className="eyebrow">A note on allergies</p>
            <p className="mt-3 text-[13px] leading-relaxed text-clay">
              Please tell your server about any allergies or dietary needs. Most dishes can
              be adapted, and our kitchen handles nuts, gluten and dairy. Menu changes with
              the season and the market.
            </p>
          </div>
          <Link
            href="/reserve"
            className="group inline-flex items-center gap-2 self-start border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso sm:self-auto"
          >
            Reserve a table
            <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <section className="bg-espresso py-14">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow text-cream/40">{siteContent.reservationCta.kicker}</p>
            <p className="mt-2 font-serif text-[26px] font-light text-cream">
              Hungry already? Your table is waiting.
            </p>
          </div>
          <Link
            href="/reserve"
            className="inline-flex items-center gap-2 border-b border-cream/30 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-cream/85 transition-colors hover:border-cream hover:text-cream"
          >
            Book a table
            <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </section>
    </>
  );
}
