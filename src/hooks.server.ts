import type { Handle } from '@sveltejs/kit';
import { assertAdmin } from '$lib/server/auth';

function isAdminPath(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/')
  );
}

export const handle: Handle = async ({ event, resolve }) => {
  if (isAdminPath(event.url.pathname)) {
    event.locals.adminEmail = await assertAdmin(event.request);
  }

  return resolve(event);
};
