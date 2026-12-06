import {
  ARTICLES,
  type Article,
  type ArticleCategory,
  type ArticleFigure,
  type ArticleSection
} from '$lib/data/articles';
import type { TopicId } from '$lib/data/site';
import { getBindings } from './platform';

type ArticleStatus = 'draft' | 'published';

interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  topic: string;
  category: string;
  published_at: string | null;
  read_time: string;
  author_ids: string;
  featured: number;
  cover_image: string;
  cover_alt: string;
  card_image?: string | null;
  topics?: string | null;
  card_alt?: string | null;
  summary: string;
  takeaways: string;
  infographics: string;
  sources: string;
  status: ArticleStatus;
}

interface SectionRow {
  heading: string;
  paragraphs: string;
  callout: string | null;
  figure: string | null;
  sort_order: number;
}

export interface ArticleRecord extends Article {
  status: ArticleStatus;
}

export interface ArticleInput {
  id?: string;
  slug: string;
  title: string;
  subtitle: string;
  topic: TopicId;
  category: ArticleCategory;
  publishedAt: string;
  readTime: string;
  authorIds: string[];
  featured?: boolean;
  coverImage: string;
  coverAlt: string;
  cardImage?: string;
  cardAlt?: string;
  topics?: string[];
  summary: string;
  takeaways: string[];
  infographics: ArticleFigure[];
  sources: string[];
  sections: ArticleSection[];
  status: ArticleStatus;
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function rowToArticle(row: ArticleRow, sections: ArticleSection[]): ArticleRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    topic: row.topic as TopicId,
    category: row.category as ArticleCategory,
    publishedAt: row.published_at ?? '',
    readTime: row.read_time,
    authorIds: parseJson<string[]>(row.author_ids, []),
    featured: Boolean(row.featured),
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    cardImage: row.card_image ?? '',
    topics: parseJson<string[]>(row.topics ?? '[]', []),
    cardAlt: row.card_alt ?? '',
    summary: row.summary,
    takeaways: parseJson<string[]>(row.takeaways, []),
    infographics: parseJson<ArticleFigure[]>(row.infographics, []),
    sources: parseJson<string[]>(row.sources, []),
    sections,
    status: row.status
  };
}

function sectionFromRow(row: SectionRow): ArticleSection {
  return {
    heading: row.heading,
    paragraphs: parseJson<string[]>(row.paragraphs, []),
    callout: row.callout ?? undefined,
    figure: row.figure ? parseJson<ArticleFigure | null>(row.figure, null) ?? undefined : undefined
  };
}

async function loadSections(db: D1Database, articleId: string): Promise<ArticleSection[]> {
  const { results } = await db
    .prepare(
      `SELECT heading, paragraphs, callout, figure, sort_order
       FROM article_sections
       WHERE article_id = ?
       ORDER BY sort_order ASC`
    )
    .bind(articleId)
    .all<SectionRow>();

  return (results ?? []).map(sectionFromRow);
}

function seedAsRecords(status: ArticleStatus | 'all' = 'published'): ArticleRecord[] {
  return ARTICLES.filter(() => status === 'all' || status === 'published').map((a) => ({
    ...a,
    status: 'published' as const
  }));
}

export async function listArticles(
  platform: App.Platform | undefined,
  options?: { status?: ArticleStatus | 'all' }
): Promise<ArticleRecord[]> {
  const status = options?.status ?? 'published';
  const env = getBindings(platform);

  if (!env?.DB) {
    return seedAsRecords(status);
  }

  const db = env.DB;
  let rows: ArticleRow[];

  if (status === 'all') {
    const result = await db
      .prepare(`SELECT * FROM articles ORDER BY COALESCE(published_at, updated_at) DESC`)
      .all<ArticleRow>();
    rows = result.results ?? [];
  } else {
    const result = await db
      .prepare(
        `SELECT * FROM articles WHERE status = ? ORDER BY COALESCE(published_at, updated_at) DESC`
      )
      .bind(status)
      .all<ArticleRow>();
    rows = result.results ?? [];
  }

  if (rows.length === 0 && status === 'published') {
    return seedAsRecords('published');
  }

  const articles: ArticleRecord[] = [];
  for (const row of rows) {
    const sections = await loadSections(db, row.id);
    articles.push(rowToArticle(row, sections));
  }
  return withColors(db, articles);
}

export async function getArticleBySlug(
  platform: App.Platform | undefined,
  slug: string,
  options?: { includeDraft?: boolean }
): Promise<ArticleRecord | null> {
  const env = getBindings(platform);

  if (!env?.DB) {
    const seed = ARTICLES.find((a) => a.slug === slug);
    return seed ? { ...seed, status: 'published' } : null;
  }

  const row = await env.DB.prepare(`SELECT * FROM articles WHERE slug = ?`)
    .bind(slug)
    .first<ArticleRow>();

  if (!row) {
    if (!options?.includeDraft) {
      const seed = ARTICLES.find((a) => a.slug === slug);
      return seed ? { ...seed, status: 'published' } : null;
    }
    return null;
  }

  if (row.status !== 'published' && !options?.includeDraft) {
    return null;
  }

  const sections = await loadSections(env.DB, row.id);
  const [withC] = await withColors(env.DB, [rowToArticle(row, sections)]);
  return withC;
}

