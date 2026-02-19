import { getAllEntries } from "@/lib/content";
import { absoluteUrl, SITE_CONFIG } from "@/lib/site-config";
import { SECTION_LABELS } from "@/types/content";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatRssDate(value: string): string {
  return new Date(value).toUTCString();
}

function generateRssXml(): string {
  const entries = getAllEntries();
  const feedUrl = absoluteUrl("/rss.xml");
  const siteUrl = absoluteUrl("/");
  const latestDate =
    entries.length > 0
      ? formatRssDate(entries[0].updated ?? entries[0].date)
      : new Date().toUTCString();

  const items = entries
    .map((entry) => {
      const itemUrl = absoluteUrl(entry.url);
      const categories = [SECTION_LABELS[entry.section], ...entry.tags]
        .map((category) => `<category>${escapeXml(category)}</category>`)
        .join("");

      return [
        "<item>",
        `<title>${escapeXml(entry.title)}</title>`,
        `<link>${escapeXml(itemUrl)}</link>`,
        `<guid isPermaLink="true">${escapeXml(itemUrl)}</guid>`,
        `<pubDate>${formatRssDate(entry.updated ?? entry.date)}</pubDate>`,
        `<description>${escapeXml(entry.description)}</description>`,
        categories,
        "</item>",
      ].join("");
    })
    .join("");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${escapeXml(SITE_CONFIG.name)}</title>`,
    `<link>${escapeXml(siteUrl)}</link>`,
    `<description>${escapeXml(SITE_CONFIG.description)}</description>`,
    "<language>en-us</language>",
    `<lastBuildDate>${latestDate}</lastBuildDate>`,
    `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    items,
    "</channel>",
    "</rss>",
    "",
  ].join("");
}

export function GET() {
  return new Response(generateRssXml(), {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
