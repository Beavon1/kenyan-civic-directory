import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import { LanguageProvider } from "@/lib/i18n";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Know Your Leader — Kenya 2027 | Independent Civic Accountability Directory",
    template: "%s | Know Your Leader — Kenya 2027",
  },
  description:
    "Independent, source-linked profiles of Kenya's 2027 General Election aspirants: track records, achievements, controversies, court cases, verified pledges and fact-checked rumours. Non-partisan and free.",
  applicationName: SITE_NAME,
  keywords: [
    "Kenya 2027 election",
    "know your leader Kenya",
    "presidential candidates Kenya 2027",
    "Fred Matiang'i",
    "Edwin Sifuna",
    "Kalonzo Musyoka",
    "Rigathi Gachagua",
    "civic accountability Kenya",
    "voter education 2027",
  ],
  authors: [{ name: "Know Your Leader Editorial Team" }],
  creator: "Know Your Leader",
  publisher: "Know Your Leader",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Know Your Leader — Kenya 2027 | Independent Civic Accountability Directory",
    description:
      "Independent, source-linked record of Kenya's 2027 aspirants: careers, achievements, controversies, court cases and verified pledges. Free, non-partisan, no login.",
    url: "/",
    locale: "en_KE",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Know Your Leader — Kenya 2027 civic accountability directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Know Your Leader — Kenya 2027",
    description:
      "Source-linked, non-partisan voter accountability for the August 2027 General Election.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1E293B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[100] focus:rounded-lg focus:bg-[#1E293B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        <LanguageProvider>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <ServiceWorkerRegistrar />
        </LanguageProvider>
      </body>
    </html>
  );
}
