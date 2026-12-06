import { error } from '@sveltejs/kit';
import { getArticleBySlug, listArticles } from '$lib/server/articles';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ params, platform }) => {
  const article = await getArticleBySlug(platform, params.slug);
  if (!article) {
    error(404, 'Article not found');
  }

  const all = await listArticles(platform, { status: 'published' });
  // Same Topic (หมวด) first, then the newest of the rest.
  const others = all
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const related = [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category)
  ].slice(0, 3);

  return { article, related };
};
