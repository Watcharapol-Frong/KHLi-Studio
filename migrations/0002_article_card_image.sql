-- Optional image for the article's card on the home page.
-- Empty means "use the cover image".
ALTER TABLE articles ADD COLUMN card_image TEXT NOT NULL DEFAULT '';
ALTER TABLE articles ADD COLUMN card_alt TEXT NOT NULL DEFAULT '';
