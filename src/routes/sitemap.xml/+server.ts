import { listArticles } from '$lib/server/articles';
import { STORIES } from '$lib/data/stories';
import { absoluteUrl } from '$lib/seo';
import type { RequestHandler } from './$types';

export const prerender = false;

interface SitemapEntry {
  path: string;
  lastmod?: string;
}

export const GET: RequestHandler = async ({ platform }) => {
  const articles = await listArticles(platform, { status: 'published' });
  const articleDates = articles.map((article) => article.publishedAt).filter(Boolean);
  const storyDates = STORIES.map((story) => story.publishedAt);
  const latest = (dates: string[]) => (dates.length ? dates.reduce((a, b) => (a > b ? a : b)) : undefined);

  const entries: SitemapEntry[] = [
    { path: '/', lastmod: latest([...articleDates, ...storyDates]) },
    { path: '/about' },
    { path: '/articles', lastmod: latest(articleDates) },
    ...articles.map((article) => ({
      path: `/articles/${article.slug}`,
      lastmod: article.publishedAt || undefined
    })),
    { path: '/stories', lastmod: latest(storyDates) },
    ...STORIES.map((story) => ({ path: `/stories/${story.slug}`, lastmod: story.publishedAt }))
  ];

  const urls = entries.map((entry) => {
    const lines = ['  <url>', `    <loc>${xmlEscape(absoluteUrl(entry.path))}</loc>`];
    if (entry.lastmod) lines.push(`    <lastmod>${xmlEscape(entry.lastmod)}</lastmod>`);
    lines.push('  </url>');
    return lines.join('\n');
  });

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    ''
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};

function xmlEscape(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
