import type { ContentEntry, ContentSection } from "@/types/content";
import { SECTION_LABELS } from "@/types/content";
import { SITE_CONFIG, absoluteUrl } from "@/lib/site-config";

type JsonLd = Record<string, unknown>;

function imageForEntry(entry: ContentEntry): string {
  return entry.image
    ? absoluteUrl(entry.image)
    : absoluteUrl(`${entry.url}/opengraph-image`);
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    inLanguage: "en",
  };
}

export function sectionJsonLd(
  section: ContentSection,
  entries: ContentEntry[],
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SECTION_LABELS[section],
    description: `Latest entries from ${SECTION_LABELS[section].toLowerCase()}.`,
    url: absoluteUrl(`/${section}`),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(entry.url),
      })),
    },
  };
}

export function archiveJsonLd(entries: ContentEntry[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Archive",
    description: "Chronological archive of all published entries.",
    url: absoluteUrl("/archive"),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(entry.url),
      })),
    },
  };
}

export function entryJsonLd(entry: ContentEntry): JsonLd {
  const typeBySection: Record<ContentSection, string> = {
    blog: "BlogPosting",
    projects: "CreativeWork",
    updates: "Article",
  };

  return {
    "@context": "https://schema.org",
    "@type": typeBySection[entry.section],
    headline: entry.title,
    description: entry.description,
    datePublished: entry.date,
    dateModified: entry.updated ?? entry.lastModified,
    url: absoluteUrl(entry.url),
    image: imageForEntry(entry),
    mainEntityOfPage: absoluteUrl(entry.url),
    author: {
      "@type": "Person",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@type": "Person",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };
}
