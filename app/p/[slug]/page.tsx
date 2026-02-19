import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { StructuredData } from "@/components/structured-data";
import { formatDate } from "@/lib/date";
import { getEntriesBySection, getEntryBySlug, getRenderedEntry } from "@/lib/content";
import { entryJsonLd } from "@/lib/json-ld";
import { absoluteUrl } from "@/lib/site-config";

export const dynamicParams = false;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getEntriesBySection("blog").map((entry) => ({
    slug: entry.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;

  const entry = getEntryBySlug("blog", slug);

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
      type: "article",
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
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [imageUrl],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;

  const entry = await getRenderedEntry("blog", slug);

  if (!entry) {
    notFound();
  }

  return (
    <>
      <StructuredData data={entryJsonLd(entry)} />
      <article className="post-shell">
        <p className="post-eyebrow">
          <Link href="/blog">Blog</Link>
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
