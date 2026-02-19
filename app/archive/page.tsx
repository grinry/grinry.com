import type { Metadata } from "next";
import Link from "next/link";

import { StructuredData } from "@/components/structured-data";
import { formatDate } from "@/lib/date";
import { getAllEntries } from "@/lib/content";
import { archiveJsonLd } from "@/lib/json-ld";
import { absoluteUrl } from "@/lib/site-config";
import { SECTION_LABELS } from "@/types/content";

export const metadata: Metadata = {
  title: "Archive",
  description: "Chronological archive of all posts, project entries, and updates.",
  alternates: {
    canonical: "/archive",
  },
  openGraph: {
    title: "Archive",
    description: "Chronological archive of all posts, project entries, and updates.",
    type: "website",
    url: absoluteUrl("/archive"),
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: "Archive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Archive",
    description: "Chronological archive of all posts, project entries, and updates.",
    images: [absoluteUrl("/opengraph-image")],
  },
};

function yearFromIsoDate(value: string): string {
  return new Date(value).getUTCFullYear().toString();
}

export default function ArchivePage() {
  const entries = getAllEntries();

  const groupedByYear = entries.reduce<Record<string, typeof entries>>((acc, entry) => {
    const year = yearFromIsoDate(entry.date);

    acc[year] ??= [];
    acc[year].push(entry);

    return acc;
  }, {});

  const years = Object.keys(groupedByYear).sort((a, b) => Number(b) - Number(a));

  return (
    <>
      <StructuredData data={archiveJsonLd(entries)} />
      <section className="section-stack">
        <div className="section-heading-row">
          <h1>Archive</h1>
          <p>Everything published on this site, ordered by date.</p>
        </div>

        {years.length === 0 ? (
          <article className="empty-state">
            <p>No entries yet.</p>
          </article>
        ) : (
          <div className="archive-stack">
            {years.map((year) => (
              <section key={year} className="archive-year">
                <h2>{year}</h2>
                <ul className="archive-list">
                  {groupedByYear[year].map((entry) => (
                    <li key={`${entry.section}-${entry.slug}`}>
                      <p className="archive-item-meta">
                        <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                        <span aria-hidden>·</span>
                        <Link href={`/${entry.section}`}>{SECTION_LABELS[entry.section]}</Link>
                      </p>
                      <p className="archive-item-title">
                        <Link href={entry.url}>{entry.title}</Link>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
