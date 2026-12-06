import type { TopicId } from './site';

/** Category name. The live list is stored in D1 (article_categories) and edited in /admin/categories. */
export type ArticleCategory = string;

/** Default categories: seed for D1 and fallback when D1 is unavailable. */
export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'บทความเชิงลึก',
  'บทวิเคราะห์',
  'เบื้องหลังและวิธีคิด',
  'ข่าวสาร'
];

export interface ArticleFigure {
  src: string;
  alt: string;
  caption?: string;
  /** Infographics only: also show this image in the home page's Visual Notes wall. */
  showOnHome?: boolean;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  figure?: ArticleFigure;
  callout?: string;
}

/**
 * Editorial article shape used by `/articles` and `/articles/[slug]`.
 * Keep new entries complete — see `.cursor/rules/articles-structure.mdc`.
 *
 * Checklist for a new article:
 * - coverImage + coverAlt (full-width banner)
 * - takeaways (key points box)
 * - infographics (rail gallery; ≥1 image)
 * - sources (footnote list; cite in prose with [1], [2], …)
 * - sections (≥2 headings for TOC; optional figure/callout per section)
 */
export interface Article {
  slug: string;
  id: string;
  title: string;
  subtitle: string;
  /** Legacy: KHLi brand pillar. Not an article topic; kept for old data only. */
  topic: TopicId;
  category: ArticleCategory;
  /** Article topics (หัวข้อ), managed in /admin/topics. */
  topics?: string[];
  /** Badge colors (keys of BADGE_COLORS), filled in by the server. */
  categoryColor?: string;
  topicColors?: Record<string, string>;
  publishedAt: string;
  readTime: string;
  authorIds: string[];
  featured?: boolean;
  coverImage: string;
  coverAlt: string;
  /** Home page card image. Empty or missing falls back to coverImage. */
  cardImage?: string;
  cardAlt?: string;
  summary: string;
  takeaways: string[];
  /** Sidebar gallery (hero + thumbs → lightbox). */
  infographics: ArticleFigure[];
  /** Footnote texts; cite in paragraphs/callouts as [1], [2], … */
  sources: string[];
  sections: ArticleSection[];
}

/**
 * Seed / local fallback when D1 is unavailable (plain `vite dev`).
 * Production reads published rows from Cloudflare D1 via `$lib/server/articles`.
 */
