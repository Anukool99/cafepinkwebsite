"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UtensilsCrossed,
} from "lucide-react";

import { Logo } from "@/components/site/logo";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarDays },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1" aria-label="Dashboard">
      {links.map((link) => {
        const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 border-l-2 px-5 py-3 text-[12px] transition-colors",
              active
                ? "border-terracotta bg-cream/[0.06] text-cream"
                : "border-transparent text-cream/50 hover:bg-cream/[0.03] hover:text-cream/85",
            )}
          >
            <link.icon className="size-4" strokeWidth={1.4} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch("/api/admin/logout", { method: "POST" });
        router.replace("/admin/login");
        router.refresh();
      }}
      className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-cream/45 transition-colors hover:text-cream/80 disabled:opacity-50"
    >
      <LogOut className="size-3.5" strokeWidth={1.5} />
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function AdminSidebar({ email, cafeName }: { email: string; cafeName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-espresso lg:flex">
        <div className="px-5 pb-8 pt-6">
          <Logo name={cafeName} tone="light" href="/admin" />
          <p className="mt-6 text-[8px] uppercase tracking-[0.28em] text-cream/30">
            Staff dashboard
          </p>
        </div>
        <NavLinks />
        <div className="mt-auto space-y-4 border-t border-cream/10 p-5">
          <div>
            <p className="text-[8px] uppercase tracking-[0.18em] text-cream/30">Signed in</p>
            <p className="mt-1 truncate text-[11px] text-cream/65">{email}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-cream/45 transition-colors hover:text-cream/80"
            >
              <ExternalLink className="size-3.5" strokeWidth={1.5} />
              View site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-espresso px-4 lg:hidden">
        <Logo name={cafeName} tone="light" href="/admin" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="flex size-9 items-center justify-center text-cream">
            <Menu className="size-5" strokeWidth={1.25} />
            <span className="sr-only">Open dashboard menu</span>
          </SheetTrigger>
          <SheetContent className="bg-espresso text-cream [&>button]:text-cream/60">
            <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
            <Logo name={cafeName} tone="light" href="/admin" />
            <div className="mt-10">
              <NavLinks onNavigate={() => setOpen(false)} />
            </div>
            <div className="mt-auto space-y-4 border-t border-cream/10 pt-5">
              <p className="truncate text-[11px] text-cream/55">{email}</p>
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-cream/45"
                >
                  <ExternalLink className="size-3.5" strokeWidth={1.5} />
                  View site
                </Link>
                <LogoutButton />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
