import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  name = "Café Pink",
  tone = "dark",
  href = "/",
  className,
}: {
  name?: string;
  tone?: "dark" | "light";
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${name} — home`}
      className={cn(
        "group inline-flex flex-col items-start leading-none",
        tone === "light" ? "text-cream" : "text-espresso",
        className,
      )}
    >
      <span className="font-serif text-[23px] font-light tracking-[-0.02em]">
        {name}
        <span className="ml-1 inline-block size-[5px] translate-y-[-2px] rounded-full bg-terracotta transition-transform duration-500 group-hover:scale-150" />
      </span>
      <span
        className={cn(
          "mt-1.5 pl-0.5 text-[7.5px] font-medium uppercase tracking-[0.34em]",
          tone === "light" ? "text-cream/45" : "text-clay",
        )}
      >
        Café &amp; Kitchen
      </span>
    </Link>
  );
}
