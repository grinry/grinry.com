import GithubSlugger from "github-slugger";
import fs from "node:fs";
import path from "node:path";

import type { Element, Root } from "hast";
import matter from "gray-matter";
import { toString } from "mdast-util-to-string";
import { cache } from "react";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { visit } from "unist-util-visit";
import { z } from "zod";

import {
  CONTENT_SECTIONS,
  type ContentEntry,
  type ContentHeading,
  type ContentSection,
  type RenderedContentEntry,
} from "@/types/content";

const CONTENT_DIRECTORY = path.join(process.cwd(), "content");
const MARKDOWN_EXTENSION_REGEX = /\.(md|mdx)$/i;
const DATE_PREFIX_REGEX = /^\d{4}[-_]\d{2}[-_]\d{2}(?:[-_]+)?/;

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
  draft: z.boolean().default(false),
});

export function isContentSection(value: string): value is ContentSection {
  return CONTENT_SECTIONS.includes(value as ContentSection);
}

function buildEntryUrl(slug: string): string {
  return `/p/${slug}`;
}

function slugFromFilename(filename: string, sourcePath: string): string {
  const basename = filename.replace(MARKDOWN_EXTENSION_REGEX, "");
  const withoutDatePrefix = basename.replace(DATE_PREFIX_REGEX, "");
  const slug = withoutDatePrefix
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) {
    throw new Error(
      `Unable to generate slug from "${sourcePath}". Add text after the date prefix.`,
    );
  }

  return slug;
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
  const slugToPath = new Map<string, string>();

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
      const slug = slugFromFilename(item.name, sourcePath);

      if (slugToPath.has(slug)) {
        const existingPath = slugToPath.get(slug);

        throw new Error(
          `Duplicate slug "${slug}" generated from "${sourcePath}" and "${existingPath}".`,
        );
      }

      slugToPath.set(slug, sourcePath);
      const stats = fs.statSync(sourcePath);

      const entry: InternalContentEntry = {
        section,
        slug,
        url: buildEntryUrl(slug),
        title: metadata.title,
        description: metadata.description,
        date: toIsoDate(metadata.date, sourcePath, "date"),
        updated: metadata.updated
          ? toIsoDate(metadata.updated, sourcePath, "updated")
          : undefined,
        tags: metadata.tags ?? [],
        image: normalizeImagePath(metadata.image),
        draft: metadata.draft,
        readingTimeMinutes: estimateReadingTimeMinutes(content),
        lastModified: stats.mtime.toISOString(),
        sourcePath,
        rawContent: content,
      };

      if (!entry.draft) {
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

export function getEntryBySlug(slug: string): ContentEntry | undefined {
  return getAllEntries().find((entry) => entry.slug === slug);
}

export function getAllEntrySlugs(): string[] {
  return getAllEntries().map((entry) => entry.slug);
}

function rehypeMarkdownLinksNewTab() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "a") {
        return;
      }

      const href = node.properties?.href;

      if (typeof href !== "string" || href.startsWith("#")) {
        return;
      }

      node.properties = {
        ...node.properties,
        target: "_blank",
        rel: "noopener noreferrer",
      };
    });
  };
}

async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const processed = await remark()
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeMarkdownLinksNewTab)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, { behavior: "wrap" })
    .use(rehypeStringify)
    .process(markdown);

  return processed.toString();
}

function extractHeadings(markdown: string): ContentHeading[] {
  const tree = remark().use(remarkGfm).parse(markdown);
  const slugger = new GithubSlugger();
  const headings: ContentHeading[] = [];

  visit(tree, "heading", (node) => {
    if (node.depth !== 2 && node.depth !== 3) {
      return;
    }

    const text = toString(node).trim();

    if (!text) {
      return;
    }

    headings.push({
      id: slugger.slug(text),
      text,
      level: node.depth,
    });
  });

  return headings;
}

export const getRenderedEntryBySlug = cache(
  async (slug: string): Promise<RenderedContentEntry | null> => {
    const internalEntry = readContentEntries().find((entry) => entry.slug === slug);

    if (!internalEntry) {
      return null;
    }

    const html = await renderMarkdownToHtml(internalEntry.rawContent);
    const headings = extractHeadings(internalEntry.rawContent);
    const publicEntry = toPublicEntry(internalEntry);

    return {
      ...publicEntry,
      html,
      headings,
    };
  },
);
