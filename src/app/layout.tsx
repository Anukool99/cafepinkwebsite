import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Jost } from "next/font/google";

import { Toaster } from "@/components/ui/toaster";
import { getStore } from "@/lib/data";
import { images } from "@/lib/config/content";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
  weight: ["300", "400", "500"],
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
  weight: "400",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#fcfaf7",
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
        className={`${cormorant.variable} ${jost.variable} ${greatVibes.variable} min-h-screen bg-porcelain font-sans text-ink antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
