import { env } from '$env/dynamic/public';
import { SITE_META } from '$lib/data/site';

/** Canonical origin, no trailing slash. Override with PUBLIC_SITE_URL. */
export const SITE_URL = resolveSiteUrl(env.PUBLIC_SITE_URL);

/** Pre-launch switch. Set PUBLIC_NOINDEX=true to keep the site out of indexes. */
export const NOINDEX = (env.PUBLIC_NOINDEX ?? '').trim().toLowerCase() === 'true';

export const SITE_NAME = SITE_META.name;

export const SLOGAN = 'เรื่องใกล้ตัว คลี่ด้วยข้อมูล';

export const OG_IMAGE_PATH = '/og/og-default.png';

export const OG_IMAGE_ALT = `${SITE_NAME} — ${SLOGAN}`;

export const OG_IMAGE_WIDTH = '1200';

export const OG_IMAGE_HEIGHT = '630';

function resolveSiteUrl(raw: string | undefined): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^\s]+$/i.test(value)) return value;
  return 'https://khli.studio';
}

/** Absolute URL for a site path (`/` or `/stories/slug`) or an already-absolute URL. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}
