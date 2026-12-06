import { error, json } from '@sveltejs/kit';
import {
  createTerm,
  deleteTerm,
  isTaxonomyKind,
  loadTaxonomy,
  reorderTerms,
  updateTerm,
  type TaxonomyKind
} from '$lib/server/taxonomy';
import type { RequestHandler } from './$types';

export const prerender = false;

function kindOf(raw: string): TaxonomyKind {
  // URL uses plural: /api/admin/taxonomy/categories | /topics
  const kind = raw === 'categories' ? 'category' : raw === 'topics' ? 'topic' : raw;
  if (!isTaxonomyKind(kind)) error(404, 'Not found');
  return kind;
}

async function respond(platform: App.Platform | undefined, kind: TaxonomyKind, extra = {}, status = 200) {
  const tax = await loadTaxonomy(platform);
  return json({ items: kind === 'category' ? tax.categories : tax.topics, ...extra }, { status });
}

function fail(err: unknown) {
  return json({ error: err instanceof Error ? err.message : 'ทำรายการไม่สำเร็จ' }, { status: 400 });
}

export const GET: RequestHandler = async ({ params, platform }) => respond(platform, kindOf(params.kind));

/** Create: { name, color? } */
export const POST: RequestHandler = async ({ params, request, platform }) => {
  const kind = kindOf(params.kind);
  try {
    const body = (await request.json()) as { name?: unknown; color?: unknown };
    const name = await createTerm(platform, kind, body.name, body.color);
    return respond(platform, kind, { name }, 201);
  } catch (err) {
    return fail(err);
  }
};

/** Rename / recolor: { from, to?, color? } · Reorder: { order: string[] } */
export const PUT: RequestHandler = async ({ params, request, platform }) => {
  const kind = kindOf(params.kind);
  try {
    const body = (await request.json()) as { from?: unknown; to?: unknown; color?: unknown; order?: unknown };
    if (body.order !== undefined) await reorderTerms(platform, kind, body.order);
    else await updateTerm(platform, kind, body);
    return respond(platform, kind);
  } catch (err) {
    return fail(err);
  }
};

/** Delete: { name, moveTo? } */
export const DELETE: RequestHandler = async ({ params, request, platform }) => {
  const kind = kindOf(params.kind);
  try {
    const body = (await request.json()) as { name?: unknown; moveTo?: unknown };
    await deleteTerm(platform, kind, body.name, body.moveTo);
    return respond(platform, kind);
  } catch (err) {
    return fail(err);
  }
};
