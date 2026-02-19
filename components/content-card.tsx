import Link from "next/link";

import { formatDate } from "@/lib/date";
import { SECTION_LABELS } from "@/types/content";
import type { ContentEntry } from "@/types/content";

interface ContentCardProps {
  entry: ContentEntry;
  showSection?: boolean;
}

export function ContentCard({ entry, showSection = false }: ContentCardProps) {
  return (
    <article className="content-card">
      {showSection ? (
        <p className="content-card-section">{SECTION_LABELS[entry.section]}</p>
      ) : null}
      <h2 className="content-card-title">
        <Link href={entry.url}>{entry.title}</Link>
      </h2>
      <p className="content-card-description">{entry.description}</p>
      <p className="content-card-meta">
        <time dateTime={entry.date}>{formatDate(entry.date)}</time>
        <span aria-hidden>·</span>
        <span>{entry.readingTimeMinutes} min read</span>
      </p>
      <p className="content-card-link">
        <Link href={entry.url}>Read</Link>
      </p>
    </article>
  );
}