export const ARTICLES: Article[] = [
  {
    slug: 'why-open-data-fails-in-pdfs',
    id: 'ar-01',
    title: 'ทำไมข้อมูลสาธารณะมัก “ตาย” อยู่ในไฟล์ PDF สแกน',
    subtitle: 'เมื่อตัวเลขถูกเผยแพร่ในไฟล์ที่เอาไปใช้ต่อไม่ได้ ความโปร่งใสก็มีอยู่แค่บนหน้ากระดาษ',
    topic: 'render',
    category: 'บทวิเคราะห์',
    publishedAt: '2026-11-04',
    readTime: '6 min read',
    authorIds: ['khli-editorial'],
    featured: true,
    coverImage: '/infographics/test-01.jpg',
    coverAlt: 'แผนภาพแสดงช่องว่างระหว่างเอกสารที่เผยแพร่กับข้อมูลที่นำไปใช้ต่อได้',
    summary:
      'ทุกปีนักวิจัยและนักข่าวข้อมูลเสียเวลาหลายสัปดาห์นั่งแกะตารางจาก PDF ที่ถูกพิมพ์ออกมาแล้วสแกนเอียงๆ ทั้งที่ต้นฉบับเคยเป็นไฟล์สเปรดชีตมาก่อน',
    takeaways: [
      'การอัปโหลด PDF สแกนอาจนับว่า “เผยแพร่แล้ว” แต่ประชาชนยังเอาไปตรวจสอบต่อไม่ได้',
      'ข้อมูลเปิดที่ใช้ได้จริงต้องมีหัวตารางที่สม่ำเสมอ วันที่ในรูปแบบมาตรฐาน และรหัสอ้างอิงที่ไม่เปลี่ยนชื่อไปมา',
      'ถ้าคนทั่วไปเอาตัวเลขมารวมกันภายใน 30 วินาทีโดยไม่ใช้ OCR ไม่ได้ ข้อมูลชุดนั้นก็ยังไม่เปิดจริง',
      'แค่แนบไฟล์ CSV หรือ JSON ไปกับรายงานฉบับเต็ม เวลาตรวจสอบก็ลดจากหลายสัปดาห์เหลือไม่กี่ชั่วโมง'
    ],
    infographics: [
      {
        src: '/infographics/test-01.jpg',
        alt: 'แผนภาพแสดงช่องว่างระหว่างเอกสารที่เผยแพร่กับข้อมูลที่นำไปใช้ต่อได้',
        caption: 'ปก: ช่องว่างระหว่างการเผยแพร่กับข้อมูลที่ใช้ต่อได้'
      },
      {
        src: '/infographics/test-02.jpg',
        alt: 'เปรียบเทียบเส้นทางจากไฟล์ต้นทางไปยังตารางที่ตรวจสอบได้ กับเส้นทางที่ติดอยู่ใน PDF สแกน',
        caption: 'ภาพที่ 1: จากไฟล์ต้นทางสู่ข้อมูลที่ตรวจซ้ำได้'
      }
    ],
    sources: [
      'ประสบการณ์รวบรวมเอกสารราชการและรายงานประจำปีในรูปแบบ PDF สแกน (ชุดตัวอย่าง KHLi)',
      'หลักการข้อมูลเปิด: รูปแบบเครื่องอ่านได้ หัวตารางคงที่ และการอ้างอิงหน่วยงานที่ติดตามได้'
    ],
    sections: [
      {
        heading: 'ภาพลวงตาของการเปิดเผยข้อมูล',
        paragraphs: [
          'เอกสารภาพสแกนขนาดหลายสิบเมกะไบต์อาจผ่านเงื่อนไขทางกฎหมายว่า “เผยแพร่แล้ว” แต่สำหรับประชาชนที่อยากตรวจสอบ มันคือกำแพงที่สูงขึ้นอีกชั้น[1]',
          'ข้อมูลเปิดที่ใช้งานได้จริงขอแค่สามอย่าง คือหัวตารางที่สม่ำเสมอ วันที่ในรูปแบบมาตรฐาน และรหัสอ้างอิงหน่วยงานที่ไม่เปลี่ยนชื่อไปเรื่อยๆ[2]'
        ],
        figure: {
          src: '/infographics/test-02.jpg',
          alt: 'เปรียบเทียบเส้นทางจากไฟล์ต้นทางไปยังตารางที่ตรวจสอบได้ กับเส้นทางที่ติดอยู่ใน PDF สแกน',
          caption: 'ภาพที่ 1: เส้นทางจากไฟล์ต้นทางสู่ข้อมูลที่ตรวจซ้ำได้ เทียบกับทางตันของ PDF สแกน'
        },
        callout:
          'วิธีเช็กง่ายๆ: ลองให้คนทั่วไปเอาตัวเลขในไฟล์มารวมกัน ถ้าทำไม่ได้ภายใน 30 วินาทีโดยไม่ใช้โปรแกรม OCR ข้อมูลชุดนั้นก็ยังไม่เปิดจริง'
      },
      {
        heading: 'มาตรฐานเล็กๆ ที่ทำให้ตรวจสอบได้จริง',
        paragraphs: [
          'เมื่อหน่วยงานแนบไฟล์ CSV หรือ JSON มาพร้อมรายงานฉบับเต็ม นักวิจัยอิสระและสื่อเล็กๆ ก็ตรวจหาความผิดปกติและเทียบข้อมูลข้ามปีได้ในไม่กี่ชั่วโมง[2]',
          'PDF ฉบับทางการยังเก็บไว้ได้ แค่อย่าให้เป็นทางเดียวที่ประชาชนจะเข้าถึงตัวเลข'
        ]
      }
    ]
  }
];

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
