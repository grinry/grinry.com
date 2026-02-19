import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Github, Linkedin, Twitter, Youtube } from "lucide-react";
import { JetBrains_Mono, Sora } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

import { PwaRegister } from "@/components/pwa-register";
import { GTAG_ID, SITE_CONFIG, absoluteUrl } from "@/lib/site-config";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    type: "website",
    locale: SITE_CONFIG.locale,
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.headline,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    creator: SITE_CONFIG.twitterHandle,
    images: [absoluteUrl("/opengraph-image")],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: [{ url: "/favicon.ico" }],
  },
  appleWebApp: {
    capable: true,
    title: SITE_CONFIG.name,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  colorScheme: "normal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sora.variable} ${jetBrainsMono.variable}`}>
        <PwaRegister />
        <div className="site-shell">
          <header className="site-header">
            <div className="site-header-inner">
              <Link className="brand-link" href="/">
                <Image
                  className="brand-logo"
                  src="/logo.png"
                  alt=""
                  width={20}
                  height={20}
                  priority
                />
                <span>Rytis Grincevičius</span>
              </Link>
              <nav className="site-nav" aria-label="Primary">
                {/* <Link href="/projects">Projects</Link> */}
                {/* <Link href="/updates">Updates</Link> */}
                <Link href="/archive">Archive</Link>
                <Link href="/about">About</Link>
              </nav>
            </div>
          </header>
          <main className="site-main">{children}</main>
          <footer className="site-footer">
            <p>© {new Date().getFullYear()} Rytis Grincevičius</p>
            <nav className="site-footer-links" aria-label="Social links">
              <a
                href={SITE_CONFIG.twitterUrl}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="Twitter / X"
              >
                <Twitter size={16} strokeWidth={1.8} aria-hidden />
                <span>Twitter</span>
              </a>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="GitHub"
              >
                <Github size={16} strokeWidth={1.8} aria-hidden />
                <span>GitHub</span>
              </a>
              <a
                href={SITE_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="YouTube"
              >
                <Youtube size={16} strokeWidth={1.8} aria-hidden />
                <span>YouTube</span>
              </a>
              <a
                href={SITE_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="LinkedIn"
              >
                <Linkedin size={16} strokeWidth={1.8} aria-hidden />
                <span>LinkedIn</span>
              </a>
            </nav>
          </footer>
        </div>
        {GTAG_ID ? <GoogleAnalytics gaId={GTAG_ID} /> : null}
      </body>
    </html>
  );
}
