-- Articles CMS schema (matches src/lib/data/articles.ts Article type)

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL,
  category TEXT NOT NULL,
  published_at TEXT,
  read_time TEXT NOT NULL DEFAULT '',
  author_ids TEXT NOT NULL DEFAULT '[]',
  featured INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL DEFAULT '',
  cover_alt TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  takeaways TEXT NOT NULL DEFAULT '[]',
  infographics TEXT NOT NULL DEFAULT '[]',
  sources TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_status_published_at
  ON articles (status, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_category
  ON articles (category);

CREATE TABLE IF NOT EXISTS article_sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  heading TEXT NOT NULL DEFAULT '',
  paragraphs TEXT NOT NULL DEFAULT '[]',
  callout TEXT,
  figure TEXT
);

CREATE INDEX IF NOT EXISTS idx_article_sections_article
  ON article_sections (article_id, sort_order);
