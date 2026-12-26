import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, Cormorant_Garamond, Alex_Brush } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const alexBrush = Alex_Brush({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: {
    default: "Crochet Dwell | Best Online Crochet Shopping in Pakistan",
    template: "%s | Crochet Dwell"
  },
  description: "Discover the best handmade crochet items & jewelry at Crochet Dwell. Find blankets, winterwear, artisan beaded jewellery, and more at the best crochet items price in Pakistan.",
  keywords: [
    "crochet",
    "crochet items",
    "crochet items price",
    "best crochet items",
    "jewelley",
    "jewelry",
    "hand made jewellery",
    "best handmade jewellery",
    "crochet dwell",
    "best online crochet shopping",
    "best online crochet in pakistan",
    "handmade crochet pakistan",
    "crochet online store"
  ],
  metadataBase: new URL("https://crochetdwell.vercel.app"),
  alternates: {
    canonical: "/"
  },
  icons: {
    icon: [
      { url: '/logo.jpeg', type: 'image/jpeg' },
      { url: '/favicon.ico', type: 'image/x-icon' },
    ],
    shortcut: '/logo.jpeg',
    apple: '/logo.jpeg',
  },
  openGraph: {
    title: "Crochet Dwell | Best Online Handmade Crochet & Jewellery in Pakistan",
    description: "Premium handcrafted crochet bags, toys, necklaces, and earrings made with love. nationwide shipping in Pakistan.",
    url: "https://crochetdwell.vercel.app",
    siteName: "Crochet Dwell",
    images: [
      {
        url: "/logo.jpeg",
        width: 800,
        height: 800,
        alt: "Crochet Dwell Logo & Collection"
      }
    ],
    locale: "en_PK",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Crochet Dwell | Best Online Handmade Crochet & Jewellery in Pakistan",
    description: "Discover handcrafted crochet bags, toys, and artisan beaded jewellery made with love.",
    images: ["/logo.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

import RootLayoutClient from "./RootLayoutClient";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${cormorantGaramond.variable} ${alexBrush.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <RootLayoutClient>{children}</RootLayoutClient>
        <Script
          src="https://chattermate.ai/widget/v1/loader.js"
          data-agent="agt_554abe6e314da7eeac4cdcfd"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
