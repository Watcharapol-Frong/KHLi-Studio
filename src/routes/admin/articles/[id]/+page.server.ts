import { error } from '@sveltejs/kit';
import { getArticleById } from '$lib/server/articles';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, platform }) => {
  const article = await getArticleById(platform, params.id);
  if (!article) {
    error(404, 'Article not found in D1');
  }
  return { article };
};
