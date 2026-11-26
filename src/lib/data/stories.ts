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

export type StoryFormat = 'bars' | 'timeline';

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
  /** Unpublished drafts stay out of the homepage, sitemap, and related links. */
  draft?: boolean;
  /** `timeline` is a full-bleed time scale. Defaults to the bar-chart scrolly. */
  format?: StoryFormat;
  coverImage?: string;
  coverAlt?: string;
  summary: string;
  dataSource: string;
  methodology: string;
  steps: StoryStep[];
}

export const STORIES: DataStory[] = [
  {
    slug: 'grew-fast-then-slowed',
    id: 'draft-growth-01',
    title: 'ไทยเคยโตเร็ว แล้วอะไรทำให้เราไปต่อช้าลง',
    subtitle: 'เดินตามเวลาตั้งแต่ปี 1960 ถึง 2056 ทุกปียาวเท่ากัน เพื่อดูว่าฝีเท้าที่ช้าลงกินระยะทางเท่าไร',
    topic: 'craft',
    category: 'ปากท้องและเศรษฐกิจ',
    year: 2026,
    publishedAt: '2026-11-26',
    readTime: 'ร่าง · เลื่อนตามเวลา',
    authorIds: ['frong-watcharapol', 'khli-editorial'],
    featured: false,
    draft: true,
    format: 'timeline',
    summary:
      'ร่างแรกของเรื่องเส้นเวลา ระยะบนจอเท่ากับเวลาที่ผ่านไป เส้นทึบคือสิ่งที่เกิดแล้วถึงปี 2025 เส้นประคือฉากทัศน์ และธงคือเป้าหมายที่ยังไม่เกิด เกาหลีใต้เป็นเส้นจางบนหน่วยเดียวกัน ส่วนไต้หวันไม่มีชุดข้อมูลนี้ใน WDI จึงไม่ใส่',
    dataSource:
      'เส้นหลักคือ GDP ต่อหัวของไทย ราคาคงที่ปี 2015 (WDI NY.GDP.PCAP.KD) ปี 1960–2025 รุ่นข้อมูล 11 พ.ย. 2026 ดึงเมื่อ 26 พ.ย. 2026 ค่าที่วาดเป็นตัวเลขดิบ ป้ายปัดทศนิยม 1 ตำแหน่ง อัตราโตรายปีบนเส้นมาจาก NY.GDP.PCAP.KD.ZG เส้นจางคือเกาหลีใต้ตัวชี้วัดเดียวกัน GNI วิธี Atlas (NY.GNP.PCAP.CD) ใช้เฉพาะในข้อความ ไม่ได้วาดบนแกนเดียวกับเส้นนี้ ตัวเลขช่วงเวลา งานในระบบ อัตราส่วนถึงเส้นรายได้สูง และฉากทัศน์ 5.4% / 2.2% / 2.9% มาจากรายงาน World Bank (2026) Building Thailand’s Future Today เส้นรายได้สูง FY27 ที่ 14,375 ดอลลาร์อ้างตามแหล่งในโครงเรื่อง ยังไม่ได้ดาวน์โหลดซ้ำในรอบนี้',
    methodology:
      'บนเดสก์ท็อปเลื่อนแนวนอน 1 ปี = 300 พิกเซล ตำแหน่งของปีคือ x = 1,200 + (ปี − 1960) × 300 ความสูงเส้นอดีต 1 พิกเซล = 12 ดอลลาร์ บนมือถือเลื่อนแนวตั้ง 1 ปี = 240 พิกเซล และแกนมูลค่าถูกย่อให้เส้นของไทยพอดีความกว้างจอ เพราะมาตราส่วน 1 พิกเซล = 12 ดอลลาร์ทำให้ปี 2025 สูงเกินจอ อดีตถึงปี 2025 เป็นเส้นทึบ ตั้งแต่ปี 2026 เป็นเส้นประบนพื้นหลังคนละโทน เส้นประทบต้นจากค่าปี 2025 ตามอัตราที่ระบุ เพื่อให้เห็นความชัน ไม่ใช่ตัวเลขรายปีทางการ และไม่ได้ไปชนเส้นรายได้สูงซึ่งคนละหน่วย ธงเท่าตัวคือปีแรกที่ GDP ต่อหัวถึงสองเท่าของจุดตั้ง ธงที่สามเริ่มปี 1991 ตัวเลื่อนท้ายเรื่องใช้ n = ln(14,375 ÷ 7,690) ÷ ln(1 + g) ที่ 2.2% ได้ราวปี 2054 ซึ่งแสดงคู่กับปี 2056 ของธนาคารโลก ตัวเลขช่วง 8.0 / 4.8 / 3.6 / 2.2% เป็นของรายงานซึ่งไม่นับปีที่เศรษฐกิจหด',
    steps: []
  },
  {
    slug: 'why-prices-still-rise',
    id: 'pilot-01',
    title: 'ทำไมเงินเฟ้อลดลง แต่ของบางอย่างยังแพงขึ้น?',
    subtitle: 'คลี่ตัวเลขเงินเฟ้อระดับประเทศเทียบกับตะกร้าค่าครองชีพจริงในชีวิตประจำวัน',
    topic: 'craft',
    category: 'ปากท้องและเศรษฐกิจ',
    year: 2026,
    publishedAt: '2026-11-09',
    readTime: '6 min scroll',
    authorIds: ['frong-watcharapol', 'khli-editorial'],
    featured: true,
    summary:
      'ตัวเลขเงินเฟ้อทั่วไปที่ประกาศว่า “ชะลอตัว” กับความรู้สึกเวลาเดินตลาดอาจไม่ได้ขัดแย้งกัน แต่กำลังตอบคำถามคนละระดับ ระหว่างอัตราการเปลี่ยนแปลงรายปีกับระดับราคาสะสมของหมวดอาหารและค่าเดินทาง',
    dataSource: 'ดัชนีราคาผู้บริโภค (CPI) แยกตามหมวดสินค้าและบริการ (Pilot 01)',
    methodology:
      'เปรียบเทียบน้ำหนักในตะกร้าเงินเฟ้อทั่วไปกับการเปลี่ยนแปลงของดัชนีราคาสะสมย้อนหลัง 5 ปี แทนการดูเฉพาะอัตราเงินเฟ้อรายเดือน',
    steps: [
      {
        id: 'p1-step-1',
        kicker: '01 / ภาพรวมตัวเลข',
        heading: 'เงินเฟ้อรายปีลดลง แปลว่า “ราคาขึ้นช้าลง” ไม่ใช่ “ราคาลดลง”',
        body: 'เมื่อค่าเฉลี่ยรายปีลดจาก 6% ลงมาเหลือใกล้ 1% คนอ่านข่าวมักรู้สึกว่าราคาควรนิ่งขึ้น แต่เมื่อแยกดูตามหมวด อาหารสำเร็จรูปและค่าเช่าที่อยู่อาศัยยังขยับขึ้นบนฐานเดิมที่สูงอยู่แล้ว',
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
        heading: 'น้ำหนักในตะกร้าค่าเฉลี่ย ไม่เท่ากับสัดส่วนเงินในกระเป๋าทุกคน',
        body: 'ครัวเรือนรายได้น้อยใช้สัดส่วนรายได้กับอาหารและพลังงานสูงกว่าค่าเฉลี่ยในตะกร้า CPI ทำให้ “เงินเฟ้อส่วนตัว” สูงกว่าตัวเลขพาดหัวข่าว',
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
  },
  {
    slug: 'same-data-different-stories',
    id: 'pilot-02',
    title: 'ข้อมูลเดียวกัน ทำไมถึงเล่าได้คนละเรื่อง?',
    subtitle: 'ทดลองขยับ Timeframe, ค่าเฉลี่ย และแกนกราฟ เพื่อดูว่าตัวเลือกเล็กๆ เปลี่ยนข้อสรุปได้อย่างไร',
    topic: 'systems',
    category: 'การอ่านข้อมูล',
    year: 2026,
    publishedAt: '2026-11-16',
    readTime: '5 min scroll',
    authorIds: ['frong-watcharapol', 'khli-editorial'],
    featured: true,
    summary:
      'ชุดข้อมูลเดียวกันเป๊ะ อาจถูกนำไปสรุปว่า “ดีขึ้นมาก” หรือ “แทบไม่ขยับ” ได้พร้อมกัน ขึ้นอยู่กับจุดเริ่มต้นของช่วงเวลา การเลือกใช้ Mean หรือ Median และระดับการรวมกลุ่มข้อมูล',
    dataSource: 'ชุดข้อมูลจำลองเพื่อการทดลองเชิงทัศนภาพ (KHLi Pilot 02)',
    methodology:
      'เปรียบเทียบผลลัพธ์จากการเปลี่ยนพารามิเตอร์ 3 ตัว ได้แก่ ช่วงเวลาอ้างอิง ค่ากลางทางสถิติ และการตัดช่วงแกนแนวตั้ง',
    steps: [
      {
        id: 'p2-step-1',
        kicker: '01 / Average vs Median',
        heading: 'ค่าเฉลี่ย (Mean) เพียงตัวเดียวอาจถูกดึงโดยคนกลุ่มเล็กๆ',
        body: 'เมื่อชุดข้อมูลมีความเหลื่อมล้ำสูง เช่น รายได้หรือเวลาเดินทาง ค่าเฉลี่ยเลขคณิตจะสูงกว่าค่ามัธยฐาน (Median) อย่างมีนัยสำคัญ จนทำให้ภาพรวมดูดีกว่าสิ่งที่คนส่วนใหญ่เจอจริง',
        chartTitle: 'ค่าสถิติจากชุดข้อมูลรายได้ตัวอย่างชุดเดียวกัน',
        chartUnit: 'หน่วย: พันบาท / เดือน',
        data: [
          { label: 'Top 10% เฉลี่ย', value: 94, highlight: true },
          { label: 'Mean (ค่าเฉลี่ย)', value: 42, highlight: true },
          { label: 'Median (ค่ากลาง)', value: 26 },
          { label: 'Bottom 50%', value: 19 }
        ]
      },
      {
        id: 'p2-step-2',
        kicker: '02 / Timeframe Shift',
        heading: 'เปลี่ยนจุดเริ่มต้นกราฟแค่ 2 ปี เส้นเรื่องก็กลับด้าน',
        body: 'การตัดช่วงเวลาเริ่มจากจุดต่ำสุดหรือจุดสูงสุดก่อนหน้า ทำให้เส้นแนวโน้มเปลี่ยนจาก “ฟื้นตัวแรง” เป็น “ยังต่ำกว่าระดับเดิม” ได้ทันทีโดยไม่ต้องแก้ตัวเลขแม้แต่ตัวเดียว',
        chartTitle: 'ดัชนีเปรียบเทียบตามปีฐานที่เลือกอ้างอิง',
        chartUnit: 'คะแนนดัชนี',
        data: [
          { label: 'เทียบปี 2019', value: 96 },
          { label: 'เทียบปี 2021', value: 118, highlight: true },
          { label: 'เทียบปี 2023', value: 103 },
          { label: 'เทียบปี 2025', value: 101 }
        ]
      }
    ]
  },
  {
    slug: 'commute-cost-gap',
    id: 'st-03',
    title: 'ภาษีแฝงของการเดินทาง: ค่าต่อรถที่มองไม่เห็นในค่าโดยสาร',
    subtitle: 'สำรวจสัดส่วนค่าเดินทางต่อค่าแรงขั้นต่ำ เมื่อการเชื่อมต่อระบบรางและรถเมล์ยังคิดค่าแรกเข้าแยกกัน',
    topic: 'render',
    category: 'เมืองและการเดินทาง',
    year: 2026,
    publishedAt: '2026-10-20',
    readTime: '5 min scroll',
    authorIds: ['frong-watcharapol'],
    featured: false,
    summary:
      'การต่อรถเพียง 1 ครั้งอาจทำให้ค่าเดินทางไป–กลับพุ่งขึ้นเกือบเท่าตัว เราลองคำนวณเส้นทางยอดนิยมเพื่อดูว่าใครกำลังจ่ายแพงที่สุด',
    dataSource: 'ตารางค่าโดยสารระบบขนส่งสาธารณะและข้อมูลสำรวจการเดินทาง',
    methodology:
      'คำนวณค่าโดยสารไป–กลับช่วงเร่งด่วนเทียบกับค่าแรงขั้นต่ำรายวันในเขตเมือง',
    steps: [
      {
        id: 'commute-1',
        kicker: '01 / เดินทางต่อเดียว',
        heading: 'คนที่อยู่ในแนวรถไฟฟ้าสายเดียว คุมค่าใช้จ่ายได้ต่ำกว่า 18%',
        body: 'ผู้โดยสารที่ไม่ต้องเปลี่ยนผู้ให้บริการหลีกเลี่ยงค่าแรกเข้าซ้ำซ้อน ทำให้สัดส่วนค่าเดินทางต่อวันคงที่กว่า',
        chartTitle: 'ค่าโดยสารไป–กลับต่อค่าแรงขั้นต่ำ (วงใน)',
        chartUnit: '% ของค่าแรงรายวัน',
        data: [
          { label: 'รถเมล์ต่อเดียว', value: 9 },
          { label: 'รถไฟฟ้า 1 สาย', value: 17, highlight: true },
          { label: 'รถไฟฟ้า + สองแถว', value: 23 },
          { label: 'รถไฟฟ้า 2 สาย', value: 29 }
        ]
      },
      {
        id: 'commute-2',
        kicker: '02 / ข้ามผู้ให้บริการ',
        heading: 'ยิ่งอยู่วงนอก ยิ่งต้องต่อหลายทอดและจ่ายค่าแรกเข้าซ้ำ',
        body: 'การเดินทาง 3 ต่อจากชานเมืองผลักให้ค่าเดินทางกินสัดส่วนเกิน 40% ของรายได้รายวัน',
        chartTitle: 'ค่าโดยสารไป–กลับต่อค่าแรงขั้นต่ำ (วงนอก)',
        chartUnit: '% ของค่าแรงรายวัน',
        data: [
          { label: 'รถเมล์', value: 14 },
          { label: 'รถไฟฟ้า 1 สาย', value: 24 },
          { label: 'รถไฟฟ้า 2 สาย', value: 38, highlight: true },
          { label: 'เชื่อมต่อ 3 ระบบ', value: 44, highlight: true }
        ]
      }
    ]
  }
];

export function storyBySlug(slug: string): DataStory | undefined {
  return STORIES.find((s) => s.slug === slug);
}

export function publishedStories(): DataStory[] {
  return STORIES.filter((story) => !story.draft);
}

export function storyStat(story: DataStory): string {
  if (story.format === 'timeline') return 'เส้นเวลา 1960–2056';
  return `${story.steps.length} เฟรม`;
}
