import { siteContent } from "@/lib/config/content";

export function Marquee() {
  const items = siteContent.marquee;
  return (
    <div className="overflow-hidden border-b border-espresso/10 bg-parchment py-4">
      <div className="flex w-max animate-marquee items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-8 whitespace-nowrap px-8 text-[10px] font-medium uppercase tracking-[0.24em] text-clay"
              >
                {item}
                <span className="size-1 rounded-full bg-terracotta/50" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
