import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContentCard } from "@/components/content-card";
import { StructuredData } from "@/components/structured-data";
import { getEntriesBySection, isContentSection } from "@/lib/content";
import { sectionJsonLd } from "@/lib/json-ld";
import { absoluteUrl } from "@/lib/site-config";
import { CONTENT_SECTIONS, SECTION_LABELS, type ContentSection } from "@/types/content";

export const dynamicParams = false;

const SECTION_COPY: Record<ContentSection, string> = {
  blog: "Long-form writing about development, product decisions, and architecture.",
  projects: "Deep dives into products in progress, including decisions and tradeoffs.",
  updates: "Fast status notes around what shipped and what changed recently.",
};

interface SectionPageProps {
  params: Promise<{ section: string }>;
}

function metadataForSection(section: ContentSection): Metadata {
  const title = SECTION_LABELS[section];
  const description = SECTION_COPY[section];
  const url = `/${section}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(url),
      type: "website",
      images: [
        {
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl("/opengraph-image")],
    },
  };
}

export function generateStaticParams() {
  return CONTENT_SECTIONS.map((section) => ({ section }));
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { section: rawSection } = await params;

  if (!isContentSection(rawSection)) {
    return {};
  }

  return metadataForSection(rawSection);
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { section: rawSection } = await params;

  if (!isContentSection(rawSection)) {
    notFound();
  }

  const entries = getEntriesBySection(rawSection);

  return (
    <>
      <StructuredData data={sectionJsonLd(rawSection, entries)} />
      <section className="section-stack">
        <div className="section-heading-row">
          <h1>{SECTION_LABELS[rawSection]}</h1>
          <p>{SECTION_COPY[rawSection]}</p>
        </div>

        {entries.length > 0 ? (
          <div className="content-grid">
            {entries.map((entry) => (
              <ContentCard key={entry.slug} entry={entry} />
            ))}
          </div>
        ) : (
          <article className="empty-state">
            <p>No entries yet in {SECTION_LABELS[rawSection].toLowerCase()}.</p>
            <p>
              Add markdown files to <code>content/{rawSection}</code> and rebuild.
            </p>
            <p>
              <Link href="/">Back to home</Link>
            </p>
          </article>
        )}
      </section>
    </>
  );
}
