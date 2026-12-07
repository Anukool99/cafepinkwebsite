"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryPhoto } from "@/lib/types";

const spanClass: Record<NonNullable<GalleryPhoto["span"]>, string> = {
  wide: "col-span-2 row-span-1 sm:row-span-2",
  tall: "col-span-1 row-span-1 sm:row-span-2",
  normal: "col-span-1 row-span-1",
};

export function GalleryGrid({
  images,
  className,
  priority = false,
}: {
  images: GalleryPhoto[];
  className?: string;
  priority?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);

  const move = useCallback(
    (direction: 1 | -1) => {
      setActive((current) => {
        if (current === null) return current;
        return (current + direction + images.length) % images.length;
      });
    },
    [images.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, move]);

  const current = active !== null ? images[active] : null;

  return (
    <>
      <div
        className={cn(
          "grid auto-rows-[150px] grid-flow-dense grid-cols-2 gap-2.5 sm:auto-rows-[200px] sm:gap-3 lg:auto-rows-[230px] lg:grid-cols-4",
          className,
        )}
      >
        {images.map((image, index) => (
          <button
            key={image.src + index}
            type="button"
            onClick={() => setActive(index)}
            className={cn(
              "group relative overflow-hidden bg-sand text-left",
              spanClass[image.span ?? "normal"],
            )}
            aria-label={`Open image: ${image.alt}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={priority && index === 0}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-espresso/0 transition-colors duration-500 group-hover:bg-espresso/25" />
            <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between gap-3 p-4 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="text-[10px] uppercase leading-relaxed tracking-[0.14em] text-cream/90">
                {image.alt}
              </span>
              <Expand className="size-3.5 shrink-0 text-cream/80" strokeWidth={1.5} />
            </div>
          </button>
        ))}
      </div>

      <Dialog open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className="max-w-5xl border-cream/10 bg-espresso p-2 sm:p-3">
          <DialogTitle className="sr-only">{current?.alt ?? "Gallery"}</DialogTitle>
          {current && (
            <div className="relative">
              <div className="relative flex max-h-[72vh] min-h-[240px] items-center justify-center overflow-hidden bg-espresso">
                <Image
                  src={current.src}
                  alt={current.alt}
                  width={1600}
                  height={1100}
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-4 px-1 pb-1 pt-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-cream/55">
                  {current.alt}
                </p>
                <p className="text-[10px] tabular-nums tracking-[0.18em] text-cream/35">
                  {String((active ?? 0) + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => move(-1)}
                className="absolute left-3 top-[40%] flex size-10 items-center justify-center rounded-full bg-cream/90 text-espresso transition-colors hover:bg-cream"
                aria-label="Previous image"
              >
                <ChevronLeft className="size-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                className="absolute right-3 top-[40%] flex size-10 items-center justify-center rounded-full bg-cream/90 text-espresso transition-colors hover:bg-cream"
                aria-label="Next image"
              >
                <ChevronRight className="size-5" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
