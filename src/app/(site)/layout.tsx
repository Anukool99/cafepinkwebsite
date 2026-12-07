import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { getStore } from "@/lib/data";
import { getOpenStatus } from "@/lib/reservations/availability";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStore().getSettings();
  const status = getOpenStatus(settings);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-espresso focus:px-4 focus:py-2 focus:text-[10px] focus:uppercase focus:tracking-[0.18em] focus:text-cream"
      >
        Skip to content
      </a>
      <Navbar name={settings.name} openLabel={status.label} isOpen={status.open} />
      <main id="main-content">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFab number={settings.whatsapp} name={settings.name} />
    </>
  );
}
