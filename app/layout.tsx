import type { Metadata, Viewport } from "next";
import { Archivo, Archivo_Black, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AlGloryThM — Technology community",
    template: "%s — AlGloryThM",
  },
  description:
    "AlGloryThM is a technology community for builders across AI, cybersecurity, blockchain, software, cloud, data and emerging technology.",
  applicationName: "AlGloryThM",
  icons: { icon: "/brand/alglorythm-logo.jpeg", apple: "/brand/alglorythm-logo.jpeg" },
  openGraph: {
    type: "website",
    siteName: "AlGloryThM",
    title: "AlGloryThM — Technology community",
    description:
      "A technology community for builders across AI, cybersecurity, blockchain, software, cloud, data and emerging technology.",
    url: siteUrl,
    images: [{ url: "/brand/alglorythm-logo.jpeg", width: 1024, height: 1024, alt: "AlGloryThM" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AlGloryThM — Technology community",
    description: "Eight technology domains. One ecosystem.",
    images: ["/brand/alglorythm-logo.jpeg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F3EFE4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${archivoBlack.variable} ${mono.variable}`}>
      <body className="font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:border-2 focus:border-ink focus:bg-acid focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
