import { listArticles } from '$lib/server/articles';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ platform }) => {
  const articles = await listArticles(platform, { status: 'all' });
  return { articles };
};
