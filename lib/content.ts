import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { cache } from "react";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { z } from "zod";

import {
  CONTENT_SECTIONS,
  type ContentEntry,
  type ContentSection,
  type RenderedContentEntry,
} from "@/types/content";

const CONTENT_DIRECTORY = path.join(process.cwd(), "content");
const MARKDOWN_EXTENSION_REGEX = /\.(md|mdx)$/i;

interface InternalContentEntry extends ContentEntry {
  sourcePath: string;
  rawContent: string;
}

const frontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.string().min(1),
  updated: z.string().min(1).optional(),
  tags: z.array(z.string().min(1)).optional(),
  image: z.string().min(1).optional(),
  draft: z.boolean().optional(),
});

const includeDrafts =
  process.env.INCLUDE_DRAFTS === "true" || process.env.NODE_ENV !== "production";

export function isContentSection(value: string): value is ContentSection {
  return CONTENT_SECTIONS.includes(value as ContentSection);
}

function buildEntryUrl(section: ContentSection, slug: string): string {
  if (section === "blog") {
    return `/p/${slug}`;
  }

  return `/${section}/${slug}`;
}

function normalizeImagePath(image?: string): string | undefined {
  if (!image) {
    return undefined;
  }

  if (image.startsWith("https://") || image.startsWith("http://")) {
    return image;
  }

  return image.startsWith("/") ? image : `/${image}`;
}

function toIsoDate(value: string, sourcePath: string, fieldName: string): string {
  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    throw new Error(
      `Invalid "${fieldName}" value in "${sourcePath}". Expected a valid date string.`,
    );
  }

  return new Date(timestamp).toISOString();
}

function estimateReadingTimeMinutes(markdown: string): number {
  const words = markdown
    .replace(/[#_*`>[\\\]-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / 220));
}

function toPublicEntry(entry: InternalContentEntry): ContentEntry {
  return {
    section: entry.section,
    slug: entry.slug,
    url: entry.url,
    title: entry.title,
    description: entry.description,
    date: entry.date,
    updated: entry.updated,
    tags: entry.tags,
    image: entry.image,
    draft: entry.draft,
    readingTimeMinutes: entry.readingTimeMinutes,
    lastModified: entry.lastModified,
  };
}

const readContentEntries = cache((): InternalContentEntry[] => {
  const entries: InternalContentEntry[] = [];

  for (const section of CONTENT_SECTIONS) {
    const sectionDirectory = path.join(CONTENT_DIRECTORY, section);

    if (!fs.existsSync(sectionDirectory)) {
      continue;
    }

    for (const item of fs.readdirSync(sectionDirectory, { withFileTypes: true })) {
      if (!item.isFile() || !MARKDOWN_EXTENSION_REGEX.test(item.name)) {
        continue;
      }

      const sourcePath = path.join(sectionDirectory, item.name);
      const fileContents = fs.readFileSync(sourcePath, "utf8");
      const { data, content } = matter(fileContents);

      const parsedMetadata = frontmatterSchema.safeParse(data);

      if (!parsedMetadata.success) {
        throw new Error(
          `Invalid frontmatter in "${sourcePath}": ${parsedMetadata.error.message}`,
        );
      }

      const metadata = parsedMetadata.data;
      const slug = item.name.replace(MARKDOWN_EXTENSION_REGEX, "");
      const stats = fs.statSync(sourcePath);

      const entry: InternalContentEntry = {
        section,
        slug,
        url: buildEntryUrl(section, slug),
        title: metadata.title,
        description: metadata.description,
        date: toIsoDate(metadata.date, sourcePath, "date"),
        updated: metadata.updated
          ? toIsoDate(metadata.updated, sourcePath, "updated")
          : undefined,
        tags: metadata.tags ?? [],
        image: normalizeImagePath(metadata.image),
        draft: metadata.draft ?? false,
        readingTimeMinutes: estimateReadingTimeMinutes(content),
        lastModified: stats.mtime.toISOString(),
        sourcePath,
        rawContent: content,
      };

      if (!entry.draft || includeDrafts) {
        entries.push(entry);
      }
    }
  }

  entries.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  return entries;
});

export function getAllEntries(): ContentEntry[] {
  return readContentEntries().map(toPublicEntry);
}

export function getEntriesBySection(section: ContentSection): ContentEntry[] {
  return getAllEntries().filter((entry) => entry.section === section);
}

export function getEntryBySlug(
  section: ContentSection,
  slug: string,
): ContentEntry | undefined {
  return getEntriesBySection(section).find((entry) => entry.slug === slug);
}

async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const processed = await remark()
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, { behavior: "wrap" })
    .use(rehypeStringify)
    .process(markdown);

  return processed.toString();
}

export const getRenderedEntry = cache(
  async (section: ContentSection, slug: string): Promise<RenderedContentEntry | null> => {
    const internalEntry = readContentEntries().find(
      (entry) => entry.section === section && entry.slug === slug,
    );

    if (!internalEntry) {
      return null;
    }

    const html = await renderMarkdownToHtml(internalEntry.rawContent);
    const publicEntry = toPublicEntry(internalEntry);

    return {
      ...publicEntry,
      html,
    };
  },
);
