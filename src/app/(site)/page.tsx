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
  title: "A café & kitchen in Indiranagar",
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

      <section className="py-20 sm:py-28 lg:py-36">
        <div className="shell">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5 lg:pr-4">
              <SectionHeading
                kicker={siteContent.about.kicker}
                title={
                  <>
                    A small room,
                    <br className="hidden sm:block" /> a long table, and{" "}
                    <em className="italic text-rose">very good coffee.</em>
                  </>
                }
              />
              <div className="mt-8 space-y-5 text-[13.5px] leading-[1.95] text-taupe">
                {siteContent.about.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-10 flex items-center gap-4 border-t border-gold/35 pt-6">
                <span className="font-serif text-[30px] italic leading-none text-rose/80">
                  P
                </span>
                <div>
                  <p className="font-serif text-[15px] italic text-ink/75">
                    {siteContent.about.signature}
                  </p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.24em] text-taupe">
                    Founders
                  </p>
                </div>
              </div>
              <Link href="/story" className="link-elegant group mt-9">
                Read our story
                <ArrowRight
                  className="size-3.5 transition-transform duration-500 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>

            <div className="relative lg:col-span-6 lg:col-start-7">
              <div className="frame-gold ml-auto w-[92%] sm:w-[84%] lg:w-[86%]">
                <div className="relative aspect-[4/5] overflow-hidden bg-linen">
                  <Image
                    src={images.dining}
                    alt="Warm interior of Café Pink with timber panelling"
                    fill
                    sizes="(max-width: 1024px) 84vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="absolute -bottom-10 left-0 w-[46%] border-[7px] border-porcelain bg-linen sm:w-[38%]">
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={images.table}
                    alt="A quiet window table with a French press"
                    fill
                    sizes="(max-width: 1024px) 40vw, 18vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <p className="absolute -right-1 top-10 hidden rotate-90 text-[8px] uppercase tracking-[0.34em] text-gold/80 xl:block">
                Indiranagar · 12.9784° N
              </p>
            </div>
          </div>

          <dl className="mt-24 grid grid-cols-1 gap-8 border-t border-ink/10 pt-10 sm:mt-28 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-ink/10">
            {siteContent.about.stats.map((stat, index) => (
              <div
                key={stat.label}
                className={index === 0 ? "sm:pr-8" : "sm:px-8"}
              >
                <dd className="font-serif text-[clamp(2.1rem,4vw,3rem)] font-light leading-none tracking-[-0.02em] text-ink">
                  {stat.value}
                </dd>
                <dt className="mt-3 text-[8px] uppercase tracking-[0.24em] text-taupe">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <FeaturedMenu items={featured} />
      <Experience />

      <section className="border-t border-ink/10 py-20 sm:py-24 lg:py-28">
        <div className="shell">
          <SectionHeading
            kicker={siteContent.gallery.kicker}
            title={siteContent.gallery.title}
            align="center"
          />
          <GalleryGrid
            images={siteContent.gallery.images.slice(0, 4)}
            className="mt-12 lg:mt-16"
          />
          <div className="mt-10 flex justify-center">
            <Link href="/gallery" className="link-elegant group">
              View the gallery
              <ArrowUpRight
                className="size-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </div>
      </section>

      <ReservationCta settings={settings} />
      <ContactSection settings={settings} />
    </>
  );
}
