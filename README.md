# grinry.com

Static-first personal website built with Next.js 16 + TypeScript and exported for Cloudflare Pages.

## Features

- Slug-based pages:
  - blog posts at `/p/:slug`
  - projects at `/projects/:slug`
  - updates at `/updates/:slug`
- Markdown content from `content/**/*.md` with frontmatter.
- SEO defaults + per-page metadata.
- Build-time `sitemap.xml` and `robots.txt`.
- JSON-LD structured data (`WebSite`, section collections, and post schemas).
- PWA manifest + service worker registration.
- Open Graph images from frontmatter (`image`) or dynamically generated per post.
- Optional Google Analytics if `GTAG_ID` (or `gtag_id`) env var is set.

## Content format

Place markdown files in one of:

- `content/blog`
- `content/projects`
- `content/updates`

Frontmatter schema:

```yaml
---
title: "Post title"
description: "Short summary for SEO and cards"
date: "2026-02-19"
updated: "2026-02-20" # optional
tags: [nextjs, seo] # optional
image: "/images/example.svg" # optional
draft: false # optional
---
```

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
