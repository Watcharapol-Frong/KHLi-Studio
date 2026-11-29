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
  const related = all.filter((a) => a.slug !== article.slug).slice(0, 3);

  return { article, related };
};
