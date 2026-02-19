import Link from "next/link";

import { ContentCard } from "@/components/content-card";
import { StructuredData } from "@/components/structured-data";
import { getAllEntries, getEntriesBySection } from "@/lib/content";
import { websiteJsonLd } from "@/lib/json-ld";
import { SITE_CONFIG } from "@/lib/site-config";
import { CONTENT_SECTIONS, SECTION_LABELS } from "@/types/content";

const SECTION_DESCRIPTIONS = {
  blog: "Long-form posts about engineering, product strategy, and internet craftsmanship.",
  projects: "The products I am currently building and how they are evolving over time.",
  updates: "Short check-ins on what shipped, what changed, and what is next.",
} as const;

export default function HomePage() {
  const latestEntries = getAllEntries().slice(0, 6);

  return (
    <>
      <StructuredData data={websiteJsonLd()} />
      <section className="hero-section">
        <p className="hero-kicker">Personal site</p>
        <h1>{SITE_CONFIG.headline}</h1>
        <p>{SITE_CONFIG.description}</p>
      </section>

      <section className="section-stack">
        <div className="section-heading-row">
          <h2>Latest posts</h2>
        </div>
        {latestEntries.length > 0 ? (
          <div className="content-grid">
            {latestEntries.map((entry) => (
              <ContentCard key={`${entry.section}-${entry.slug}`} entry={entry} showSection />
            ))}
          </div>
        ) : (
          <p>No content yet. Add .md files inside the content folder to start publishing.</p>
        )}
      </section>

      <section className="section-stack">
        <div className="section-heading-row">
          <h2>Browse by section</h2>
        </div>
        <div className="section-grid">
          {CONTENT_SECTIONS.map((section) => {
            const count = getEntriesBySection(section).length;

            return (
              <article key={section} className="section-tile">
                <h3>
                  <Link href={`/${section}`}>{SECTION_LABELS[section]}</Link>
                </h3>
                <p>{SECTION_DESCRIPTIONS[section]}</p>
                <p className="section-tile-meta">{count} published posts</p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
