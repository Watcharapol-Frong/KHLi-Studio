import type { Handle } from '@sveltejs/kit';
import { assertAdmin } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
  if (event.url.pathname.startsWith('/admin') || event.url.pathname.startsWith('/api/admin')) {
    assertAdmin(event.request);
  }

  return resolve(event);
};
