import { NOINDEX, SITE_URL } from '$lib/seo';

export const prerender = true;

export function GET() {
  const lines = ['User-agent: *', NOINDEX ? 'Disallow: /' : 'Allow: /', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''];
  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  });
}
