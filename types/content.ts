export const CONTENT_SECTIONS = ["blog", "projects", "updates"] as const;

export type ContentSection = (typeof CONTENT_SECTIONS)[number];

export const SECTION_LABELS: Record<ContentSection, string> = {
  blog: "Blog",
  projects: "Projects",
  updates: "Updates",
};

export interface ContentFrontmatter {
  title: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  image?: string;
  draft: boolean;
}

export interface ContentEntry extends ContentFrontmatter {
  section: ContentSection;
  slug: string;
  url: string;
  readingTimeMinutes: number;
  lastModified: string;
}

export interface ContentHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedContentEntry extends ContentEntry {
  html: string;
  headings: ContentHeading[];
}
