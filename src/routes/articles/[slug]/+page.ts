import { error } from '@sveltejs/kit';
import { ARTICLES, articleBySlug } from '$lib/data/articles';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => {
  return ARTICLES.map((a) => ({ slug: a.slug }));
};

export const load: PageLoad = ({ params }) => {
  const article = articleBySlug(params.slug);
  if (!article) {
    error(404, 'Article not found');
  }
  const related = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);
  return { article, related };
};
