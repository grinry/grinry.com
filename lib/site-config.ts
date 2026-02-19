const DEFAULT_SITE_URL = "https://grinry.com";

function normalizeSiteUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL;
const configuredTwitterUrl =
  process.env.NEXT_PUBLIC_TWITTER_URL ?? "https://x.com/grinryt";
const configuredGithubUrl =
  process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/grinry";
const configuredYoutubeUrl =
  process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "https://youtube.com/@grinry";
const configuredLinkedinUrl =
  process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://www.linkedin.com/in/grincevicius/";

export const SITE_CONFIG = {
  name: "Rytis Grincevičius",
  headline: "Building products, writing notes, sharing progress.",
  description:
    "Personal website with blog posts, active project logs, and regular updates from ongoing work.",
  url: normalizeSiteUrl(configuredSiteUrl),
  locale: "en_US",
  twitterHandle: "@grinry",
  twitterUrl: configuredTwitterUrl,
  githubUrl: configuredGithubUrl,
  youtubeUrl: configuredYoutubeUrl,
  linkedinUrl: configuredLinkedinUrl,
} as const;

export const GTAG_ID =
  process.env.gtag_id ??
  process.env.GTAG_ID ??
  process.env.NEXT_PUBLIC_GTAG_ID;

export function absoluteUrl(pathname: string): string {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  return new URL(normalizedPath, SITE_CONFIG.url).toString();
}
