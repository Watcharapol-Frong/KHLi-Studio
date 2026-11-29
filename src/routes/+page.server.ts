import { listArticles } from '$lib/server/articles';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ platform }) => {
  const articles = await listArticles(platform, { status: 'published' });
  return { articles };
};
