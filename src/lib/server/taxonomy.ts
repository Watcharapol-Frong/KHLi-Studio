import { ARTICLE_CATEGORIES } from '$lib/data/articles';
import { DEFAULT_BADGE_COLOR, isBadgeColor } from '$lib/data/badgeColors';
import { getBindings } from './platform';

/** category = one per article (articles.category); topic = many per article (articles.topics JSON). */
export type TaxonomyKind = 'category' | 'topic';

export interface TaxonomyItem {
  name: string;
  color: string;
  /** Articles (any status) using it. */
  count: number;
}

export interface Taxonomy {
  categories: TaxonomyItem[];
  topics: TaxonomyItem[];
}

const TABLE: Record<TaxonomyKind, string> = {
  category: 'article_categories',
  topic: 'article_topics'
};

const LABEL: Record<TaxonomyKind, string> = { category: 'หมวด', topic: 'แท็ก' };
const MAX_NAME = 60;

export function isTaxonomyKind(v: unknown): v is TaxonomyKind {
  return v === 'category' || v === 'topic';
}

function cleanName(kind: TaxonomyKind, raw: unknown): string {
  const name = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : '';
  if (!name) throw new Error(`กรุณาใส่ชื่อ${LABEL[kind]}`);
  if (name.length > MAX_NAME) throw new Error(`ชื่อ${LABEL[kind]}ยาวเกิน ${MAX_NAME} ตัวอักษร`);
  return name;
}

function cleanColor(raw: unknown): string {
  return isBadgeColor(raw) ? raw : DEFAULT_BADGE_COLOR;
}

function requireDb(platform: App.Platform | undefined): D1Database {
  const env = getBindings(platform);
  if (!env?.DB) throw new Error('D1 is required');
  return env.DB;
}

