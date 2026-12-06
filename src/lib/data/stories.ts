import type { TopicId } from './site';

export interface StoryBarDatum {
  label: string;
  value: number;
  highlight?: boolean;
  note?: string;
}

export interface StoryStep {
  id: string;
  kicker: string;
  heading: string;
  body: string;
  chartTitle: string;
  chartUnit: string;
  data: StoryBarDatum[];
}

export type StoryCategory =
  | 'ปากท้องและเศรษฐกิจ'
  | 'เมืองและการเดินทาง'
  | 'การอ่านข้อมูล';

export const STORY_CATEGORIES: StoryCategory[] = [
  'ปากท้องและเศรษฐกิจ',
  'เมืองและการเดินทาง',
  'การอ่านข้อมูล'
];

export interface DataStory {
  slug: string;
  id: string;
  title: string;
  subtitle: string;
  topic: TopicId;
  category: StoryCategory;
  year: number;
  publishedAt: string;
  readTime: string;
  authorIds: string[];
  featured: boolean;
  coverImage?: string;
  coverAlt?: string;
  summary: string;
  dataSource: string;
  methodology: string;
  steps: StoryStep[];
}

export const STORIES: DataStory[] = [
  {
    slug: 'why-prices-still-rise',
    id: 'pilot-01',
    title: 'ทำไมเงินเฟ้อลดลง แต่ของบางอย่างยังแพงขึ้น?',
    subtitle: 'เทียบตัวเลขเงินเฟ้อของประเทศ กับค่าครองชีพที่เราจ่ายจริงในแต่ละวัน',
    topic: 'craft',
    category: 'ปากท้องและเศรษฐกิจ',
    year: 2026,
    publishedAt: '2026-11-09',
    readTime: '6 min scroll',
    authorIds: ['frong-watcharapol', 'khli-editorial'],
    featured: true,
    summary:
      'ข่าวบอกว่าเงินเฟ้อ “ชะลอตัว” แต่เดินตลาดแล้วของยังแพง สองเรื่องนี้อาจไม่ได้ขัดกัน เพราะตอบคำถามคนละข้อ ข้อหนึ่งคือราคาเปลี่ยนเร็วแค่ไหนในแต่ละปี อีกข้อคือราคาอาหารและค่าเดินทางสะสมสูงขึ้นมาแล้วแค่ไหน',
    dataSource: 'ดัชนีราคาผู้บริโภค (CPI) แยกตามหมวดสินค้าและบริการ (Pilot 01)',
    methodology:
      'เทียบน้ำหนักของแต่ละหมวดในตะกร้าเงินเฟ้อทั่วไป กับการเปลี่ยนแปลงของดัชนีราคาสะสมย้อนหลัง 5 ปี แทนที่จะดูแค่อัตราเงินเฟ้อรายเดือน',
    steps: [
      {
        id: 'p1-step-1',
        kicker: '01 / ภาพรวมตัวเลข',
        heading: 'เงินเฟ้อรายปีลดลง แปลว่า “ราคาขึ้นช้าลง” ไม่ใช่ “ราคาลดลง”',
        body: 'พอค่าเฉลี่ยรายปีลดจาก 6% มาเหลือราว 1% คนอ่านข่าวก็มักรู้สึกว่าราคาน่าจะนิ่งแล้ว แต่ถ้าแยกดูทีละหมวด อาหารสำเร็จรูปและค่าเช่าที่อยู่อาศัยยังขยับขึ้นต่อจากฐานที่สูงอยู่แล้ว',
        chartTitle: 'การเปลี่ยนแปลงดัชนีราคาสะสม 5 ปีตามหมวดหลัก',
        chartUnit: '% เปลี่ยนแปลงสะสม',
        data: [
          { label: 'อาหารสำเร็จรูป', value: 18, highlight: true },
          { label: 'ค่าเดินทาง', value: 15, highlight: true },
          { label: 'วัตถุดิบสด', value: 12 },
          { label: 'เงินเฟ้อรวม', value: 9 },
          { label: 'เครื่องใช้ไฟฟ้า', value: 2 }
        ]
      },
      {
        id: 'p1-step-2',
        kicker: '02 / อีกชั้นของปัญหา',
        heading: 'ตะกร้าเงินเฟ้อเป็นค่าเฉลี่ย แต่แต่ละบ้านใช้เงินไม่เหมือนค่าเฉลี่ย',
        body: 'ครัวเรือนรายได้น้อยใช้รายได้ไปกับอาหารและพลังงานในสัดส่วนที่สูงกว่าค่าเฉลี่ยในตะกร้า CPI “เงินเฟ้อส่วนตัว” ของพวกเขาจึงสูงกว่าตัวเลขในพาดหัวข่าว',
        chartTitle: 'สัดส่วนค่าใช้จ่ายหมวดอาหารและเดินทางเทียบรายได้',
        chartUnit: '% ของรายจ่ายครัวเรือน',
        data: [
          { label: 'กลุ่มรายได้น้อย', value: 54, highlight: true },
          { label: 'ค่าเฉลี่ย CPI', value: 38 },
          { label: 'กลุ่มรายได้กลาง', value: 36 },
          { label: 'กลุ่มรายได้สูง', value: 24 }
        ]
      }
    ]
  }
];

export function storyBySlug(slug: string): DataStory | undefined {
  return STORIES.find((s) => s.slug === slug);
}
