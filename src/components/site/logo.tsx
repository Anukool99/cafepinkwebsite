import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The house crest: a fine gold ring enclosing a five-petal peony.
 * Drawn from the café's logo, simplified to hold up at 32px.
 */
export function LogoMark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const ring = tone === "light" ? "var(--color-gold)" : "var(--color-blush)";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <circle cx="32" cy="32" r="30.4" stroke={ring} strokeWidth="0.7" opacity="0.55" />
      <circle cx="32" cy="32" r="27" stroke={ring} strokeWidth="0.4" opacity="0.3" />
      <g fill="var(--color-peony)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="32"
            cy="25.2"
            rx="3.1"
            ry="4.4"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>
      <circle cx="32" cy="32" r="2.2" fill="var(--color-gold)" />
      <path
        d="M32 9.5c-2.4 0-4.4 2-4.4 4.4"
        stroke={ring}
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M32 54.5c2.4 0 4.4-2 4.4-4.4"
        stroke={ring}
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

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
        "group inline-flex items-center gap-3 leading-none",
        tone === "light" ? "text-cream" : "text-ink",
        className,
      )}
    >
      <LogoMark
        className="size-[38px] transition-transform duration-700 group-hover:rotate-[12deg] sm:size-[42px]"
        tone={tone}
      />
      <span className="flex flex-col">
        <span className="font-serif text-[22px] font-normal tracking-[0.01em] sm:text-[24px]">
          {name}
        </span>
        <span
          className={cn(
            "mt-1 text-[7.5px] font-normal uppercase tracking-[0.4em]",
            tone === "light" ? "text-cream/45" : "text-taupe",
          )}
        >
          Café &amp; Kitchen
        </span>
      </span>
    </Link>
  );
}
