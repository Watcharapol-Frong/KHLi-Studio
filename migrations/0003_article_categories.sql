-- Article categories managed from /admin/categories.
-- articles.category stores the category name; renames update both tables.
CREATE TABLE IF NOT EXISTS article_categories (
  name TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO article_categories (name, sort_order) VALUES
  ('บทความเชิงลึก', 0),
  ('บทวิเคราะห์', 1),
  ('เบื้องหลังและวิธีคิด', 2),
  ('ข่าวสาร', 3);

-- Keep any category already used by an article.
INSERT OR IGNORE INTO article_categories (name, sort_order)
  SELECT DISTINCT category, 100 FROM articles WHERE category <> '';
