import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkCjkFriendly from 'remark-cjk-friendly';
import fs from 'node:fs';
import path from 'node:path';
import { remarkBilingual } from './src/plugins/remark-bilingual.mjs';

const SITE_URL = process.env.SITE_URL || 'https://kpoplives.net';

const postsDir = path.resolve('./src/content/posts');
const noindexSlugs = new Set(
  fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith('.md'))
    .filter((f) => {
      const content = fs.readFileSync(path.join(postsDir, f), 'utf8');
      const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      return fm ? /^noindex:\s*true\s*$/m.test(fm[1]) : false;
    })
    .map((f) => f.replace(/\.md$/, ''))
);

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => {
        const m = page.match(/\/posts\/([^/]+)\/?$/);
        if (m && noindexSlugs.has(m[1])) return false;
        return true;
      },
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
