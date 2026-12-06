import { json } from '@sveltejs/kit';
import { getBindings } from '$lib/server/platform';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ platform, url }) => {
  const env = getBindings(platform);
  if (!env?.MEDIA) {
    return json({ error: 'R2 MEDIA binding unavailable', items: [] }, { status: 503 });
  }

  const prefix = url.searchParams.get('prefix') || 'articles/';
  const items: Array<{
    key: string;
    url: string;
    size: number;
    uploaded: string | null;
  }> = [];

  let cursor: string | undefined;
  do {
    const listed = await env.MEDIA.list({ prefix, cursor, limit: 1000 });
    for (const obj of listed.objects) {
      items.push({
        key: obj.key,
        url: `/media/${obj.key}`,
        size: obj.size,
        uploaded: obj.uploaded ? obj.uploaded.toISOString() : null
      });
    }
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  items.sort((a, b) => {
    const at = a.uploaded ? Date.parse(a.uploaded) : 0;
    const bt = b.uploaded ? Date.parse(b.uploaded) : 0;
    return bt - at;
  });

  return json({ items });
};

export const DELETE: RequestHandler = async ({ platform, url }) => {
  const env = getBindings(platform);
  if (!env?.MEDIA) {
    return json({ error: 'R2 MEDIA binding unavailable' }, { status: 503 });
  }

  const key = url.searchParams.get('key') ?? '';
  // Only files uploaded through the admin live under articles/.
  if (!key.startsWith('articles/') || key.includes('..')) {
    return json({ error: 'Invalid key' }, { status: 400 });
  }

  await env.MEDIA.delete(key);
  return json({ ok: true });
};
