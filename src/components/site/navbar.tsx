"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { siteContent } from "@/lib/config/content";
import { cn } from "@/lib/utils";

export function Navbar({
  name,
  openLabel,
  isOpen,
}: {
  name: string;
  openLabel: string;
  isOpen: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-500",
        scrolled
          ? "border-b border-ink/[0.07] bg-porcelain/90 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="shell flex h-[74px] items-center justify-between gap-6 lg:h-[88px]">
        <Logo name={name} />

        <nav
          className="hidden items-center gap-9 lg:flex"
          aria-label="Primary"
        >
          {siteContent.nav.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1.5 text-[9.5px] font-normal uppercase tracking-[0.26em] transition-colors duration-300",
                  active ? "text-rose" : "text-ink/60 hover:text-ink",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 mx-auto h-px origin-center bg-gold transition-transform duration-500",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-5">
          <span className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-taupe xl:flex">
            <span
              className={cn(
                "size-1 rounded-full",
                isOpen ? "bg-jade" : "bg-gold",
              )}
            />
            {openLabel}
          </span>

          <span className="hidden h-4 w-px bg-ink/10 xl:block" />

          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <Link href="/reserve">
              Reservations
              <ArrowUpRight className="size-3" strokeWidth={1.5} />
            </Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="-mr-2 flex size-10 items-center justify-center lg:hidden">
              <Menu className="size-5 text-ink" strokeWidth={1.1} />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent className="bg-porcelain">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="pt-1">
                <Logo name={name} />
              </div>
              <nav className="mt-16 flex flex-col" aria-label="Mobile">
                {siteContent.nav.map((item, index) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className="group flex items-baseline justify-between border-b border-ink/10 py-5"
                    >
                      <span className="font-serif text-[30px] font-light leading-none tracking-[-0.01em] text-ink">
                        {item.label}
                      </span>
                      <span className="text-[8px] uppercase tracking-[0.24em] text-gold">
                        0{index + 1}
                      </span>
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-9">
                <Button asChild className="w-full" size="lg">
                  <SheetClose asChild>
                    <Link href="/reserve">
                      Reserve a table
                      <ArrowUpRight className="size-4" strokeWidth={1.5} />
                    </Link>
                  </SheetClose>
                </Button>
              </div>
              <div className="mt-auto space-y-2 border-t border-ink/10 pt-6 text-[12px] leading-relaxed text-taupe">
                <p className="eyebrow mb-3 text-[8px]">Come say hello</p>
                <p>12, 100 Feet Road, Indiranagar</p>
                <p>Bengaluru 560038</p>
                <div className="flex items-center gap-2 pt-2 text-ink/70">
                  <span
                    className={cn(
                      "size-1 rounded-full",
                      isOpen ? "bg-jade" : "bg-gold",
                    )}
                  />
                  {openLabel}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
