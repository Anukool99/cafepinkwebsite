import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";

import { Toaster } from "@/components/ui/toaster";
import { getStore } from "@/lib/data";
import { images } from "@/lib/config/content";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#f8f5ef",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStore().getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(base),
    title: {
      default: `${settings.name} — ${settings.tagline}`,
      template: `%s · ${settings.name}`,
    },
    description: settings.description,
    openGraph: {
      title: `${settings.name} — ${settings.tagline}`,
      description: settings.description,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: images.hero,
          width: 2200,
          height: 1500,
          alt: `${settings.name} interior`,
        },
      ],
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${fraunces.variable} ${dmSans.variable} min-h-screen bg-cream font-sans text-espresso antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
