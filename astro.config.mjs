// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Vercel'de ana domain www; kök domain buraya 308 ile yönlenir
  site: 'https://www.abdurrahmanyesilyurt.com',

  // Türkçe varsayılan dil: / → Türkçe, /en/ → İngilizce
  i18n: {
    locales: ['tr', 'en'],
    defaultLocale: 'tr',
    routing: { prefixDefaultLocale: false },
  },

  // Sıkı CSP (vercel.json) satır içi <style> kabul etmez; tüm CSS harici dosya olarak kalsın.
  build: {
    inlineStylesheets: 'never',
  },

  // Shiki her token için style="" basar (CSP'ye takılır); Prism sadece sınıf adı basar
  markdown: {
    syntaxHighlight: 'prism',
  },

  vite: {
    plugins: [tailwindcss()],
    // Astro küçük <script>'leri HTML'e gömer; CSP (script-src 'self') için hepsi ayrı dosya olsun.
    build: {
      assetsInlineLimit: 0,
    },
  },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'tr',
        locales: { tr: 'tr-TR', en: 'en-US' },
      },
    }),
  ],
});