function parseNames(raw: string | null | undefined): string[] {
  try {
    const v = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const FALLBACK: Taxonomy = {
  categories: ARTICLE_CATEGORIES.map((name) => ({ name, color: DEFAULT_BADGE_COLOR, count: 0 })),
  topics: []
};

/** Both lists, ordered, with colors and usage counts. Works (with defaults) without D1. */
export async function loadTaxonomy(platform: App.Platform | undefined): Promise<Taxonomy> {
  const env = getBindings(platform);
  if (!env?.DB) return structuredClone(FALLBACK);
  const db = env.DB;

  const read = async (kind: TaxonomyKind) => {
    try {
      const { results } = await db
        .prepare(`SELECT name, color FROM ${TABLE[kind]} ORDER BY sort_order ASC, created_at ASC`)
        .all<{ name: string; color: string }>();
      return results ?? [];
    } catch {
      return null; // table/column missing: migrations not applied yet
    }
  };

  const [catRows, topicRows] = await Promise.all([read('category'), read('topic')]);

  const catCount = new Map<string, number>();
  const topicCount = new Map<string, number>();
  try {
    const { results } = await db
      .prepare(`SELECT category, topics FROM articles`)
      .all<{ category: string; topics: string }>();
    for (const r of results ?? []) {
      catCount.set(r.category, (catCount.get(r.category) ?? 0) + 1);
      for (const t of new Set(parseNames(r.topics))) topicCount.set(t, (topicCount.get(t) ?? 0) + 1);
    }
  } catch {
    // older schema without `topics`
  }

  const categories =
    catRows && catRows.length
      ? catRows.map((r) => ({ name: r.name, color: cleanColor(r.color), count: catCount.get(r.name) ?? 0 }))
      : FALLBACK.categories.map((c) => ({ ...c, count: catCount.get(c.name) ?? 0 }));
  const topics = (topicRows ?? []).map((r) => ({
    name: r.name,
    color: cleanColor(r.color),
    count: topicCount.get(r.name) ?? 0
  }));
  return { categories, topics };
}

async function exists(db: D1Database, kind: TaxonomyKind, name: string): Promise<boolean> {
  const row = await db.prepare(`SELECT 1 AS x FROM ${TABLE[kind]} WHERE name = ?`).bind(name).first();
  return Boolean(row);
}

export async function createTerm(
  platform: App.Platform | undefined,
  kind: TaxonomyKind,
  rawName: unknown,
  rawColor?: unknown
): Promise<string> {
  const db = requireDb(platform);
  const name = cleanName(kind, rawName);
  if (await exists(db, kind, name)) throw new Error(`มี${LABEL[kind]}ชื่อนี้อยู่แล้ว`);
  const max = await db
    .prepare(`SELECT COALESCE(MAX(sort_order), -1) AS m FROM ${TABLE[kind]}`)
    .first<{ m: number }>();
  await db
    .prepare(`INSERT INTO ${TABLE[kind]} (name, color, sort_order) VALUES (?, ?, ?)`)
    .bind(name, cleanColor(rawColor), Number(max?.m ?? -1) + 1)
    .run();
  return name;
}

/** Rewrite topic names inside every article's topics JSON. `to` null removes. */
async function rewriteTopicRefs(db: D1Database, from: string, to: string | null) {
  const { results } = await db
    .prepare(`SELECT id, topics FROM articles WHERE topics LIKE ?`)
    .bind(`%${JSON.stringify(from).slice(1, -1)}%`)
    .all<{ id: string; topics: string }>();
  const stmts = [];
  for (const r of results ?? []) {
    const names = parseNames(r.topics);
    if (!names.includes(from)) continue;
    const next = [...new Set(names.map((n) => (n === from ? to : n)).filter((n): n is string => !!n))];
    stmts.push(db.prepare(`UPDATE articles SET topics = ? WHERE id = ?`).bind(JSON.stringify(next), r.id));
  }
  return stmts;
}

export async function updateTerm(
  platform: App.Platform | undefined,
  kind: TaxonomyKind,
  input: { from?: unknown; to?: unknown; color?: unknown }
): Promise<void> {
  const db = requireDb(platform);
  const from = cleanName(kind, input.from);
  if (!(await exists(db, kind, from))) throw new Error(`ไม่พบ${LABEL[kind]}นี้`);

  const stmts = [];
  let name = from;
  if (input.to !== undefined) {
    const to = cleanName(kind, input.to);
    if (to !== from) {
      if (await exists(db, kind, to)) throw new Error(`มี${LABEL[kind]}ชื่อนี้อยู่แล้ว`);
      stmts.push(db.prepare(`UPDATE ${TABLE[kind]} SET name = ? WHERE name = ?`).bind(to, from));
      if (kind === 'category') {
        stmts.push(db.prepare(`UPDATE articles SET category = ? WHERE category = ?`).bind(to, from));
      } else {
        stmts.push(...(await rewriteTopicRefs(db, from, to)));
      }
      name = to;
    }
  }
  if (input.color !== undefined) {
    stmts.push(db.prepare(`UPDATE ${TABLE[kind]} SET color = ? WHERE name = ?`).bind(cleanColor(input.color), name));
  }
  if (stmts.length) await db.batch(stmts);
}

export async function reorderTerms(
  platform: App.Platform | undefined,
  kind: TaxonomyKind,
  order: unknown
): Promise<void> {
  const db = requireDb(platform);
  if (!Array.isArray(order)) throw new Error('ลำดับไม่ถูกต้อง');
  const names = order.map((n) => cleanName(kind, n));
  if (!names.length) return;
  await db.batch(
    names.map((name, i) => db.prepare(`UPDATE ${TABLE[kind]} SET sort_order = ? WHERE name = ?`).bind(i, name))
  );
}

/**
 * Category in use: articles must move to `moveTo` first (never left without a category).
 * Topic in use: removed from those articles, or replaced by `moveTo` if given.
 */
export async function deleteTerm(
  platform: App.Platform | undefined,
  kind: TaxonomyKind,
  rawName: unknown,
  rawMoveTo?: unknown
): Promise<void> {
  const db = requireDb(platform);
  const name = cleanName(kind, rawName);
  const moveTo = rawMoveTo ? cleanName(kind, rawMoveTo) : '';
  if (moveTo && (moveTo === name || !(await exists(db, kind, moveTo)))) {
    throw new Error(`${LABEL[kind]}ปลายทางไม่ถูกต้อง`);
  }

  const stmts = [];
  if (kind === 'category') {
    const total = await db.prepare(`SELECT COUNT(*) AS n FROM article_categories`).first<{ n: number }>();
    if (Number(total?.n ?? 0) <= 1) throw new Error('ต้องเหลืออย่างน้อย 1 หมวด');
    const used = await db
      .prepare(`SELECT COUNT(*) AS n FROM articles WHERE category = ?`)
      .bind(name)
      .first<{ n: number }>();
    const count = Number(used?.n ?? 0);
    if (count > 0) {
      if (!moveTo) throw new Error(`หมวดนี้มีบทความอยู่ ${count} บท เลือกหมวดที่จะย้ายไปก่อน`);
      stmts.push(db.prepare(`UPDATE articles SET category = ? WHERE category = ?`).bind(moveTo, name));
    }
  } else {
    stmts.push(...(await rewriteTopicRefs(db, name, moveTo || null)));
  }
  stmts.push(db.prepare(`DELETE FROM ${TABLE[kind]} WHERE name = ?`).bind(name));
  await db.batch(stmts);
}
