## Project

Personal CV site for abdurrahmanyesilyurt.com — static Astro + Tailwind v4, deployed on Vercel.

- All CV content lives in `src/data/cv.ts` (fields are either plain strings or `{ tr, en }`); UI strings in `src/i18n/ui.ts`.
- `/` is Turkish (default locale), `/en/` is English. Both render `src/components/CVPage.astro`.
- Design idea: a dark hall whose only light comes from the screens of his live products. Scrolling walks through the first screen into the light About section, then back into the dark for the projects; Experience and Education share a second light band (`.career` in `CVPage.astro`), and the page ends dark. Keep it that way: colour comes from the product screenshots, the UI itself is only off-white, grey and the light stone tone. No gradients on text or buttons, glows, pills, rounded cards, badges, icon rows or monospace labels. New UI is plain type, hairlines and thin underlined links.
- His portrait is never edited, tinted, projected on or covered with text (he rejected both). It sits only in About, where the ground `--light` (#cbbfb5) is the photo's own background colour, so it needs no frame. The same value is `LIGHT` in the shader in `src/scripts/salon.ts`; change both together.
- Colors are CSS tokens in `src/styles/global.css`: `--ground`, `--ink`, `--ink-2`, `--line`, `--light`. There is no light theme and no toggle; `data-light` on a section (and on the header while it is over one) swaps the tokens. Print is always white.
- Type: Mona Sans (variable width: headings use `font-stretch: 88%`), IBM Plex Mono for blog code only. `global.css` holds tokens, shared layout classes (`.page`, `.section`, `.row`, `.entry-title`), blog prose and print; everything else is in each component's own `<style>` block, which Astro ships as an external file. Scoped styles beat Tailwind utilities, so hide things in print with `.no-print` / `.print-only`, not `print:hidden`.
- The scene: `src/data/salon.ts` holds the screens (textures in `src/assets/isik`, exactly 6 because the shader's `COUNT` is fixed) and camera views, `src/scripts/salon.ts` draws them in raw WebGL2 and lowers its resolution on slow GPUs. `Hero.astro` maps scroll to the walk. About lies over the last 75vh of the stage (`--overlap`) with a transparent ground there, and its text fades in (`--arrive`) as the screen turns to light, so there is no empty screen between them; the stage height (210vh) and `--overlap` belong together. The name's size in `Hero.astro` is also capped by window height so it stays below the bright KOBEDER screen; recheck wide, short windows (1366×641, 1536×695) when a screen or the camera moves. Without WebGL2 the still `src/assets/salon.webp` is shown (also the background of the home share image); retake it when the screens change.
- The opening (`src/scripts/acilis.ts`): the strokes of the AY logo slide in and join, the logo turns into a window onto the hall, and we go in through it while the name and menu come up. The logo's shape is in `src/data/logo.ts`; `public/favicon.svg` is the same drawing, change both together. `public/site.js` decides before first paint whether it plays (`data-intro`): only on a direct visit or reload of a home page, never with a hash, from inside the site or under reduced motion. Any click, key, scroll or touch ends it. Hide what it animates only through `[data-intro]`, so nothing stays hidden if a script fails.
- `src/lib/showcase.ts` sets the project order and screenshots (`src/assets/urunler`, 2160×1350). They share one stage: picking a name on the left switches the screen, on phones (and without JS) they are a sideways strip. Projects without a screenshot are listed under the open-source heading.
- Keep the page short; he found the long white-on-black scroll tiring (it was 17 screens, now 9). Long text sits closed in a `.fold` row (`global.css`) with `<details data-expandable>`; `cv.about.work` and the `core` skills lead the Skills section.
- About text lives in `cv.about` and may only say what the rest of `cv.ts` supports. `cv.summary` is for print and structured data.
- `astro.config.mjs` sets `vite.build.assetsInlineLimit: 0` because Astro otherwise inlines small `<script>`s, which the CSP blocks. Component `<script>`s are fine — they ship as `/_astro/*.js`.
- The print styles (each component's `@media print` plus `global.css`) turn the page into a downloadable CV: experience first (flex `order` in `CVPage.astro`), then projects, skills and education. The scene, About, screenshots, the blog and Contact are not printed; `Hero.astro` has a print-only sheet with name, contact details, summary and facts and each project gets its QR code. Keep page breaks clean: `.keep-together` for short entries; only long entries may split between bullets. Everything folded is a `<details data-expandable>`; `public/site.js` opens it on `beforeprint`, and a `::details-content` print rule is the fallback.
- The PDF buttons (header, phone menu, end of Experience) are plain `download` links to the two-page CVs in `public/cv` (`cvPdf` in `src/i18n/ui.ts`), with his phone number on them, which he chose. The PDFs are built outside the repo, so after changing facts in `cv.ts` have both rebuilt and replace them under the same file names. Printing (Ctrl+P) still uses the print styles above.
- Blog posts live in `src/content/posts/{tr,en}/*.md` (schema in `src/content.config.ts`); the folder sets the language, the file name the slug, and a shared `translationKey` links translations. Routes: `/yazilar/<slug>/`, `/en/writing/<slug>/`, feeds `/rss.xml` and `/en/rss.xml`. Code highlighting must stay on Prism — Shiki emits inline `style` attributes that the CSP blocks.
- Share images are generated at build time by `src/lib/og.ts` (satori → SVG, sharp → PNG): `/og/{tr,en}.png` for the home/blog pages and `/og/<lang>/<slug>.png` per post. satori can't read WOFF2, and it only falls back to the Latin-Ext files (ş, ğ, İ) when they're loaded under a different name in a family stack (`Sans, SansExt`); the static `@fontsource/mona-sans` package is there only for this. `package.json` overrides `fflate` to 0.7.5 because satori pins a vulnerable 0.7.3 — drop the override once satori updates.
- Vercel Web Analytics loads from `/_vercel/insights/script.js` in production builds only; a 404 for it on a local server is expected.
- Skills items are plain strings or `{ label, icon, core }`; `core: true` comes first and brighter. Keep the list at 40 or fewer; the other technologies he uses go in `moreSkills`, which no page shows. `icon` (skills and projects) and `featured` stay in `cv.ts` but the current design doesn't show them.
- Projects (`cv.projects`) only link public pages and store listings — never API, admin, staging or private repo URLs. QR codes are rendered at build time by `src/components/QrCode.astro` (uqr → one SVG path, no inline styles).
- `vercel.json` sends a strict CSP (`default-src 'none'`, no `'unsafe-inline'`). Never add inline `<script>`, `<style>`, `style=""` attributes or `on*=` handlers — put styles in a component `<style>` block and client JS in `public/site.js` or a component `<script>`. `npm run check:csp` enforces this on the build output and runs in CI.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
