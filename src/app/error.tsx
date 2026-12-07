"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { Logo } from "@/components/site/logo";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-20 text-center">
      <Logo />
      <p className="eyebrow mt-12">Something went wrong</p>
      <h1 className="display mt-4 max-w-xl text-[clamp(2.4rem,5.6vw,4.2rem)]">
        We spilled the
        <br />
        <em className="italic text-terracotta">filter coffee.</em>
      </h1>
      <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-clay">
        An unexpected error stopped this page from loading. Try again — if it keeps
        happening, call us and we&apos;ll take your booking over the phone.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 bg-espresso px-6 text-[10px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-espresso-soft"
        >
          <RotateCcw className="size-3.5" strokeWidth={1.5} />
          Try again
        </button>
        <Link
          href="/"
          className="border-b border-espresso/30 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-espresso transition-colors hover:border-espresso"
        >
          Back to the café
        </Link>
      </div>
      {error.digest && (
        <p className="mt-10 text-[9px] uppercase tracking-[0.16em] text-clay/40">
          Reference {error.digest}
        </p>
      )}
    </main>
  );
}
