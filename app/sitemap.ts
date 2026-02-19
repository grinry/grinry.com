import type { MetadataRoute } from "next";

import { getAllEntries } from "@/lib/content";
import { absoluteUrl } from "@/lib/site-config";
import { CONTENT_SECTIONS } from "@/types/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries = getAllEntries();

  return [
    {
      url: absoluteUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/archive"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    },
    ...CONTENT_SECTIONS.map((section) => ({
      url: absoluteUrl(`/${section}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...entries.map((entry) => ({
      url: absoluteUrl(entry.url),
      lastModified: entry.updated ? new Date(entry.updated) : new Date(entry.lastModified),
      changeFrequency: "weekly" as const,
      priority: entry.section === "blog" ? 0.75 : 0.7,
    })),
  ];
}
