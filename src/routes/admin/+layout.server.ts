import { error } from '@sveltejs/kit';
import { loadTaxonomy } from '$lib/server/taxonomy';
import type { LayoutServerLoad } from './$types';

export const prerender = false;

export const load: LayoutServerLoad = async ({ locals, platform, depends }) => {
  depends('admin:taxonomy');
  // Set by hooks.server.ts after the Cloudflare Access JWT is verified.
  if (!locals.adminEmail) error(401, 'Unauthorized');
  const taxonomy = await loadTaxonomy(platform);
  return {
    adminEmail: locals.adminEmail,
    categories: taxonomy.categories.map((c) => c.name),
    taxonomy
  };
};
