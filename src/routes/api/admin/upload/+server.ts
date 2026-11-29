import { json } from '@sveltejs/kit';
import { getBindings } from '$lib/server/platform';
import type { RequestHandler } from './$types';

export const prerender = false;

export const POST: RequestHandler = async ({ request, platform }) => {
  const env = getBindings(platform);
  if (!env?.MEDIA) {
    return json({ error: 'R2 MEDIA binding unavailable' }, { status: 503 });
  }

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return json({ error: 'Missing file' }, { status: 400 });
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const safeExt = ext.replace(/[^a-z0-9]/g, '') || 'bin';
  const key = `articles/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;

  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: file.type || 'application/octet-stream'
    }
  });

  return json({ key, url: `/media/${key}` });
};
