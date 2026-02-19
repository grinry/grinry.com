import type { Metadata } from "next";
import { Facebook, Linkedin, Twitter } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { StructuredData } from "@/components/structured-data";
import { formatDate } from "@/lib/date";
import {
  getAllEntries,
  getAllEntrySlugs,
  getEntryBySlug,
  getRenderedEntryBySlug,
} from "@/lib/content";
import { entryJsonLd } from "@/lib/json-ld";
import { absoluteUrl } from "@/lib/site-config";
import { SECTION_LABELS } from "@/types/content";

export const dynamicParams = false;

interface ContentPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllEntrySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ContentPageProps): Promise<Metadata> {
  const { slug } = await params;

  const entry = getEntryBySlug(slug);

  if (!entry) {
    return {};
  }

  const imageUrl = absoluteUrl(entry.image ?? `${entry.url}/opengraph-image`);
  const isArticle = entry.section !== "projects";
  const openGraph = isArticle
    ? {
        title: entry.title,
        description: entry.description,
        type: "article" as const,
        url: absoluteUrl(entry.url),
        publishedTime: entry.date,
        modifiedTime: entry.updated,
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: entry.title,
          },
        ],
      }
    : {
        title: entry.title,
        description: entry.description,
        type: "website" as const,
        url: absoluteUrl(entry.url),
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: entry.title,
          },
        ],
      };

  return {
    title: entry.title,
    description: entry.description,
    alternates: {
      canonical: entry.url,
    },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [imageUrl],
    },
  };
}

export default async function ContentPage({ params }: ContentPageProps) {
  const { slug } = await params;
  const entry = await getRenderedEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  const entries = getAllEntries();
  const currentIndex = entries.findIndex((item) => item.slug === entry.slug);
  const nextEntry = currentIndex >= 0 ? entries[currentIndex + 1] : undefined;
  const shareUrl = absoluteUrl(entry.url);
  const encodedShareUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(entry.title);

  return (
    <>
      <StructuredData data={entryJsonLd(entry)} />
      <article className="post-shell">
        <div className="post-layout">
          <div className="post-main">
            <p className="post-eyebrow">
              <Link href={`/${entry.section}`}>{SECTION_LABELS[entry.section]}</Link>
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
            <ul className="tag-list" aria-label="Entry category and tags">
              <li>
                <Link href={`/${entry.section}`}>{SECTION_LABELS[entry.section]}</Link>
              </li>
              {entry.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>

            <div className="markdown" dangerouslySetInnerHTML={{ __html: entry.html }} />

            {nextEntry ? (
              <nav className="post-next" aria-label="Next post">
                <p className="post-next-label">Next post</p>
                <p className="post-next-link">
                  <Link href={nextEntry.url}>{nextEntry.title}</Link>
                </p>
                <p className="post-next-meta">
                  <Link href={`/${nextEntry.section}`}>{SECTION_LABELS[nextEntry.section]}</Link>
                </p>
              </nav>
            ) : null}
          </div>

          <aside className="post-toc" aria-label="Post navigation">
            <div className="post-toc-inner">
              {entry.headings.length > 0 ? (
                <>
                <p className="post-toc-label">Contents</p>
                <ul className="post-toc-list">
                  {entry.headings.map((heading) => (
                    <li
                      key={heading.id}
                      className={`post-toc-item post-toc-level-${heading.level}`}
                    >
                      <a href={`#${heading.id}`}>{heading.text}</a>
                    </li>
                  ))}
                </ul>
                </>
              ) : null}

              <nav className="post-share post-share-sidebar" aria-label="Share this post">
                <p className="post-share-label">Share</p>
                <div className="post-share-links">
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${encodedTitle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on Twitter"
                  >
                    <Twitter size={15} strokeWidth={1.8} aria-hidden />
                    <span>Twitter</span>
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedShareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on LinkedIn"
                  >
                    <Linkedin size={15} strokeWidth={1.8} aria-hidden />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on Facebook"
                  >
                    <Facebook size={15} strokeWidth={1.8} aria-hidden />
                    <span>Facebook</span>
                  </a>
                </div>
              </nav>
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
