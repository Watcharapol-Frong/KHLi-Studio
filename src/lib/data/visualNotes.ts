import { ARTICLES, articleBySlug, type Article } from './articles';

export type VisualNoteCategory = 'ทดสอบ';

/** Allowed category labels for visual notes. Separate from the site-wide topic taxonomy. */
export const VISUAL_NOTE_CATEGORIES: VisualNoteCategory[] = ['ทดสอบ'];

// Visual Notes are infographics pulled from articles. Every note must name its source article.
export interface VisualNote {
  id: string;
  code: string;
  category: VisualNoteCategory;
  title: string;
  /** Public path. Omit to show the dashed slot on the card. */
  image?: string;
  alt: string;
  sourceNote: string;
  /** Slug of the source article. Required; a missing value is a type error. */
  article: (typeof ARTICLES)[number]['slug'];
}

export function sourceArticle(note: VisualNote): Article {
  const article = articleBySlug(note.article);
  if (!article) {
    throw new Error(`Visual note ${note.id} has no article: ${note.article}`);
  }
  return article;
}

export const VISUAL_NOTES: VisualNote[] = [
  {
    id: 'vn-01',
    code: 'VN-01',
    category: 'ทดสอบ',
    title: 'ภาพทดสอบ',
    // Fons Heijnsbroek, “Temporary portrait” (2007), acrylic on paper.
    // Source: https://commons.wikimedia.org/wiki/File:%27Temporary_portrait%27_-_acrylic_painting_on_paper_-_abstract_art,_made_in_2007_by_Dutch_painter_Fons_Heijnsbroek.tif
    // License: CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/
    image: '/infographics/test-01.jpg',
    alt: 'ภาพทดสอบ: ภาพวาดนามธรรมแนวตั้งโทนสีอ่อน',
    sourceNote: 'Fons Heijnsbroek, Temporary portrait (2007) · CC0',
    article: 'why-open-data-fails-in-pdfs'
  },
  {
    id: 'vn-02',
    code: 'VN-02',
    category: 'ทดสอบ',
    title: 'ภาพทดสอบ 2',
    // Max Jensen, “A Seascape with Steamer on the Horizon”, cropped to 16:9.
    // Source: https://commons.wikimedia.org/wiki/File:Max_Jensen_-_A_Seascape_with_Steamer_on_the_Horizon.jpg
    // License: Public domain.
    image: '/infographics/test-02.jpg',
    alt: 'ภาพทดสอบ 2: ภาพทะเลแนวนอนมีเรือไกลขอบฟ้า',
    sourceNote: 'Max Jensen, A Seascape with Steamer on the Horizon · Public domain',
    article: 'why-open-data-fails-in-pdfs'
  }
];

for (const note of VISUAL_NOTES) sourceArticle(note);
