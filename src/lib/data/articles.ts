import type { TopicId } from './site';

export type ArticleCategory = 'Essay' | 'Explainer' | 'Report' | 'Notebook';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  callout?: string;
}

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
  coverImage?: string;
  coverAlt?: string;
  summary: string;
  sections: ArticleSection[];
}

export const ARTICLES: Article[] = [
  {
    slug: 'why-open-data-fails-in-pdfs',
    id: 'ar-01',
    title: 'ทำไมข้อมูลสาธารณะมัก “ตาย” อยู่ในไฟล์ PDF สแกน',
    subtitle: 'การเผยแพร่ไฟล์ที่อ่านซ้ำไม่ได้ ทำให้ความโปร่งใสเกิดขึ้นแค่บนหน้ากระดาษ',
    topic: 'render',
    category: 'Essay',
    publishedAt: '2026-11-04',
    readTime: '6 min read',
    authorIds: ['khli-editorial'],
    summary:
      'ทุกปีนักวิจัยและนักข่าวข้อมูลต้องเสียเวลาหลายสัปดาห์ในการแกะตารางจากไฟล์ PDF ที่ปรินต์แล้วสแกนเอียง ทั้งที่ต้นทางเดิมเคยเป็นไฟล์ตารางคำนวณมาก่อน',
    sections: [
      {
        heading: 'ภาพลวงตาของการเปิดเผยข้อมูล',
        paragraphs: [
          'การอัปโหลดเอกสารขนาดหลายสิบเมกะไบต์ในรูปแบบภาพสแกนอาจผ่านเงื่อนไขทางกฎหมายว่า “เผยแพร่แล้ว” แต่ในทางปฏิบัติกลับสร้างกำแพงสูงขึ้นสำหรับประชาชนที่อยากตรวจสอบ',
          'ข้อมูลเปิดที่ใช้งานได้จริงต้องการเพียงสามสิ่งพื้นฐาน: หัวตารางที่สม่ำเสมอ รูปแบบวันที่มาตรฐาน และรหัสอ้างอิงหน่วยงานที่ไม่เปลี่ยนชื่อไปเรื่อยๆ'
        ],
        callout:
          'หลักสังเกตง่ายๆ: หากคนทั่วไปไม่สามารถนำตัวเลขไปรวมผลใน 30 วินาทีโดยไม่ต้องใช้โปรแกรมแปลง OCR ข้อมูลชุดนั้นยังไม่ถือว่าเปิดอย่างแท้จริง'
      },
      {
        heading: 'มาตรฐานเล็กๆ ที่เปลี่ยนการตรวจสอบได้จริง',
        paragraphs: [
          'เมื่อหน่วยงานเริ่มแนบไฟล์ CSV หรือ JSON ควบคู่ไปกับรายงานฉบับเต็ม นักวิจัยอิสระและสื่อขนาดเล็กสามารถตรวจความผิดปกติและเปรียบเทียบข้ามปีได้ภายในไม่กี่ชั่วโมง'
        ]
      }
    ]
  },
  {
    slug: 'building-scrollytelling-without-jank',
    id: 'ar-02',
    title: 'ทำ Scrollytelling อย่างไรให้ยังลื่นบนมือถือสเปกกลาง',
    subtitle: 'บทเรียนจากการลดภาระเธรดหลักด้วย IntersectionObserver และ Svelte + SVG',
    topic: 'systems',
    category: 'Notebook',
    publishedAt: '2026-10-28',
    readTime: '7 min read',
    authorIds: ['frong-watcharapol'],
    summary:
      'ผู้อ่านงานสื่อข้อมูลส่วนใหญ่เปิดอ่านผ่านสมาร์ตโฟน นี่คือเช็กลิสต์ของคลี่ในการทำให้ภาพเล่าเรื่องตอบสนองไว เข้าถึงได้ และเคารพการตั้งค่า Motion ของผู้ใช้',
    sections: [
      {
        heading: 'มองการสโครลเป็นการเปลี่ยนสถานะ ไม่ใช่คำนวณฟิสิกส์ทุกพิกเซล',
        paragraphs: [
          'การใช้ IntersectionObserver เพื่อสลับเฟรมคำอธิบายเมื่อย่อหน้าเข้าสู่กลางจอ ช่วยให้เบราว์เซอร์ทำงานเฉพาะจังหวะเปลี่ยนสถานะ และปล่อยเธรดให้ว่างระหว่างที่ผู้อ่านกำลังอ่านข้อความ',
          'และที่สำคัญไม่แพ้กัน: หากปิด Motion แล้ว กราฟและข้อความทั้งหมดต้องยังเล่าเรื่องได้ครบถ้วนสมบูรณ์'
        ],
        callout:
          'Interactive ที่ดีไม่ควรถูกสร้างเพื่อความหวือหวา หากตัดออกแล้วผู้อ่านไม่เสียความเข้าใจอะไรไป ก็ไม่จำเป็นต้องใส่ตั้งแต่แรก'
      }
    ]
  },
  {
    slug: 'what-averages-hide',
    id: 'ar-03',
    title: 'สิ่งที่ “ค่าเฉลี่ย” ไม่ได้เล่าให้เราฟัง',
    subtitle: 'เหตุใดตัวเลขสรุปตัวเดียวมักกลบช่องว่าง ข้อแลกเปลี่ยน และบริบทสำคัญของเรื่อง',
    topic: 'craft',
    category: 'Explainer',
    publishedAt: '2026-10-12',
    readTime: '5 min read',
    authorIds: ['khli-editorial', 'frong-watcharapol'],
    summary:
      'เวลาอ่านพาดหัวข่าวเศรษฐกิจหรือสังคม เรามักเจอคำว่า “เฉลี่ยแล้วดีขึ้น” แต่ภายใต้เส้นค่าเฉลี่ยนั้น อาจมีทั้งกลุ่มที่ได้ประโยชน์และกลุ่มที่แย่ลงพร้อมกัน',
    sections: [
      {
        heading: 'หนึ่งตัวเลข กับหลายความเป็นจริง',
        paragraphs: [
          'ก่อนเชื่อข้อสรุปจากค่าเฉลี่ย ลองถามสามคำถามเสมอ: การกระจายตัวของข้อมูลหน้าตาเป็นอย่างไร? ช่วงเวลาที่ใช้วัดเริ่มและจบตรงไหน? และใครถูกนับหรือไม่ถูกนับอยู่ในชุดข้อมูลนี้?'
        ]
      }
    ]
  },
  {
    slug: 'hope-is-not-optimism-bias',
    id: 'ar-04',
    title: 'ทำไม Hope ของ “คลี่” จึงไม่ใช่การจบเรื่องแบบโลกสวย',
    subtitle: 'บันทึกวิธีคิดเบื้องหลังเสาหลักที่สองของแบรนด์: ความเข้าใจเปิดความเป็นไปได้ใหม่',
    topic: 'interface',
    category: 'Report',
    publishedAt: '2026-09-25',
    readTime: '4 min read',
    authorIds: ['khli-editorial'],
    summary:
      'ความหวังในความหมายของคลี่ไม่ใช่การปลอบใจว่าทุกปัญหาจะจบลงด้วยดี แต่คือความเชื่อว่าการเห็นข้อเท็จจริงและชั้นความซับซ้อนมากพอ จะช่วยให้เราตั้งคำถามที่ดีขึ้นได้',
    sections: [
      {
        heading: 'เปิดพื้นที่คิดต่อ โดยไม่ชี้นำคำตอบ',
        paragraphs: [
          'งานเล่าเรื่องจากหลักฐานไม่ควรบิดข้อจำกัดของข้อมูลเพื่อให้จบลงอย่างน่าประทับใจ การยอมรับว่า “เรื่องนี้ยังไม่มีคำตอบง่ายๆ แต่เรารู้กลไกตรงนี้เพิ่มขึ้น” คือจุดเริ่มต้นของการคิดต่ออย่างมีเหตุผล'
        ]
      }
    ]
  }
];

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
