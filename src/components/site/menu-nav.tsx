"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { MenuCategory } from "@/lib/types";

export function MenuNav({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.slug ?? "");

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(category.slug))
      .filter((element): element is HTMLElement => Boolean(element));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.05, 0.3, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [categories]);

  return (
    <div className="sticky top-[74px] z-30 border-y border-ink/[0.08] bg-porcelain/95 backdrop-blur-xl lg:top-[88px]">
      <div className="shell flex items-center justify-between gap-6">
        <nav
          aria-label="Menu categories"
          className="flex gap-1 overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#${category.slug}`}
              onClick={() => setActive(category.slug)}
              aria-current={active === category.slug ? "true" : undefined}
              className={cn(
                "whitespace-nowrap border-b px-3 py-2 text-[9px] font-normal uppercase tracking-[0.2em] transition-colors sm:px-4",
                active === category.slug
                  ? "border-rose text-rose"
                  : "border-transparent text-taupe hover:text-ink",
              )}
            >
              {category.name}
            </a>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-3 text-[8px] uppercase tracking-[0.2em] text-taupe lg:flex">
          <span className="flex size-[13px] items-center justify-center border border-[#556b4a]">
            <span className="size-1.5 rounded-full bg-[#556b4a]" />
          </span>
          Veg
          <span className="ml-2 flex size-[13px] items-center justify-center border border-[#8c2f39]">
            <span className="h-0 w-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-[#8c2f39]" />
          </span>
          Non-veg
        </div>
      </div>
    </div>
  );
}
