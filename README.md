<div align="center">

# abdurrahmanyesilyurt.com

Source code of my personal CV website — **[abdurrahmanyesilyurt.com](https://www.abdurrahmanyesilyurt.com)**

[![CI](https://github.com/abdurrahmanyesilyurt/abdurrahmanyesilyurt.com/actions/workflows/ci.yml/badge.svg)](https://github.com/abdurrahmanyesilyurt/abdurrahmanyesilyurt.com/actions/workflows/ci.yml)
[![Mozilla Observatory](https://img.shields.io/mozilla-observatory/grade/www.abdurrahmanyesilyurt.com?publish&label=security%20headers)](https://developer.mozilla.org/en-US/observatory/analyze?host=www.abdurrahmanyesilyurt.com)
![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f7d4f)](LICENSE)

</div>

![The homepage: product screens lighting a dark hall](.github/assets/screenshot-dark.png)

![The About section](.github/assets/screenshot-light.png)

## Features

- **Bilingual.** Turkish at `/`, English at `/en/`, with `hreflang` alternates and a sitemap.
- **One content file.** All CV data lives in a typed [`src/data/cv.ts`](src/data/cv.ts); both languages sit side by side.
- **CV download.** The PDF button downloads a two-page CV in the page's language ([`public/cv`](public/cv)).
- **Print-ready.** <kbd>Ctrl</kbd>+<kbd>P</kbd> prints the page itself as a clean A4 CV, with contact details at the top.
- **A hall lit by real products.** The home page opens in a dark hall whose only light comes from the screens of live products: one WebGL2 fragment shader, no 3D library ([`src/scripts/salon.ts`](src/scripts/salon.ts)). Scrolling walks through a screen into the About section. Browsers without WebGL2 get a still image.
- **QR codes in print.** Each project on the printed CV carries a QR code to its public page, generated at build time (no third-party service).
- **Writing.** A Markdown blog in both languages with RSS feeds, reading time and Prism syntax highlighting (class-based, so it works under the strict CSP).
- **Static and fast.** No client-side framework; the site's own JavaScript is a few small files for the scene, the opening, the menu and printing.
- **Accessible.** Semantic HTML, skip link, visible focus states and `prefers-reduced-motion` support.
- **Search- and share-friendly.** Canonical URLs, schema.org `Person` and `BlogPosting` data, and share images generated at build time for each language and each blog post.

## Security

The site is static, but it is configured like a production application.

| Area | What's in place |
| --- | --- |
| Content Security Policy | `default-src 'none'` without `'unsafe-inline'`: every script, style and font is served from the site's own origin. [`scripts/check-csp.mjs`](scripts/check-csp.mjs) fails CI if inline code ever appears in the build. |
| HTTP headers | HSTS (2 years), `X-Frame-Options: DENY` with `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP and CORP. See [`vercel.json`](vercel.json). |
| Privacy | Fonts are bundled with the site. Visits are counted with cookieless, first-party Vercel Web Analytics; no trackers, cookies or third-party requests. |
| Supply chain | Dependabot version and security updates, GitHub Actions pinned to commit SHAs, read-only workflow token. |
| Code scanning | CodeQL analysis, secret scanning with push protection. |
| Disclosure | [`SECURITY.md`](SECURITY.md) and [`/.well-known/security.txt`](public/.well-known/security.txt) (RFC 9116) with private vulnerability reporting. |

Check it yourself on [securityheaders.com](https://securityheaders.com/?q=www.abdurrahmanyesilyurt.com&followRedirects=on) or [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=www.abdurrahmanyesilyurt.com).

## Tech stack

[Astro 7](https://astro.build) (static output) · [Tailwind CSS 4](https://tailwindcss.com) · TypeScript · [Fontsource](https://fontsource.org) (Mona Sans, IBM Plex Mono) · [Vercel](https://vercel.com) · GitHub Actions

## Project structure

```text
src/
├── data/cv.ts           # all CV content (TR + EN)
├── data/salon.ts        # screens and camera positions of the opening scene
├── content/posts/       # blog posts: tr/*.md and en/*.md
├── i18n/ui.ts           # interface strings
├── components/          # page sections (Hero, About, Projects, ...)
├── layouts/Base.astro   # <head>: meta tags, fonts, structured data
├── scripts/             # the scene (WebGL2) and the opening animation
├── lib/                 # project order and screenshots, posts, share images, RSS
├── pages/               # / (tr), /en/, /yazilar/, /en/writing/, RSS, 404
└── styles/global.css    # design tokens, prose, code theme, print styles
public/
├── cv/                  # the two-page CVs behind the PDF button (TR + EN)
├── site.js              # menu, print and opening helpers
└── .well-known/security.txt
scripts/check-csp.mjs    # CI guard for the Content Security Policy
vercel.json              # security headers and caching
```

## Local development

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev         # http://localhost:4321
npm run check       # type-check
npm run build       # static output in dist/
npm run check:csp   # make sure the build works under the strict CSP
```

## Updating the CV

Edit [`src/data/cv.ts`](src/data/cv.ts). Each text field is either a plain string (the same in both languages) or a `{ tr, en }` pair. A new entry in `projects` shows up on its own in the open-source list; to show it large, add its screenshot to [`src/lib/showcase.ts`](src/lib/showcase.ts).

## Writing a post

Add a Markdown file to `src/content/posts/tr/` or `src/content/posts/en/`. The file name becomes the URL (`/yazilar/<name>/` or `/en/writing/<name>/`).

```md
---
title: Post title
description: One or two sentences for the list, search results and link previews.
date: 2026-09-11
tags: [security, astro]
translationKey: my-post   # same key in both languages links the translations
draft: false              # drafts only show on the dev server
---
```

## Deployment

Vercel builds and deploys every push to `main`, and every pull request gets a preview deployment. Headers and caching rules live in [`vercel.json`](vercel.json).

## License

The code is available under the [MIT License](LICENSE). The CV content in `src/data/cv.ts` and all personal information are © Abdurrahman Yeşilyurt and are not covered by the license.
