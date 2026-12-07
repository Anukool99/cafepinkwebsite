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
      <section className="border-b border-ink/10 bg-parchment pb-16 pt-[122px] sm:pb-20 sm:pt-[146px]">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-gold/70" aria-hidden />
                <p className="eyebrow">{siteContent.gallery.kicker}</p>
              </div>
              <h1 className="display mt-5 text-[clamp(2.9rem,6.5vw,5.4rem)] text-ink">
                Mornings, middays,
                <br />
                and the last of
                <br />
                <em className="italic text-rose">the light.</em>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="max-w-sm text-[13px] leading-[1.95] text-taupe">
                Photographs from an ordinary week: the first flat white, the 4 pm
                courtyard, the bread coming out of the oven, the last table to leave.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-18 lg:py-24">
        <div className="shell">
          <GalleryGrid images={siteContent.gallery.images} priority />
          <div className="mt-10 flex flex-col gap-5 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-[11.5px] leading-[1.9] text-taupe">
              Shot on film at the café. The courtyard is best at golden hour — around
              4:30 pm in winter, 5:45 pm in summer.
            </p>
            <Link href="/reserve" className="link-elegant group self-start sm:self-auto">
              Come see it for yourself
              <ArrowUpRight className="size-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
