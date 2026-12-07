import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { GalleryGrid } from "@/components/site/gallery-grid";
import { siteContent } from "@/lib/config/content";

export const metadata = {
  title: "Gallery",
  description:
    "A look inside Café Pink — the courtyard, the marble bar, the back room, and the plates that come out of the kitchen.",
};

export default function GalleryPage() {
  return (
    <>
      <section className="border-b border-espresso/10 bg-parchment pb-14 pt-24 sm:pb-16 sm:pt-28">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">{siteContent.gallery.kicker}</p>
              <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.4rem)]">
                Mornings, middays,
                <br />
                and the last of
                <br />
                <em className="italic text-terracotta">the light.</em>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-sm text-[14px] leading-[1.8] text-clay">
                Photographs from an ordinary week: the first flat white, the 4 pm
                courtyard, the bread coming out of the oven, the last table to leave.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="shell">
          <GalleryGrid images={siteContent.gallery.images} priority />
          <div className="mt-10 flex flex-col gap-5 border-t border-espresso/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-[12px] leading-relaxed text-clay">
              Shot on film at the café. The courtyard is best at golden hour — around
              4:30 pm in winter, 5:45 pm in summer.
            </p>
            <Link
              href="/reserve"
              className="group inline-flex items-center gap-2 self-start border-b border-espresso/25 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors hover:border-espresso sm:self-auto"
            >
              Come see it for yourself
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
