-- Badge colors for categories (palette keys from src/lib/data/badgeColors.ts).
ALTER TABLE article_categories ADD COLUMN color TEXT NOT NULL DEFAULT 'aqua';
UPDATE article_categories SET color = 'fjord' WHERE name = 'บทความเชิงลึก';
UPDATE article_categories SET color = 'mauve' WHERE name = 'บทวิเคราะห์';
UPDATE article_categories SET color = 'holiday' WHERE name = 'เบื้องหลังและวิธีคิด';
UPDATE article_categories SET color = 'endive' WHERE name = 'ข่าวสาร';

-- Editable article topics (หัวข้อ). An article can have several.
CREATE TABLE IF NOT EXISTS article_topics (
  name TEXT PRIMARY KEY,
  color TEXT NOT NULL DEFAULT 'aqua',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- JSON array of topic names. Starts empty: the old `topic` column held the
-- KHLi brand pillars, which are not article topics. It is kept but no longer used.
ALTER TABLE articles ADD COLUMN topics TEXT NOT NULL DEFAULT '[]';
