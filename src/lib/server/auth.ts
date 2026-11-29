import { error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

/**
 * Cloudflare Access (Zero Trust) sets identity headers on requests that
 * passed the Access policy. In local/dev without Access, allow admin when
 * ADMIN_DEV_BYPASS=true (never set this in production).
 */
export function getAccessEmail(request: Request): string | null {
  return (
    request.headers.get('cf-access-authenticated-user-email') ||
    request.headers.get('Cf-Access-Authenticated-User-Email')
  );
}

export function assertAdmin(request: Request): string {
  const email = getAccessEmail(request);
  if (email) return email;

  if (env.ADMIN_DEV_BYPASS === 'true') {
    return 'dev@localhost';
  }

  error(401, 'Unauthorized — configure Cloudflare Access for /admin');
}
