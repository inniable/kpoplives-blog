import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkCjkFriendly from 'remark-cjk-friendly';
import { remarkBilingual } from './src/plugins/remark-bilingual.mjs';

const SITE_URL = process.env.SITE_URL || 'https://kpoplives.net';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          ko: 'ko',
          jp: 'ja',
          es: 'es',
        },
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkCjkFriendly, remarkBilingual],
    shikiConfig: {
      theme: 'tokyo-night',
    },
  },
});
