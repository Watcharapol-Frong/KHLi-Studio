import { error } from '@sveltejs/kit';
import { getBindings } from '$lib/server/platform';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ params, platform }) => {
  const env = getBindings(platform);
  if (!env?.MEDIA) {
    error(404, 'Media store unavailable');
  }

  const key = params.key;
  if (!key) error(404, 'Not found');

  const object = await env.MEDIA.get(key);
  if (!object) error(404, 'Not found');

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
};
