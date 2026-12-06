import { error, isHttpError } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

/**
 * Admin auth for /admin and /api/admin.
 *
 * Cloudflare Access puts a signed JWT on every request that passed the Access
 * policy (`Cf-Access-Jwt-Assertion` header, and the `CF_Authorization` cookie).
 * We verify that JWT's signature against the team's public keys and check its
 * issuer, audience (the Access application's AUD tag) and expiry. The plain
 * `Cf-Access-Authenticated-User-Email` header is never trusted on its own,
 * because anyone who reaches the origin without passing through Access (for
 * example a *.pages.dev URL) can set it.
 *
 * Required in production (Pages > Settings > Variables, as secrets or vars):
 *   CF_ACCESS_TEAM_DOMAIN  e.g. https://khli.cloudflareaccess.com
 *   CF_ACCESS_AUD          the Access application's "Application Audience (AUD) Tag"
 *
 * Local dev without Access: ADMIN_DEV_BYPASS=true. The bypass only works under
 * `vite dev` (`dev` from $app/environment is false in every built bundle), so
 * setting the variable on Cloudflare Pages has no effect.
 */

function devBypassEnabled(): boolean {
  return dev && env.ADMIN_DEV_BYPASS === 'true';
}

let jwksCache: { teamDomain: string; jwks: JWTVerifyGetKey } | null = null;

function normalizeTeamDomain(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  return trimmed.startsWith('https://') ? trimmed : `https://${trimmed.replace(/^http:\/\//, '')}`;
}

function getJwks(teamDomain: string): JWTVerifyGetKey {
  if (!jwksCache || jwksCache.teamDomain !== teamDomain) {
    jwksCache = {
      teamDomain,
      jwks: createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`))
    };
  }
  return jwksCache.jwks;
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=') || null;
  }
  return null;
}

function getAccessToken(request: Request): string | null {
  return request.headers.get('cf-access-jwt-assertion') || readCookie(request, 'CF_Authorization');
}

/**
 * Returns the verified admin email, or throws a 401/500 HttpError.
 */
export async function assertAdmin(request: Request): Promise<string> {
  const teamDomainRaw = env.CF_ACCESS_TEAM_DOMAIN;
  const audience = env.CF_ACCESS_AUD;

  if (!teamDomainRaw || !audience) {
    if (devBypassEnabled()) return 'dev@localhost';
    console.error('Admin auth: CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD must be set');
    error(500, 'Admin auth is not configured');
  }

  const token = getAccessToken(request);
  if (!token) {
    if (devBypassEnabled()) return 'dev@localhost';
    error(401, 'Unauthorized — sign in through Cloudflare Access');
  }

  const teamDomain = normalizeTeamDomain(teamDomainRaw);
  try {
    const { payload } = await jwtVerify(token, getJwks(teamDomain), {
      issuer: teamDomain,
      audience: audience.trim(),
      algorithms: ['RS256']
    });
    const email = typeof payload.email === 'string' ? payload.email : null;
    if (!email) error(401, 'Unauthorized — Access token has no email');
    return email;
  } catch (err) {
    if (isHttpError(err)) throw err;
    console.warn('Admin auth: Access JWT rejected', err instanceof Error ? err.message : err);
    error(401, 'Unauthorized — invalid Cloudflare Access token');
  }
}
