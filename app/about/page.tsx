import type { Metadata } from "next";
import { Github, Linkedin, Twitter, Youtube } from "lucide-react";

import { StructuredData } from "@/components/structured-data";
import { websiteJsonLd } from "@/lib/json-ld";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `About ${SITE_CONFIG.name}, current work, and what this website publishes.`,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About | ${SITE_CONFIG.name}`,
    description: `About ${SITE_CONFIG.name}, current work, and what this website publishes.`,
    type: "website",
    url: absoluteUrl("/about"),
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `About | ${SITE_CONFIG.name}`,
    description: `About ${SITE_CONFIG.name}, current work, and what this website publishes.`,
    images: [absoluteUrl("/opengraph-image")],
  },
};

export default function AboutPage() {
  return (
    <>
      <StructuredData data={websiteJsonLd()} />
      <section className="section-stack">
        <div className="section-heading-row">
          <h1>About</h1>
          <p>Short bio and the best places to follow my work.</p>
        </div>

        <article className="markdown md:max-w-xl">
          <p>
            I am a web developer focused on building fast, practical products for the web. Over
            the years I have worked with both traditional web stacks and Web3 projects.
          </p>
          <p>
            Outside client and product work, I build games as a side project and share technical
            notes from what I learn while shipping.
          </p>

          <h2>Find me online</h2>
          <div className="about-links">
            <a href={SITE_CONFIG.twitterUrl} target="_blank" rel="noopener noreferrer me">
              <Twitter size={16} strokeWidth={1.8} aria-hidden />
              <span>Twitter</span>
            </a>
            <a href={SITE_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer me">
              <Github size={16} strokeWidth={1.8} aria-hidden />
              <span>GitHub</span>
            </a>
            <a href={SITE_CONFIG.youtubeUrl} target="_blank" rel="noopener noreferrer me">
              <Youtube size={16} strokeWidth={1.8} aria-hidden />
              <span>YouTube</span>
            </a>
            <a href={SITE_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer me">
              <Linkedin size={16} strokeWidth={1.8} aria-hidden />
              <span>LinkedIn</span>
            </a>
          </div>
        </article>
      </section>
    </>
  );
}
