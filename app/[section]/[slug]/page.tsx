import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { StructuredData } from "@/components/structured-data";
import { formatDate } from "@/lib/date";
import {
  getEntriesBySection,
  getEntryBySlug,
  getRenderedEntry,
  isContentSection,
} from "@/lib/content";
import { entryJsonLd } from "@/lib/json-ld";
import { absoluteUrl } from "@/lib/site-config";
import { SECTION_LABELS } from "@/types/content";

export const dynamicParams = false;
const NON_BLOG_SECTIONS = ["projects", "updates"] as const;

interface ContentPageProps {
  params: Promise<{ section: string; slug: string }>;
}

export function generateStaticParams() {
  return NON_BLOG_SECTIONS.flatMap((section) =>
    getEntriesBySection(section).map((entry) => ({
      section,
      slug: entry.slug,
    })),
  );
}

export async function generateMetadata({ params }: ContentPageProps): Promise<Metadata> {
  const { section: rawSection, slug } = await params;

  if (!isContentSection(rawSection)) {
    return {};
  }

  const entry = getEntryBySlug(rawSection, slug);

  if (!entry) {
    return {};
  }

  const imageUrl = absoluteUrl(entry.image ?? `${entry.url}/opengraph-image`);

  return {
    title: entry.title,
    description: entry.description,
    alternates: {
      canonical: entry.url,
    },
    openGraph: {
      title: entry.title,
      description: entry.description,
      type: "website",
      url: absoluteUrl(entry.url),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: entry.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [imageUrl],
    },
  };
}

export default async function ContentPage({ params }: ContentPageProps) {
  const { section: rawSection, slug } = await params;

  if (!isContentSection(rawSection) || rawSection === "blog") {
    notFound();
  }

  const entry = await getRenderedEntry(rawSection, slug);

  if (!entry) {
    notFound();
  }

  return (
    <>
      <StructuredData data={entryJsonLd(entry)} />
      <article className="post-shell">
        <p className="post-eyebrow">
          <Link href={`/${rawSection}`}>{SECTION_LABELS[rawSection]}</Link>
        </p>
        <h1>{entry.title}</h1>
        <p className="post-description">{entry.description}</p>
        <p className="post-meta">
          <time dateTime={entry.date}>{formatDate(entry.date)}</time>
          <span aria-hidden>·</span>
          <span>{entry.readingTimeMinutes} min read</span>
          {entry.updated ? (
            <>
              <span aria-hidden>·</span>
              <span>Updated {formatDate(entry.updated)}</span>
            </>
          ) : null}
        </p>
        {entry.tags.length > 0 ? (
          <ul className="tag-list" aria-label="Tags">
            {entry.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}

        <div className="markdown" dangerouslySetInnerHTML={{ __html: entry.html }} />
      </article>
    </>
  );
}
