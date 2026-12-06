import { json } from '@sveltejs/kit';
import { getBindings } from '$lib/server/platform';
import { MAX_UPLOAD_BYTES, sniffImageType } from '$lib/server/imageUpload';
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

  if (file.size === 0) {
    return json({ error: 'File is empty' }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return json(
      { error: `File is too large (max ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB)` },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) {
    return json(
      { error: 'Only JPEG, PNG, GIF, WebP or AVIF images can be uploaded' },
      { status: 415 }
    );
  }

  const key = `articles/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${type.ext}`;

  await env.MEDIA.put(key, bytes, {
    httpMetadata: { contentType: type.mime }
  });

  return json({ key, url: `/media/${key}` });
};
