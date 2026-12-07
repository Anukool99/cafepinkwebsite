import Link from "next/link";

import { cn } from "@/lib/utils";

const BLOSSOMS = [
  { x: 100, y: 14, r: 0 },
  { x: 174.5, y: 57, r: 58 },
  { x: 25.5, y: 57, r: -58 },
  { x: 25.5, y: 143, r: 58 },
  { x: 174.5, y: 143, r: -58 },
  { x: 100, y: 186, r: 0 },
];

const LEAVES = [
  { x: 143, y: 25.5, r: -32 },
  { x: 57, y: 25.5, r: 32 },
  { x: 143, y: 174.5, r: 32 },
  { x: 57, y: 174.5, r: -32 },
  { x: 100, y: 100, r: 0, inner: true },
];

const DOTS = [
  { cx: 187, cy: 100 },
  { cx: 13, cy: 100 },
  { cx: 154, cy: 78 },
  { cx: 46, cy: 122 },
];

function Blossom({ x, y, r = 0, scale = 1 }: { x: number; y: number; r?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx="0"
          cy="-5.4"
          rx="3.5"
          ry="5.2"
          transform={`rotate(${angle})`}
          fill="var(--color-peony)"
          opacity="0.92"
        />
      ))}
      <circle r="2.1" fill="var(--color-gold)" />
    </g>
  );
}

function Leaf({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse cx="-6.2" cy="0" rx="6.4" ry="2.6" fill="var(--color-jade)" opacity="0.5" />
      <ellipse cx="6.2" cy="0" rx="6.4" ry="2.6" fill="var(--color-jade)" opacity="0.34" />
    </g>
  );
}

/** Wreath ring, blossoms and foliage — the café's floral mark. */
export function LogoMark({
  className,
  tone = "light",
  withCenter = true,
}: {
  className?: string;
  tone?: "light" | "dark";
  withCenter?: boolean;
}) {
  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden className={cn("shrink-0", className)}>
      <circle cx="100" cy="100" r="88" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.65" />
      <circle cx="100" cy="100" r="82" stroke="var(--color-jade)" strokeWidth="0.7" opacity="0.25" />

      {LEAVES.map((leaf) => (
        <Leaf key={`${leaf.x}-${leaf.y}`} {...leaf} />
      ))}
      {BLOSSOMS.map((blossom) => (
        <Blossom key={`${blossom.x}-${blossom.y}`} {...blossom} />
      ))}
      {DOTS.map((dot) => (
        <circle key={`${dot.cx}-${dot.cy}`} {...dot} r="1.6" fill="var(--color-blush)" />
      ))}

      {withCenter && <Blossom x={100} y={100} scale={1.9} />}

      {tone === "dark" && (
        <circle cx="100" cy="100" r="88" stroke="var(--color-cream)" strokeWidth="0.4" opacity="0.15" />
      )}
    </svg>
  );
}

/** The full lockup — wreath, CAFÉ and the script Pink — for large placements. */
export function LogoEmblem({
  name = "Café Pink",
  tone = "light",
  className,
}: {
  name?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [first, ...rest] = name.trim().split(" ");
  const word = rest.length > 0 ? rest.join(" ") : first;

  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden className={cn("shrink-0", className)}>
      <circle cx="100" cy="100" r="92" stroke="var(--color-gold)" strokeWidth="0.8" opacity="0.55" />

      {BLOSSOMS.map((blossom) => (
        <Blossom key={`${blossom.x}-${blossom.y}`} {...blossom} scale={0.92} />
      ))}
      {LEAVES.filter((leaf) => !leaf.inner).map((leaf) => (
        <Leaf key={`${leaf.x}-${leaf.y}`} {...leaf} />
      ))}

      <text
        x="100"
        y="86"
        textAnchor="middle"
        fontFamily="var(--font-jost), sans-serif"
        fontSize="12.5"
        fontWeight="400"
        letterSpacing="4.2"
        fill={tone === "light" ? "var(--color-ink)" : "var(--color-cream)"}
      >
        {rest.length > 0 ? first.toUpperCase() : "CAFÉ"}
      </text>

      <text
        x="100"
        y="150"
        textAnchor="middle"
        fontFamily="var(--font-script), cursive"
        fontSize="62"
        fill={tone === "light" ? "var(--color-rose)" : "var(--color-blush)"}
      >
        {word}
      </text>

      <path
        d="M78 158h44"
        stroke="var(--color-gold)"
        strokeWidth="0.8"
        opacity="0.55"
        strokeLinecap="round"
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
  const [first, ...rest] = name.trim().split(" ");
  const word = rest.length > 0 ? rest.join(" ") : first;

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
        className="size-[46px] transition-transform duration-700 group-hover:rotate-6 sm:size-[52px]"
        tone={tone}
        withCenter={false}
      />
      <span className="flex flex-col items-start">
        {rest.length > 0 && (
          <span
            className={cn(
              "text-[7.5px] font-normal uppercase tracking-[0.46em]",
              tone === "light" ? "text-cream/50" : "text-taupe",
            )}
          >
            {first.toUpperCase()}
          </span>
        )}
        <span
          className={cn(
            "font-script text-[32px] leading-[0.82] sm:text-[36px]",
            tone === "light" ? "text-blush" : "text-rose",
          )}
          style={{ fontFamily: "var(--font-script), cursive" }}
        >
          {word}
        </span>
      </span>
    </Link>
  );
}
