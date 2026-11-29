import { json } from '@sveltejs/kit';
import { listArticles, saveArticle, type ArticleInput } from '$lib/server/articles';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ platform }) => {
  const articles = await listArticles(platform, { status: 'all' });
  return json({ articles });
};

export const POST: RequestHandler = async ({ request, platform }) => {
  const body = (await request.json()) as ArticleInput;
  try {
    const article = await saveArticle(platform, body);
    return json({ article }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save article';
    return json({ error: message }, { status: 400 });
  }
};
