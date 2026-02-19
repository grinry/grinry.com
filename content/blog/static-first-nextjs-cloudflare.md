---
title: "Static-first Next.js on Cloudflare Pages"
description: "What changed in my setup to keep Next.js static, fast, and easy to deploy on Cloudflare Pages."
date: "2026-02-19"
tags:
  - nextjs
  - cloudflare
  - seo
image: "/images/og-static-nextjs.svg"
---

I moved the site to a static-first architecture so deployments stay predictable.

## Core choices

- `output: 'export'` in Next.js config.
- File-based content in `content/` with frontmatter metadata.
- Dynamic routes generated from markdown slugs.

## Why this works well on Cloudflare Pages

Cloudflare Pages is excellent at serving immutable static assets globally. By prebuilding all slug pages, there is no runtime coupling to a Node server.

## Publishing workflow

1. Add a markdown file in `content/blog`.
2. Provide frontmatter (`title`, `description`, `date`, optional `image`).
3. Build and deploy.

The sitemap and metadata are generated automatically from the same content source.
