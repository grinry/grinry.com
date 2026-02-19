
import { ContentCard } from "@/components/content-card";
import { StructuredData } from "@/components/structured-data";
import { getAllEntries } from "@/lib/content";
import { websiteJsonLd } from "@/lib/json-ld";
import { SITE_CONFIG } from "@/lib/site-config";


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
    </>
  );
}
