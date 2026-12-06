export const TOKENS = {
  sodium: '#8ACED3',
  ink: '#0B1F21',
  paper: '#F5F7FA',
  blue: '#3A8284',
  pink: '#D18286',
  green: '#81C3A7',
  lavender: '#8E9DC4',
  coral: '#D687BA',
  mint: '#81C3A7'
} as const;

export const TRACK_COLORS = [
  TOKENS.blue,
  TOKENS.pink,
  TOKENS.lavender,
  TOKENS.green
] as const;

export const TRAIL_COLORS = [
  TOKENS.blue,
  TOKENS.pink,
  TOKENS.green,
  TOKENS.lavender,
  TOKENS.coral,
  TOKENS.mint
] as const;

export type TopicId = 'render' | 'interface' | 'craft' | 'systems';

export interface NavItem {
  label: string;
  href: string;
}

export interface Topic {
  id: TopicId;
  letter: 'K' | 'H' | 'L' | 'i';
  title: string;
  label: string;
  roleLabel: string;
  tagline: string;
  bg: string;
  fg: string;
  chipBg: string;
  chipFg: string;
  panelColA: string;
  panelColB: string;
  panelBand: string;
  weaveType: 'plus' | 'cross' | 'basket' | 'tartan';
  desc: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  org: string;
  city: string;
  topic: TopicId;
  bio: string;
  photo?: string;
  hiddenFromTeam?: boolean;
  portrait: {
    pal: [string, string, string, string];
    rows: string[];
  };
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ConstitutionRule {
  title: string;
  description: string;
}

export interface AboutContent {
  whoWeAre: {
    heading: string;
    lead: string;
    paragraphs: string[];
    jumpLabel: string;
  };
  howWeWork: {
    visionHeading: string;
    visionStatement: string;
    visionThai: string;
    constitutionHeading: string;
    constitutionIntro: string;
    constitution: ConstitutionRule[];
  };
  workWithUs: {
    heading: string;
    description: string;
    ctaLabel: string;
    href: string;
    note: string;
  };
}

export const SITE_META = {
  name: 'KHLi',
  footerLogo: 'khli.studio',
  tagline: 'Data Scrollytelling Media & Visual Journalism',
  location: {
    studio: 'KHLi Studio',
    city: 'Bangkok',
    country: 'Thailand',
    email: 'frongbook@hotmail.com'
  },
  siteTitleSuffix: ' — KHLi',
  homeTitle: 'KHLi — Data Scrollytelling Media & Visual Journalism',
  colophon:
    'Set in Inter Tight (Google Fonts) and the KHLi 7×9 bitmap, drawn as rectangles in code. Built with SvelteKit, TypeScript and D3.js for open data storytelling.',
  honesty:
    'KHLi Studio publishes independent visual journalism, scrollytelling investigations and open-data essays. Every dataset and methodology note is documented alongside the story.',
  version: '© 2026 khli.studio · v2.0'
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Stories', href: '/stories' },
  { label: 'Articles', href: '/articles' },
  { label: 'About', href: '/about' }
];

export const TOPICS: Topic[] = [
  {
    id: 'render',
    letter: 'K',
    title: 'Knowledge',
    label: 'K — Knowledge',
    roleLabel: 'What We Explore',
    tagline: 'เริ่มจากความรู้และหลักฐาน',
    bg: '#D18286',
    fg: '#3A8284',
    chipBg: '#D18286',
    chipFg: '#0B1F21',
    panelColA: '#8ACED3',
    panelColB: '#D687BA',
    panelBand: '#8ACED3',
    weaveType: 'plus',
    desc: 'ทุกเรื่องมาจากการค้นคว้าที่คนอื่นตรวจตามได้'
  },
  {
    id: 'interface',
    letter: 'H',
    title: 'Hope',
    label: 'H — Hope',
    roleLabel: 'What We Believe',
    tagline: 'เชื่อว่าหลายเรื่องเปลี่ยนให้ดีขึ้นได้',
    bg: '#3A8284',
    fg: '#81C3A7',
    chipBg: '#81C3A7',
    chipFg: '#0B1F21',
    panelColA: '#81C3A7',
    panelColB: '#3A8284',
    panelBand: '#81C3A7',
    weaveType: 'cross',
    desc: 'พอเข้าใจเรื่องหนึ่งมากขึ้น ทางเลือกและมุมมองใหม่ๆ ก็มักตามมา'
  },
  {
    id: 'craft',
    letter: 'L',
    title: 'Layers',
    label: 'L — Layers',
    roleLabel: 'How We Think',
    tagline: 'เรื่องหนึ่งเรื่องมีหลายชั้นเสมอ',
    bg: '#8E9DC4',
    fg: '#3A8284',
    chipBg: '#8E9DC4',
    chipFg: '#0B1F21',
    panelColA: '#D2CC81',
    panelColB: '#D687BA',
    panelBand: '#D2CC81',
    weaveType: 'basket',
    desc: 'เราดูทั้งบริบท ตัวเลข และชีวิตของคนที่อยู่ในเรื่อง'
  },
  {
    id: 'systems',
    letter: 'i',
    title: 'Inside',
    label: 'i — Inside',
    roleLabel: 'What We Reveal',
    tagline: 'มองเข้าไปข้างใน ให้เห็นสิ่งที่ซ่อนอยู่',
    bg: '#81C3A7',
    fg: '#3A8284',
    chipBg: '#2F6E70',
    chipFg: '#FFFFFF',
    panelColA: '#8E9DC4',
    panelColB: '#3A8284',
    panelBand: '#8E9DC4',
    weaveType: 'tartan',
    desc: 'ชวนดูความเชื่อมโยงที่เรามักเดินผ่านไปโดยไม่ทันสังเกต'
  }
];

export const HERO_COPY = {
  h1: 'KHLi (คลี่) is a Thai data scrollytelling studio. We publish interactive stories and visual journalism.',
  address: ['KHLi Studio', 'Data Scrollytelling'],
  date: 'EST. 2026',
  cycle: [
    { desktop: 'KNOWLEDGE', mobile: ['KNOW', 'LEDGE'], caption: '(K — Knowledge)' },
    { desktop: 'HOPE', mobile: ['HOPE'], caption: '(H — Hope)' },
    { desktop: 'LAYERS', mobile: ['LAY', 'ERS'], caption: '(L — Layers)' },
    { desktop: 'INSIDE', mobile: ['IN', 'SIDE'], caption: '(i — Inside)' }
  ],
  split: [
    { left: '', right: 'เรื่องบางเรื่องดูง่าย' },
    { left: 'เพราะเรายังไม่ได้', right: 'คลี่ออกมาดู' },
    { left: 'คลี่ · KHLi', right: '' },
    { left: 'เราหยิบเรื่องใกล้ตัว', right: 'มาตั้งคำถาม แล้วหาคำตอบจากหลักฐาน' },
    { left: 'จนเห็นบริบทที่ซ่อนอยู่', right: 'ในมุมที่อาจไม่เคยสังเกต' }
  ],
  final: 'แล้วคิดต่อได้ไกลกว่าเดิม',
  aboutLead:
    '“คลี่” เล่าเรื่องใกล้ตัวด้วยข้อมูล เริ่มจากคำถามง่ายๆ แล้วค่อยๆ คลี่ให้เห็นมุมที่เราไม่เคยมอง',
  aboutP1:
    'เรามักเริ่มจากเรื่องที่ใครๆ ก็คิดว่ารู้แล้ว ลองถามต่ออีกนิด ไปหาข้อมูลมาดู แล้วเล่าออกมาให้อ่านง่ายและอยากอ่านจนจบ',
  aboutP2:
    'งานของเรามีสองแบบ Stories เป็นเรื่องเล่าแบบ Scrollytelling ที่ภาพและข้อมูลเปลี่ยนไปตามที่คุณเลื่อน ส่วน Articles เป็นบทความเชิงลึก บทวิเคราะห์ และข่าวสาร',
  topicsLead: 'สี่ตัวอักษรของ KHLi คือสี่เรื่องที่เราเชื่อ (Knowledge · Hope · Layers · Inside)',
  posterLeftHead: ['2026', 'คลี่ · KHLi', 'Question-led', 'Evidence-based', 'Visually told'],
  posterRightHead: [
    'Stories — Interactive Scrollytelling',
    'Articles — Essays & Explainers',
    'Knowledge · Hope · Layers · Inside',
    'Good Question + Evidence + Perspective Shift',
    'khli.studio · Bangkok'
  ]
} as const;

export const TEAM: TeamMember[] = [
  {
    id: 'chokdee-ceo',
    name: 'โชคดี (Chokdee)',
    role: 'CEO · Chihuahua',
    org: 'KHLi Studio',
    city: 'Bangkok',
    topic: 'craft',
    photo: '/team/chokdee.jpg',
    bio: 'ซีอีโอสี่ขาพันธุ์ชิวาวา ดูแลฝ่ายกำลังใจ นั่งตรวจงานอยู่ข้างโต๊ะ และไม่เคยยอมให้เวลาขนมเลื่อนแม้แต่นาทีเดียว',
    portrait: {
      pal: ['#D18286', '#F5D6BA', '#0B1F21', '#FFFFFF'],
      rows: [
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000220000000000000000002200000',
        '00002112000000000000000021120000',
        '00002131200000000000000213120000',
        '00021131120000000000002113112000',
        '00021133120000000000002133112000',
        '00021133112002222220021133112000',
        '00021133111221111112211133112000',
        '00002111111111111111111111120000',
        '00002111111111111111111111120000',
        '00000211111111111111111111200000',
        '00000021111111111111111112000000',
        '00000021122211111111222112000000',
        '00000021223221111112232212000000',
        '00000021222221111112222212000000',
        '00000021122211133111222112000000',
        '00000002111111333311111120000000',
        '00000002111113322331111120000000',
        '00000000211113322331111200000000',
        '00000000021111333311112000000000',
        '00000000002111211211120000000000',
        '00000000000221111112200000000000',
        '00000000000222222222200000000000',
        '00000000002111133111120000000000',
        '00000000021111333311112000000000',
        '00000000211111333311111200000000',
        '00000000211111133111111200000000',
        '00000000211111111111111200000000',
        '00000000211111111111111200000000',
        '00000000000000000000000000000000'
      ]
    }
  },
  {
    id: 'frong-watcharapol',
    name: 'Watcharapol (Frong)',
    role: 'เบ๊ประจำทีม · ทำทุกอย่างเพื่อหาค่าอาหารเลี้ยง CEO',
    org: 'KHLi Studio',
    city: 'Bangkok',
    topic: 'systems',
    photo: '/team/frong.jpg',
    bio: 'รับทุกตำแหน่ง ตั้งแต่ค้นข้อมูล ออกแบบภาพ ไปจนถึงเขียนโค้ด ทั้งหมดก็เพื่อหาค่าอาหารและขนมมาเลี้ยงท่าน CEO โชคดี',
    portrait: {
      pal: ['#81C3A7', '#3A8284', '#0B1F21', '#FFFFFF'],
      rows: [
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000000000022222222000000000000',
        '00000000000222222222200000000000',
        '00000000002222222222220000000000',
        '00000000022222222222222000000000',
        '00000000222222111122222200000000',
        '00000000222221111112222200000000',
        '00000000222221111112222200000000',
        '00000000222221111112222200000000',
        '00000000222222111122222200000000',
        '00000000222222211222222200000000',
        '00000000022122122122122000000000',
        '00000000022111111111122000000000',
        '00000000011122211222111000000000',
        '00000000011111111111111000000000',
        '00000000001111122111110000000000',
        '00000000002111111111120000000000',
        '00000000000111222211100000000000',
        '00000000000111111111100000000000',
        '00000000000221111112200000000000',
        '00000000000221111112200000000000',
        '00000000000122222222100000000000',
        '00000000000111111111100000000000',
        '00000000001111111111110000000000',
        '00000000011111111111111000000000',
        '00000001111111111111111110000000',
        '00001111111111111111111111110000',
        '00011111111111111111111111111000',
        '00111111111111111111111111111100',
        '00000000000000000000000000000000'
      ]
    }
  },
  {
    id: 'khli-editorial',
    name: 'Editorial & Visual Desk',
    role: 'Storytelling · Information Design',
    org: 'KHLi Studio',
    city: 'Bangkok',
    topic: 'craft',
    hiddenFromTeam: true,
    bio: 'เลือกคำถาม ตรวจหลักฐาน และออกแบบภาพที่ช่วยให้เข้าใจเรื่องซับซ้อน โดยไม่ทำให้ความหมายตกหล่น',
    portrait: {
      pal: ['#D18286', '#3A8284', '#0B1F21', '#FFFFFF'],
      rows: [
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000000000000000000000000000000',
        '00000000000000022000000000000000',
        '00000000000022222222000000000000',
        '00000000002222222222220000000000',
        '00000000022222222222222000000000',
        '00000000022222222222222000000000',
        '00000000222222222222222200000000',
        '00000000222222222222222200000000',
        '00000000222222222222222200000000',
        '00000002222122111122122220000000',
        '00000002221222211222212220000000',
        '00000002222222222222222220000000',
        '00000002222112122111122220000000',
        '00000002222211211211222220000000',
        '00000022222122211222112222000000',
        '00000022222111122111122222000000',
        '00000022222111111111122222000000',
        '00000022222111122111122222000000',
        '00000022222211111111222222000000',
        '00000002222221111112222220000000',
        '00000002222221111112222220000000',
        '00000000000011111111000000000000',
        '00000000000011111111000000000000',
        '00000000001133111133110000000000',
        '00000001111111111111111110000000',
        '00000111111111111111111111100000',
        '00011111111111111111111111111000',
        '00111111111111111111111111111100',
        '00111111111111111111111111111100',
        '00000000000000000000000000000000'
      ]
    }
  }
];

export const FAQ: FaqItem[] = [
  {
    q: 'KHLi (คลี่) คืออะไร ชื่อนี้มาจากไหน?',
    a: '“คลี่” เป็นสื่อเล่าเรื่องด้วยข้อมูลและภาพ เราหยิบเรื่องใกล้ตัวมาคลี่ออกดูทีละชั้น ส่วนชื่อ KHLi มาจากอักษรตัวแรกของ 4 คำ คือ Knowledge, Hope, Layers และ Inside'
  },
  {
    q: 'Stories, Articles และ Visual Notes ต่างกันอย่างไร?',
    a: 'Stories เป็นเรื่องเล่าที่ภาพและข้อมูลเปลี่ยนไปตามที่คุณเลื่อนอ่าน Articles เป็นบทความเชิงลึก บทวิเคราะห์ และข่าวสาร ส่วน Visual Notes เป็นอินโฟกราฟิกภาพใหญ่ ที่สรุปหนึ่งประเด็นให้จบในภาพเดียว'
  },
  {
    q: 'คลี่ตรวจความถูกต้องของข้อมูลอย่างไร?',
    a: 'ท้ายทุกเรื่องมีบันทึกที่มาของข้อมูลและวิธีคิด (Data Source & Methodology) และเราจะบอกเสมอว่าตรงไหนคือข้อเท็จจริง ตรงไหนคือข้อสังเกตหรือมุมมองของเรา'
  },
  {
    q: 'เอาอินโฟกราฟิกหรือกราฟของคลี่ไปแชร์ต่อได้ไหม?',
    a: 'ได้เลยครับ จะแชร์ต่อ ใช้สอน หรือใช้ประกอบการพูดคุยก็ได้ ขอแค่ให้เครดิต khli.studio และแหล่งข้อมูลต้นทาง ถ้าจะเอาไปใช้ในงานอื่นหรือดัดแปลงต่อ ส่งอีเมลมาคุยกันก่อนได้ที่ frongbook@hotmail.com'
  },
  {
    q: 'อยากเสนอเรื่องให้คลี่ หรือเจอข้อมูลผิด ต้องทำอย่างไร?',
    a: 'ถ้ามีเรื่องใกล้ตัวที่อยากให้ลองคลี่ดู หรือเจอข้อมูลที่ไม่ถูกต้อง ส่งรายละเอียดมาได้ที่ frongbook@hotmail.com เรายินดีรับฟังและจะแก้ให้ถูกต้องครับ'
  }
];

export const ABOUT_CONTENT: AboutContent = {
  whoWeAre: {
    heading: 'เรื่องบางเรื่องดูง่าย เพราะเรายังไม่ได้คลี่มันออกมาดู',
    lead: 'KHLi Studio (คลี่) เริ่มต้นในปี 2026 โดยคนที่เชื่อว่าข้อมูลกับภาพช่วยให้เรื่องยากๆ เข้าใจง่ายขึ้นได้',
    paragraphs: [
      'เราเอาข้อมูล งานออกแบบ และโค้ดมาทำงานด้วยกัน เพื่อให้เรื่องที่ดูซับซ้อนกลายเป็นเรื่องที่คนอยากหยิบมาคุยต่อ',
      'งานแต่ละชิ้นเริ่มจากคำถามเล็กๆ ในชีวิตประจำวัน เราไปหาหลักฐานจากข้อมูลจริง เรียบเรียงให้อ่านง่าย แล้วเล่าผ่านภาพที่กดสำรวจได้ คุณจะได้เห็นรายละเอียดที่ซ่อนอยู่ในเรื่องใกล้ตัวด้วยตาตัวเอง'
    ],
    jumpLabel: 'อยากคุยหรือทำงานด้วยกัน ↓'
  },
  howWeWork: {
    visionHeading: 'Our Vision',
    visionStatement:
      'We use data, design and story to start conversations that help people understand.',
    visionThai:
      'เราอยากใช้ข้อมูล งานออกแบบ และเรื่องเล่า ชวนทุกคนมาคุยกัน และเห็นเรื่องใกล้ตัวชัดขึ้นจากมุมใหม่',
    constitutionHeading: 'หลักการทำงาน (Editorial Constitution)',
    constitutionIntro:
      'งานทุกชิ้นของคลี่ทำตามหลักเดียวกัน ตั้งแต่ตั้งคำถาม ตรวจที่มาของข้อมูล ไปจนถึงแยกข้อเท็จจริงออกจากข้อสังเกต',
    constitution: [
      {
        title: 'Question-led',
        description:
          'เราเริ่มจากคำถามที่อยากรู้จริง แล้วปล่อยให้ข้อมูลพาไป แม้คำตอบจะไม่ตรงกับที่คิดไว้'
      },
      {
        title: 'Evidence-based',
        description:
          'ทุกเรื่องตั้งอยู่บนข้อมูลที่บอกที่มาได้ และเราแยกให้เห็นเสมอว่าตรงไหนคือข้อเท็จจริง ตรงไหนคือมุมมองของเรา'
      },
      {
        title: 'Visually told',
        description:
          'เราใช้ภาพและ Interactive เท่าที่จำเป็น ทุกภาพต้องช่วยให้เรื่องที่ซับซ้อนเข้าใจง่ายขึ้น'
      },
      {
        title: 'Perspective Shift',
        description:
          'เราเว้นที่ให้คนอ่านได้คิดต่อและมองจากมุมของตัวเอง เราไม่ตัดสินแทนใคร'
      }
    ]
  },
  workWithUs: {
    heading: 'มาคุยกัน หรือเล่าเรื่องไปด้วยกัน',
    description:
      'ตอนนี้คลี่ยังเป็นสตูดิโอเล็กๆ ถ้าคุณมีประเด็นใกล้ตัว มีชุดข้อมูลน่าสนใจ หรืออยากชวนทำโปรเจกต์สื่อสารข้อมูลเล็กๆ ด้วยกัน ทักมาคุยก่อนได้เลยครับ',
    ctaLabel: 'ส่งอีเมลหาเรา →',
    href: 'mailto:frongbook@hotmail.com?subject=Say%20Hi%20%E2%80%94%20KHLi%20Studio',
    note: 'frongbook@hotmail.com'
  }
};

export function topicById(id: TopicId): Topic {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

export function memberById(id: string): TeamMember {
  return TEAM.find((m) => m.id === id) ?? TEAM[0];
}
