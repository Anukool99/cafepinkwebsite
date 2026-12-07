import { siteContent } from "@/lib/config/content";

export function Marquee() {
  const items = siteContent.marquee;

  return (
    <div className="border-y border-ink/[0.08] bg-parchment/60">
      <div className="shell flex flex-wrap items-center justify-center gap-x-4 gap-y-3 py-5 sm:gap-x-6">
        {items.map((item, index) => (
          <span key={item} className="flex items-center gap-x-4 sm:gap-x-6">
            {index > 0 && (
              <span className="size-[3px] rotate-45 bg-gold/70" aria-hidden />
            )}
            <span className="text-[8.5px] font-normal uppercase tracking-[0.3em] text-taupe">
              {item}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
