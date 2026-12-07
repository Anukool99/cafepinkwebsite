import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { ContactSection } from "@/components/site/contact-section";
import { Experience } from "@/components/site/experience";
import { FeaturedMenu } from "@/components/site/featured-menu";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { ReservationCta } from "@/components/site/reservation-cta";
import { SectionHeading } from "@/components/site/section-heading";
import { getStore } from "@/lib/data";
import { siteContent, images } from "@/lib/config/content";

export const metadata = {
  title: "A neighbourhood café in Indiranagar",
  description:
    "Single-origin coffee, wood-fired plates and a courtyard under the frangipani. Reserve a table at Café Pink, Indiranagar.",
};

export default async function HomePage() {
  const store = getStore();
  const [settings, items] = await Promise.all([
    store.getSettings(),
    store.listMenuItems(true),
  ]);

  const featured = [
    ...items.filter((item) => item.isFeatured),
    ...items.filter((item) => !item.isFeatured),
  ].slice(0, 4);

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: settings.name,
    description: settings.description,
    image: images.hero,
    servesCuisine: ["Cafe", "Contemporary", "Coffee"],
    priceRange: "₹₹",
    telephone: settings.phone,
    email: settings.email,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.address.line1}, ${settings.address.line2}`,
      addressLocality: settings.address.city,
      postalCode: settings.address.postalCode,
      addressCountry: "IN",
    },
    openingHoursSpecification: settings.hours
      .filter((entry) => !entry.closed)
      .map((entry) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: dayNames[entry.day],
        opens: entry.open,
        closes: entry.close,
      })),
    acceptsReservations: true,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <Marquee />

      <section className="py-20 sm:py-24 lg:py-32">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5 lg:pr-8">
              <SectionHeading
                kicker={siteContent.about.kicker}
                title={
                  <>
                    A small room,
                    <br className="hidden sm:block" /> a long table, and{" "}
                    <em className="italic text-terracotta">very good coffee.</em>
                  </>
                }
              />
              <div className="mt-7 space-y-4 text-[14px] leading-[1.8] text-clay">
                {siteContent.about.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-8 flex items-center gap-4 border-t border-espresso/10 pt-6">
                <span className="font-serif text-2xl italic text-espresso/30">P</span>
                <div>
                  <p className="font-serif text-[15px] italic text-espresso/80">
                    {siteContent.about.signature}
                  </p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-clay">
                    Founders
                  </p>
                </div>
              </div>
              <Link
                href="/story"
                className="group mt-8 inline-flex items-center gap-2 border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso"
              >
                Read our story
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="relative lg:col-span-7">
              <div className="relative ml-auto aspect-[4/5] w-[88%] overflow-hidden bg-sand sm:w-[78%] lg:w-[82%]">
                <Image
                  src={images.dining}
                  alt="Warm interior of Café Pink with timber panelling"
                  fill
                  sizes="(max-width: 1024px) 78vw, 42vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-8 left-0 w-[44%] border-[6px] border-cream sm:w-[38%]">
                <div className="relative aspect-square overflow-hidden bg-sand">
                  <Image
                    src={images.table}
                    alt="A quiet window table with a French press"
                    fill
                    sizes="(max-width: 1024px) 38vw, 18vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="absolute -right-2 top-8 hidden rotate-90 text-[8px] uppercase tracking-[0.3em] text-clay/60 xl:block">
                Indiranagar · 12° 58&apos; N
              </p>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-3 gap-4 border-t border-espresso/10 pt-8 sm:mt-24">
            {siteContent.about.stats.map((stat) => (
              <div key={stat.label} className="sm:flex sm:items-baseline sm:gap-4">
                <p className="font-serif text-[clamp(1.9rem,4vw,3rem)] font-light tracking-[-0.03em] text-espresso">
                  {stat.value}
                </p>
                <p className="mt-1 text-[9px] uppercase leading-relaxed tracking-[0.16em] text-clay sm:mt-0">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeaturedMenu items={featured} />
      <Experience />

      <section className="border-t border-espresso/10 py-20 sm:py-24 lg:py-28">
        <div className="shell">
          <SectionHeading
            kicker={siteContent.gallery.kicker}
            title={siteContent.gallery.title}
            action={
              <Link
                href="/gallery"
                className="group inline-flex items-center gap-2 border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso"
              >
                View the gallery
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
              </Link>
            }
          />
          <GalleryGrid
            images={siteContent.gallery.images.slice(0, 4)}
            className="mt-10 lg:mt-14"
          />
        </div>
      </section>

      <ReservationCta settings={settings} />
      <ContactSection settings={settings} />
    </>
  );
}
