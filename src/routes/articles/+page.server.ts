import { listArticles } from '$lib/server/articles';
import { loadTaxonomy } from '$lib/server/taxonomy';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ platform }) => {
  const [articles, taxonomy] = await Promise.all([
    listArticles(platform, { status: 'published' }),
    loadTaxonomy(platform)
  ]);
  return {
    articles,
    categories: taxonomy.categories.map((c) => c.name),
    topics: taxonomy.topics.map((t) => ({ name: t.name, color: t.color }))
  };
};
