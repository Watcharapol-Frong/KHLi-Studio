import type { TopicId } from './site';

export type ArticleCategory =
  | 'บทความเชิงลึก'
  | 'บทวิเคราะห์'
  | 'เบื้องหลังและวิธีคิด'
  | 'ข่าวสาร';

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
  topic: TopicId;
  category: ArticleCategory;
  publishedAt: string;
  readTime: string;
  authorIds: string[];
  featured?: boolean;
  coverImage: string;
  coverAlt: string;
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
    subtitle: 'การเผยแพร่ไฟล์ที่อ่านซ้ำไม่ได้ ทำให้ความโปร่งใสเกิดขึ้นแค่บนหน้ากระดาษ',
    topic: 'render',
    category: 'บทวิเคราะห์',
    publishedAt: '2026-11-04',
    readTime: '6 min read',
    authorIds: ['khli-editorial'],
    featured: true,
    coverImage: '/infographics/test-01.jpg',
    coverAlt: 'แผนภาพแสดงช่องว่างระหว่างเอกสารที่เผยแพร่กับข้อมูลที่นำไปใช้ต่อได้',
    summary:
      'ทุกปีนักวิจัยและนักข่าวข้อมูลต้องเสียเวลาหลายสัปดาห์ในการแกะตารางจากไฟล์ PDF ที่ปรินต์แล้วสแกนเอียง ทั้งที่ต้นทางเดิมเคยเป็นไฟล์ตารางคำนวณมาก่อน',
    takeaways: [
      'การอัปโหลด PDF สแกนอาจผ่านเงื่อนไขว่า “เผยแพร่แล้ว” แต่ประชาชนยังตรวจสอบต่อไม่ได้',
      'ข้อมูลเปิดที่ใช้ได้จริงต้องการหัวตารางสม่ำเสมอ วันที่มาตรฐาน และรหัสอ้างอิงที่ไม่เปลี่ยนชื่อ',
      'ถ้าคนทั่วไปรวมผลตัวเลขใน 30 วินาทีโดยไม่ใช้ OCR ไม่ได้ ข้อมูลชุดนั้นยังไม่ถือว่าเปิดอย่างแท้จริง',
      'การแนบ CSV หรือ JSON คู่กับรายงานฉบับเต็ม ลดเวลาตรวจสอบจากสัปดาห์เหลือชั่วโมง'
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
          'การอัปโหลดเอกสารขนาดหลายสิบเมกะไบต์ในรูปแบบภาพสแกนอาจผ่านเงื่อนไขทางกฎหมายว่า “เผยแพร่แล้ว” แต่ในทางปฏิบัติกลับสร้างกำแพงสูงขึ้นสำหรับประชาชนที่อยากตรวจสอบ[1]',
          'ข้อมูลเปิดที่ใช้งานได้จริงต้องการเพียงสามสิ่งพื้นฐาน: หัวตารางที่สม่ำเสมอ รูปแบบวันที่มาตรฐาน และรหัสอ้างอิงหน่วยงานที่ไม่เปลี่ยนชื่อไปเรื่อยๆ[2]'
        ],
        figure: {
          src: '/infographics/test-02.jpg',
          alt: 'เปรียบเทียบเส้นทางจากไฟล์ต้นทางไปยังตารางที่ตรวจสอบได้ กับเส้นทางที่ติดอยู่ใน PDF สแกน',
          caption: 'ภาพที่ 1: จากไฟล์ต้นทางสู่ข้อมูลที่ตรวจซ้ำได้ — กับทางตันของ PDF สแกน'
        },
        callout:
          'หลักสังเกตง่ายๆ: หากคนทั่วไปไม่สามารถนำตัวเลขไปรวมผลใน 30 วินาทีโดยไม่ต้องใช้โปรแกรมแปลง OCR ข้อมูลชุดนั้นยังไม่ถือว่าเปิดอย่างแท้จริง'
      },
      {
        heading: 'มาตรฐานเล็กๆ ที่เปลี่ยนการตรวจสอบได้จริง',
        paragraphs: [
          'เมื่อหน่วยงานเริ่มแนบไฟล์ CSV หรือ JSON ควบคู่ไปกับรายงานฉบับเต็ม นักวิจัยอิสระและสื่อขนาดเล็กสามารถตรวจความผิดปกติและเปรียบเทียบข้ามปีได้ภายในไม่กี่ชั่วโมง[2]',
          'ไม่จำเป็นต้องทิ้ง PDF ฉบับทางการ — แค่ไม่ให้มันเป็นรูปแบบเดียวที่ประชาชนเข้าถึงตัวเลขได้'
        ]
      }
    ]
  }
];

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
