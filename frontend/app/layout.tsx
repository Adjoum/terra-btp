import type { Metadata, Viewport } from "next";

import { AssistantWidget } from "@/components/AssistantWidget";
import { CustomCursor } from "@/components/CustomCursor";
import { SocialSidebar } from "@/components/SocialSidebar";
import { body, display, mono } from "@/lib/fonts";
import { site } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  title: `${site.brand} — ${site.baseline}`,
  description: site.hero.lead,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  other: {
    "msapplication-config": "/browserconfig.xml",
    "msapplication-TileColor": "#0B0D10",
  },
  openGraph: {
    title: `${site.brand} — ${site.baseline}`,
    description: site.hero.lead,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0D10",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body suppressHydrationWarning>
        <CustomCursor />
        {children}
        <SocialSidebar />
        <AssistantWidget />
      </body>
    </html>
  );
}
