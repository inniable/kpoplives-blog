import { getCollection } from 'astro:content';

export async function GET() {
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const items = posts.map((post) => {
    const d = post.data;
    return {
      id: post.id,
      cat: d.category,
      d: d.pubDate.toISOString().slice(0, 10),
      t: {
        en: d.title,
        ko: d.titleKo || d.title,
        jp: d.titleJp || d.title,
        es: d.titleEs || d.title,
      },
      s: {
        en: (d.description || '').slice(0, 140),
        ko: (d.descriptionKo || d.description || '').slice(0, 140),
        jp: (d.descriptionJp || d.description || '').slice(0, 140),
        es: (d.descriptionEs || d.description || '').slice(0, 140),
      },
      tags: d.tags || [],
    };
  });

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
