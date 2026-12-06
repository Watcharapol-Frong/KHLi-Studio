import type { ArticleFigure, ArticleSection } from '$lib/data/articles';

export type BlockType = 'heading' | 'paragraph' | 'callout' | 'figure';

export type Block =
  | { id: string; type: 'heading'; text: string }
  | { id: string; type: 'paragraph'; text: string }
  | { id: string; type: 'callout'; text: string }
  | { id: string; type: 'figure'; figure: ArticleFigure };

let blockSeq = 0;

export function newBlockId(): string {
  blockSeq += 1;
  return `b-${Date.now().toString(36)}-${blockSeq}`;
}

export function emptyFigure(): ArticleFigure {
  return { src: '', alt: '', caption: '' };
}

export function createBlock(type: BlockType): Block {
  const id = newBlockId();
  if (type === 'figure') return { id, type, figure: emptyFigure() };
  return { id, type, text: '' };
}

export function sectionsToBlocks(sections: ArticleSection[]): Block[] {
  const blocks: Block[] = [];

  for (const section of sections) {
    blocks.push({
      id: newBlockId(),
      type: 'heading',
      text: section.heading ?? ''
    });

    const paragraphs = section.paragraphs?.length ? section.paragraphs : [''];
    for (const text of paragraphs) {
      blocks.push({ id: newBlockId(), type: 'paragraph', text });
    }

    if (section.callout?.trim()) {
      blocks.push({ id: newBlockId(), type: 'callout', text: section.callout });
    }

    if (section.figure?.src || section.figure?.alt || section.figure?.caption) {
      blocks.push({
        id: newBlockId(),
        type: 'figure',
        figure: {
          src: section.figure.src ?? '',
          alt: section.figure.alt ?? '',
          caption: section.figure.caption ?? ''
        }
      });
    }
  }

  if (blocks.length === 0) {
    return [
      createBlock('heading'),
      createBlock('paragraph'),
      createBlock('heading'),
      createBlock('paragraph')
    ];
  }

  return blocks;
}

/**
 * Fold a linear Notion-like block list back into ArticleSection[].
 * Headings start sections; orphan blocks before the first heading become section 1.
 */
export function blocksToSections(blocks: Block[]): ArticleSection[] {
  const sections: ArticleSection[] = [];
  let current: ArticleSection | null = null;

  const ensureSection = () => {
    if (!current) {
      current = { heading: '', paragraphs: [] };
      sections.push(current);
    }
    return current;
  };

  for (const block of blocks) {
    if (block.type === 'heading') {
      current = {
        heading: block.text,
        paragraphs: []
      };
      sections.push(current);
      continue;
    }

    const section = ensureSection();

    if (block.type === 'paragraph') {
      section.paragraphs.push(block.text);
    } else if (block.type === 'callout') {
      section.callout = block.text;
    } else if (block.type === 'figure') {
      section.figure = {
        src: block.figure.src,
        alt: block.figure.alt,
        caption: block.figure.caption
      };
    }
  }

  for (const section of sections) {
    if (section.paragraphs.length === 0) section.paragraphs = [''];
  }

  while (sections.length < 2) {
    sections.push({ heading: '', paragraphs: [''] });
  }

  return sections;
}

export const SLASH_ITEMS: { type: BlockType; label: string; hint: string }[] = [
  { type: 'heading', label: 'หัวข้อ', hint: 'เริ่มหัวข้อใหม่ แสดงในสารบัญ' },
  { type: 'paragraph', label: 'ย่อหน้า', hint: 'ข้อความปกติ อ้างอิงด้วย [1] [2]' },
  { type: 'callout', label: 'ข้อความเน้น', hint: 'กล่องเน้นประเด็นในหัวข้อนี้' },
  { type: 'figure', label: 'รูปประกอบ', hint: 'รูปพร้อมคำบรรยายในหัวข้อนี้' }
];

export const BLOCK_LABELS: Record<BlockType, string> = {
  heading: 'หัวข้อ',
  paragraph: 'ย่อหน้า',
  callout: 'ข้อความเน้น',
  figure: 'รูปประกอบ'
};
