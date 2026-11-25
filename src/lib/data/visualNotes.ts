export type VisualNoteCategory = 'ทดสอบ';

/** Allowed category labels for visual notes. Separate from the site-wide topic taxonomy. */
export const VISUAL_NOTE_CATEGORIES: VisualNoteCategory[] = ['ทดสอบ'];

export interface VisualNote {
  id: string;
  code: string;
  category: VisualNoteCategory;
  title: string;
  /** Public path. Omit to show the dashed slot on the card. */
  image?: string;
  alt: string;
  sourceNote: string;
  href: string;
  linkLabel: string;
  /** Related story or article. Omit to hide the modal's continue link. */
  articleUrl?: string;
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
    href: '/stories/why-prices-still-rise',
    linkLabel: '(คลี่ต่อ →)',
    articleUrl: '/stories/why-prices-still-rise'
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
    href: '/stories/why-prices-still-rise',
    linkLabel: '(คลี่ต่อ →)'
  }
];
