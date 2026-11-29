import { json } from '@sveltejs/kit';
import { deleteArticle, getArticleById, saveArticle, type ArticleInput } from '$lib/server/articles';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ params, platform }) => {
  const article = await getArticleById(platform, params.id);
  if (!article) return json({ error: 'Not found' }, { status: 404 });
  return json({ article });
};

export const PUT: RequestHandler = async ({ params, request, platform }) => {
  const body = (await request.json()) as ArticleInput;
  try {
    const article = await saveArticle(platform, { ...body, id: params.id });
    return json({ article });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save article';
    return json({ error: message }, { status: 400 });
  }
};

export const DELETE: RequestHandler = async ({ params, platform }) => {
  try {
    await deleteArticle(platform, params.id);
    return json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete';
    return json({ error: message }, { status: 400 });
  }
};