export async function getArticleById(
  platform: App.Platform | undefined,
  id: string
): Promise<ArticleRecord | null> {
  const env = getBindings(platform);
  if (!env?.DB) return null;

  const row = await env.DB.prepare(`SELECT * FROM articles WHERE id = ?`).bind(id).first<ArticleRow>();
  if (!row) return null;

  const sections = await loadSections(env.DB, row.id);
  return rowToArticle(row, sections);
}

/** Attach badge colors from the category/topic tables. Silent if they don't exist yet. */
async function withColors<T extends Article>(db: D1Database, list: T[]): Promise<T[]> {
  const cat = new Map<string, string>();
  const top = new Map<string, string>();
  try {
    const [c, t] = await Promise.all([
      db.prepare(`SELECT name, color FROM article_categories`).all<{ name: string; color: string }>(),
      db.prepare(`SELECT name, color FROM article_topics`).all<{ name: string; color: string }>()
    ]);
    for (const r of c.results ?? []) cat.set(r.name, r.color);
    for (const r of t.results ?? []) top.set(r.name, r.color);
  } catch {
    return list;
  }
  return list.map((a) => ({
    ...a,
    categoryColor: cat.get(a.category),
    topicColors: Object.fromEntries((a.topics ?? []).map((n) => [n, top.get(n) ?? 'aqua']))
  }));
}

function newId(): string {
  return `ar-${crypto.randomUUID().slice(0, 8)}`;
}

export async function saveArticle(
  platform: App.Platform | undefined,
  input: ArticleInput
): Promise<ArticleRecord> {
  const env = getBindings(platform);
  if (!env?.DB) {
    throw new Error('D1 is required to save articles');
  }

  const db = env.DB;
  const id = input.id?.trim() || newId();
  const now = new Date().toISOString();

  const existing = await db.prepare(`SELECT created_at FROM articles WHERE id = ?`).bind(id).first<{
    created_at: string;
  }>();
  const createdAt = existing?.created_at ?? now;

  await db
    .prepare(
      `INSERT INTO articles (
        id, slug, title, subtitle, topic, category, published_at, read_time,
        author_ids, featured, cover_image, cover_alt, card_image, card_alt, summary, takeaways,
        infographics, sources, topics, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        title = excluded.title,
        subtitle = excluded.subtitle,
        topic = excluded.topic,
        category = excluded.category,
        published_at = excluded.published_at,
        read_time = excluded.read_time,
        author_ids = excluded.author_ids,
        featured = excluded.featured,
        cover_image = excluded.cover_image,
        cover_alt = excluded.cover_alt,
        card_image = excluded.card_image,
        card_alt = excluded.card_alt,
        summary = excluded.summary,
        takeaways = excluded.takeaways,
        infographics = excluded.infographics,
        sources = excluded.sources,
        topics = excluded.topics,
        status = excluded.status,
        updated_at = excluded.updated_at`
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.subtitle,
      input.topic,
      input.category,
      input.publishedAt || null,
      input.readTime,
      JSON.stringify(input.authorIds),
      input.featured ? 1 : 0,
      input.coverImage,
      input.coverAlt,
      input.cardImage ?? '',
      input.cardAlt ?? '',
      input.summary,
      JSON.stringify(input.takeaways),
      JSON.stringify(input.infographics),
      JSON.stringify(input.sources),
      JSON.stringify([...new Set((input.topics ?? []).map((t) => String(t).trim()).filter(Boolean))]),
      input.status,
      createdAt,
      now
    )
    .run();

  await db.prepare(`DELETE FROM article_sections WHERE article_id = ?`).bind(id).run();

  for (let i = 0; i < input.sections.length; i++) {
    const section = input.sections[i];
    await db
      .prepare(
        `INSERT INTO article_sections (article_id, sort_order, heading, paragraphs, callout, figure)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        i,
        section.heading,
        JSON.stringify(section.paragraphs),
        section.callout ?? null,
        section.figure ? JSON.stringify(section.figure) : null
      )
      .run();
  }

  const saved = await getArticleById(platform, id);
  if (!saved) throw new Error('Failed to load saved article');
  return saved;
}

export async function deleteArticle(platform: App.Platform | undefined, id: string): Promise<void> {
  const env = getBindings(platform);
  if (!env?.DB) throw new Error('D1 is required to delete articles');
  await env.DB.prepare(`DELETE FROM articles WHERE id = ?`).bind(id).run();
}
