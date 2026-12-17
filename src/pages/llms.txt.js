import { getCollection } from 'astro:content';

export async function GET(context) {
  const site = context.site ?? new URL('https://kpoplives.net');
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const lines = [
    '# KPOP LIVES',
    '',
    '> Independent K-Pop newsroom and cultural criticism magazine covering 5th-gen K-Pop production trends, global world tours, song camps, and fandom culture in English, Korean, Japanese, and Spanish.',
    '',
    '## Editions & URL Structure',
    `- English (Primary): ${new URL('/', site).toString()} (Articles: /posts/{slug}/)`,
    `- Japanese: ${new URL('/jp/', site).toString()} (Articles: /jp/posts/{slug}/)`,
    `- Korean: ${new URL('/ko/', site).toString()} (Articles: /ko/posts/{slug}/)`,
    `- Spanish: ${new URL('/es/', site).toString()} (Articles: /es/posts/{slug}/)`,
    '',
    '## Latest Articles (English — replace /posts/ with /jp/posts/, /ko/posts/, or /es/posts/ for localized editions)',
    ...posts.map((post) => {
      const url = new URL(`/posts/${post.id}/`, site).toString();
      return `- [${post.data.title}](${url}) (${post.data.category}, ${post.data.pubDate.toISOString().slice(0, 10)}): ${post.data.description}`;
    }),
    '',
    '## Featured Japanese Edition Highlights (日本語版 主要ガイド)',
    ...posts.slice(0, 12).map((post) => {
      const jpUrl = new URL(`/jp/posts/${post.id}/`, site).toString();
      const jpTitle = post.data.titleJp || post.data.title;
      return `- [${jpTitle}](${jpUrl}) (${post.data.pubDate.toISOString().slice(0, 10)})`;
    }),
    '',
    '## Policies & Feeds',
    `- RSS Feed: ${new URL('/rss.xml', site).toString()}`,
    `- Sitemap: ${new URL('/sitemap-index.xml', site).toString()}`,
    `- Privacy Policy: ${new URL('/privacy/', site).toString()}`,
    `- Copyright & DMCA Policy: ${new URL('/terms/', site).toString()}`,
    `- Contact: ${new URL('/contact/', site).toString()}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
