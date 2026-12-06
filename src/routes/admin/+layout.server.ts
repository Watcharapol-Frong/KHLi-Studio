import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const prerender = false;

export const load: LayoutServerLoad = async ({ locals }) => {
  // Set by hooks.server.ts after the Cloudflare Access JWT is verified.
  if (!locals.adminEmail) error(401, 'Unauthorized');
  return { adminEmail: locals.adminEmail };
};
