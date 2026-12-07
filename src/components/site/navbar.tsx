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
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-500",
        transparent
          ? "border-b border-transparent bg-transparent"
          : "border-b border-espresso/10 bg-cream/92 backdrop-blur-md",
      )}
    >
      <div className="shell flex h-[76px] items-center justify-between gap-6">
        <Logo name={name} tone={transparent ? "light" : "dark"} />

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {siteContent.nav.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors",
                  transparent
                    ? "text-cream/70 hover:text-cream"
                    : "text-espresso/65 hover:text-espresso",
                  active && (transparent ? "text-cream" : "text-espresso"),
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-300",
                    transparent ? "bg-cream" : "bg-espresso",
                    active && "scale-x-100",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-5">
          <span
            className={cn(
              "hidden items-center gap-2 text-[10px] uppercase tracking-[0.16em] xl:flex",
              transparent ? "text-cream/55" : "text-clay",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isOpen ? "bg-sage" : "bg-terracotta/70",
              )}
            />
            {openLabel}
          </span>

          <Button
            asChild
            size="sm"
            variant={transparent ? "light" : "default"}
            className="hidden sm:inline-flex"
          >
            <Link href="/reserve">
              Reserve a table
              <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
            </Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="flex size-9 items-center justify-center lg:hidden">
              <Menu
                className={cn(
                  "size-5",
                  transparent ? "text-cream" : "text-espresso",
                )}
                strokeWidth={1.25}
              />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent className="bg-cream">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="pt-2">
                <Logo name={name} />
              </div>
              <nav className="mt-14 flex flex-col" aria-label="Mobile">
                {siteContent.nav.map((item, index) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className="group flex items-baseline justify-between border-b border-espresso/10 py-4"
                    >
                      <span className="font-serif text-[28px] font-light tracking-[-0.02em] text-espresso">
                        {item.label}
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.2em] text-clay/60">
                        0{index + 1}
                      </span>
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-8">
                <Button asChild className="w-full" size="lg">
                  <SheetClose asChild>
                    <Link href="/reserve">
                      Reserve a table
                      <ArrowUpRight className="size-4" strokeWidth={1.5} />
                    </Link>
                  </SheetClose>
                </Button>
              </div>
              <div className="mt-auto space-y-2 pt-10 text-xs leading-relaxed text-clay">
                <p className="eyebrow text-[9px]">Come say hello</p>
                <p>12, 100 Feet Road, Indiranagar</p>
                <p>Bengaluru 560038</p>
                <div className="flex items-center gap-2 pt-2 text-espresso/70">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isOpen ? "bg-sage" : "bg-terracotta/70",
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

