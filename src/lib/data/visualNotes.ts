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
    image: '/infographics/test-01.jpg',
    alt: 'ภาพทดสอบ: ภาพวาดนามธรรมโทนเขียวและเหลือง',
    sourceNote: 'Fons Heijnsbroek, Color Tale (2008) · CC0',
    href: '/stories/why-prices-still-rise',
    linkLabel: '(คลี่ต่อ →)',
    articleUrl: '/stories/why-prices-still-rise'
  }
];
