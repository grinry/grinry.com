# grinry.com

Static-first personal website built with Next.js 16 + TypeScript and exported for Cloudflare Pages.

## Features

- All content entries open at `/p/:slug` (blog, projects, updates).
- Section index pages at `/blog`, `/projects`, `/updates`.
- Extra pages at `/about` and `/archive`.
- Markdown content from `content/**/*.md` with frontmatter.
- Filename date prefixes are supported and stripped from public slugs (example: `2024_04_01_my-post.md` -> `/p/my-post`).
- SEO defaults + per-page metadata.
- Build-time `sitemap.xml` and `robots.txt`.
- Build-time `rss.xml` feed at `/rss.xml`.
- JSON-LD structured data (`WebSite`, section collections, and post schemas).
- PWA manifest + service worker registration.
- Open Graph images from frontmatter (`image`) or dynamically generated per post.
- Optional Google Analytics if `GTAG_ID` (or `gtag_id`) env var is set.

## Content format

Place markdown files in one of:

- `content/blog`
- `content/projects`
- `content/updates`

Filename conventions:

- `remaining-slug.md` -> `/p/remaining-slug`
- `2024_04_01_remaining-slug.md` -> `/p/remaining-slug`
- `2024-04-01-remaining-slug.md` -> `/p/remaining-slug`

Frontmatter schema:

```yaml
---
title: "Post title"
description: "Short summary for SEO and cards"
date: "2026-02-19"
updated: "2026-02-20" # optional
tags: [nextjs, seo] # optional
image: "/images/example.svg" # optional
draft: false # required
---
```

`draft` is required for every entry. Any entry with `draft: true` is excluded from the generated site.

Markdown body supports inline images in posts, for example:

```md
![Alt text](/images/example.png)
```

Place image files in `public/images` (or another `public/` subdirectory) so they resolve correctly in static export.

## Commands

```bash
bun run dev
bun run lint
bun run build
```

## Cloudflare Pages deploy

- Build command: `bun run build`
- Build output directory: `out`
- Recommended env vars:
  - `NEXT_PUBLIC_SITE_URL` (for canonical URLs and sitemap host)
  - `GTAG_ID` (optional, enables `gtag.js` via Next.js `@next/third-parties/google`)


## Inspirations

nice web design for web: https://joshwcomeau.com/
