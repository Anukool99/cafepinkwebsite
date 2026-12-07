import Link from "next/link";

import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main className="grain flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <Logo />
      <p className="eyebrow mt-12">404 · Off the menu</p>
      <h1 className="display mt-4 max-w-lg text-[clamp(2.6rem,6vw,4.5rem)]">
        This page has
        <br />
        <em className="italic text-terracotta">wandered off.</em>
      </h1>
      <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-clay">
        Perhaps it&apos;s in the courtyard with a flat white. Let&apos;s get you back to
        the table.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
        <Link
          href="/"
          className="inline-flex h-11 items-center bg-espresso px-6 text-[10px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-espresso-soft"
        >
          Back home
        </Link>
        <Link
          href="/reserve"
          className="border-b border-espresso/30 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-espresso transition-colors hover:border-espresso"
        >
          Reserve a table
        </Link>
      </div>
    </main>
  );
}
