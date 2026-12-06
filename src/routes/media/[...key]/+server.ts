import { error } from '@sveltejs/kit';
import { getBindings } from '$lib/server/platform';
import { isAllowedImageMime } from '$lib/server/imageUpload';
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
  headers.set('x-content-type-options', 'nosniff');
  // Media is never a document: block script even if something slips through.
  headers.set('content-security-policy', "default-src 'none'; sandbox");

  // Objects stored before the upload allowlist (or put into R2 by hand) may not
  // be images. Never render those inline on this origin.
  if (!isAllowedImageMime(headers.get('content-type'))) {
    headers.set('content-type', 'application/octet-stream');
    headers.set('content-disposition', 'attachment');
  }

  return new Response(object.body, { headers });
};
