export const TOKENS = {
  sodium: '#8AB4FF',
  ink: '#0A0A0A',
  paper: '#FFFFFF',
  tint: '#E6EEFF',
  blue: '#1A4EC4',
  pink: '#D873B3',
  green: '#2BA676',
  lavender: '#A98BF7',
  coral: '#FF5A5A',
  mint: '#22C98A'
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
  tagline: 'Data Storytelling Media & Visual Journalism',
  location: {
    studio: 'KHLi Studio',
    city: 'Bangkok',
    country: 'Thailand',
    email: 'frongbook@hotmail.com'
  },
  siteTitleSuffix: ' — KHLi',
  homeTitle: 'KHLi — Data Storytelling Media & Visual Journalism',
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
    tagline: 'สำรวจความรู้และหลักฐาน',
    bg: '#D873B3',
    fg: TOKENS.blue,
    chipBg: '#D873B3',
    chipFg: '#0A0A0A',
    panelColA: TOKENS.sodium,
    panelColB: '#FF5A36',
    panelBand: TOKENS.sodium,
    weaveType: 'plus',
    desc: 'การค้นคว้าที่ตรวจสอบได้'
  },
  {
    id: 'interface',
    letter: 'H',
    title: 'Hope',
    label: 'H — Hope',
    roleLabel: 'What We Believe',
    tagline: 'เชื่อในความเป็นไปได้ของการเปลี่ยนแปลง',
    bg: TOKENS.blue,
    fg: '#2BA676',
    chipBg: '#2BA676',
    chipFg: '#0A0A0A',
    panelColA: '#18B47E',
    panelColB: TOKENS.blue,
    panelBand: '#18B47E',
    weaveType: 'cross',
    desc: 'ความเข้าใจที่ดีขึ้นช่วยเปิดทางเลือกและมุมมองใหม่'
  },
  {
    id: 'craft',
    letter: 'L',
    title: 'Layers',
    label: 'L — Layers',
    roleLabel: 'How We Think',
    tagline: 'มองให้เห็นความซับซ้อนในเรื่องราวมีหลายชั้น',
    bg: '#A98BF7',
    fg: TOKENS.blue,
    chipBg: '#A98BF7',
    chipFg: '#0A0A0A',
    panelColA: '#F5B700',
    panelColB: '#FF5A36',
    panelBand: '#F5B700',
    weaveType: 'basket',
    desc: 'ทั้งบริบท ตัวเลข และประสบการณ์ของผู้คน'
  },
  {
    id: 'systems',
    letter: 'i',
    title: 'Inside',
    label: 'i — Inside',
    roleLabel: 'What We Reveal',
    tagline: 'ค้นพบสิ่งที่อยู่ภายในเรื่องราว',
    bg: '#2BA676',
    fg: TOKENS.blue,
    chipBg: TOKENS.blue,
    chipFg: '#FFFFFF',
    panelColA: '#A98BF7',
    panelColB: TOKENS.blue,
    panelBand: '#A98BF7',
    weaveType: 'tartan',
    desc: 'พาเข้าไปดูกลไกเบื้องหลัง และความสัมพันธ์ที่อาจมองข้าม'
  }
];

export const HERO_COPY = {
  h1: 'KHLi, a data storytelling media studio publishing interactive scrollytelling and visual journalism.',
  address: ['KHLi Studio', 'Data Storytelling'],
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
    { left: 'หยิบเรื่องใกล้ตัวที่คุ้นเคย', right: 'มาลองตั้งคำถามและสืบค้นจากหลักฐาน' },
    { left: 'เพื่อเห็นบริบทที่ซ่อนอยู่', right: 'และเปิดพื้นที่ให้คิดต่อได้ไกลกว่าเดิม' }
  ],
  final: 'ในมุมที่อาจไม่เคยสังเกต',
  aboutLead:
    '“คลี่” คือพื้นที่เล่าเรื่องจากคำถาม ข้อมูล และการค้นคว้า เพื่อชวนมองเรื่องที่คุ้นเคยในมุมใหม่',
  aboutP1:
    'เราเริ่มจากเรื่องใกล้ตัวหรือคำอธิบายที่ใครๆ ก็คิดว่าเข้าใจแล้ว เล่าให้ออกมาเป็นเรื่องที่ติดตามง่าย',
  aboutP2:
    'งานของเราแบ่งเป็นสองรูปแบบ Stories สำหรับงาน Scrollytelling ที่ชวนสำรวจความเชื่อมโยง และ Articles สำหรับบทความเชิงลึก บทวิเคราะห์ และข่าวสาร',
  topicsLead: 'สิ่งที่ KHLi · คลี่ เชื่อ (Knowledge · Hope · Layers · Inside)',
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
    bio: 'ซีอีโอสี่ขาพันธุ์ชิวาวา ผู้บริหารสูงสุดฝ่ายกำลังใจ ตรวจงานข้างโต๊ะ และกำกับดูแลเวลาขนมอย่างเคร่งครัด',
    portrait: {
      pal: ['#D873B3', '#F5D6BA', '#0A0A0A', '#FFFFFF'],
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
    bio: 'รับจบทุกตำแหน่งตั้งแต่ค้นคว้าข้อมูล ออกแบบภาพ ยันเขียนโค้ด เพื่อหาค่าอาหารและขนมมาเลี้ยงท่าน CEO โชคดี',
    portrait: {
      pal: [TOKENS.green, TOKENS.blue, TOKENS.ink, TOKENS.paper],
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
    bio: 'คัดเลือกคำถาม ตรวจสอบหลักฐาน และออกแบบภาพเล่าเรื่องให้เข้าใจกลไกซับซ้อนโดยไม่ลดทอนความหมาย',
    portrait: {
      pal: [TOKENS.pink, TOKENS.blue, TOKENS.ink, TOKENS.paper],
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
    q: 'KHLi (คลี่) คืออะไร และชื่อนี้มีความหมายว่าอย่างไร?',
    a: '“คลี่” คือ สื่อเล่าเรื่องด้วยข้อมูลและภาพที่หยิบเรื่องใกล้ตัวมาลองคลี่ออกดูให้เห็นมุมมองที่น่าสนใจ ส่วนชื่อ KHLi ย่อมาจาก 4 คำคือ Knowledge, Hope, Layers และ Inside'
  },
  {
    q: 'Stories, Articles และ Visual Notes ต่างกันอย่างไร?',
    a: 'Stories คือเรื่องเล่าที่เลื่อนดูภาพและข้อมูลได้, Articles คือบทความเชิงลึก บทวิเคราะห์ และข่าวสาร ส่วน Visual Notes คือ Infographic ภาพใหญ่ที่สรุปหนึ่งประเด็นให้เข้าใจได้ในภาพเดียว'
  },
  {
    q: 'คลี่ตรวจสอบความถูกต้องของข้อมูลอย่างไร?',
    a: 'ท้ายทุกเรื่องจะมีบันทึกบอกที่มาของข้อมูลและวิธีคิด (Data Source & Methodology) ชัดเจน พร้อมแยกให้เห็นว่าส่วนไหนคือข้อเท็จจริง และส่วนไหนคือข้อสังเกตหรือมุมมองเพิ่มเติม'
  },
  {
    q: 'นำภาพ Infographic หรือกราฟของคลี่ไปแชร์ต่อได้ไหม?',
    a: 'ยินดีครับ สามารถนำไปแชร์ต่อหรือใช้ประกอบการเรียนการสอนและพูดคุยได้โดยระบุเครดิต khli.studio และแหล่งข้อมูลต้นทาง หากต้องการนำไปใช้ในงานอื่นหรือปรับแก้ต่อ สามารถส่งอีเมลมาคุยกันก่อนได้ที่ frongbook@hotmail.com'
  },
  {
    q: 'อยากเสนอคำถามให้คลี่ช่วยสำรวจ หรือแจ้งข้อมูลคลาดเคลื่อนทำอย่างไร?',
    a: 'หากมีเรื่องใกล้ตัวที่อยากให้ช่วยคลี่ออกมาดู หรือพบจุดผิดพลาดของข้อมูล สามารถส่งรายละเอียดมาได้ที่ frongbook@hotmail.com เรายินดีรับฟังและแก้ไขให้ถูกต้องครับ'
  }
];

export const ABOUT_CONTENT: AboutContent = {
  whoWeAre: {
    heading: 'เรื่องบางเรื่องดูง่าย เพราะเรายังไม่ได้คลี่มันออกมาดู',
    lead: 'KHLi Studio (คลี่) ก่อตั้งขึ้นในปี 2026 โดยทีมผู้คนที่เชื่อในพลังของข้อมูลและการเล่าเรื่องด้วยภาพ',
    paragraphs: [
      'เรานำความรู้ด้านข้อมูล งานออกแบบ และการเขียนโค้ดมาทำงานร่วมกัน เพื่อเปลี่ยนเรื่องที่ดูซับซ้อนให้กลายเป็นบทสนทนาที่ชวนคุยต่อด้วย Data + Design + Story',
      'เริ่มจากคำถามเล็กๆ ในชีวิตประจำวัน เราค้นหาหลักฐานจากข้อมูลจริง เรียบเรียงให้เข้าใจง่าย แล้วเล่าผ่านภาพที่กดสำรวจได้ เพื่อให้ทุกคนมองเห็นรายละเอียดที่ซ่อนอยู่ในเรื่องใกล้ตัว'
    ],
    jumpLabel: 'ชวนคุยหรือร่วมงานกับคลี่ ↓'
  },
  howWeWork: {
    visionHeading: 'Our Vision',
    visionStatement:
      'We create meaningful conversations with Data + Design + Story for better understanding.',
    visionThai:
      'เราอยากใช้ข้อมูล งานออกแบบ และเรื่องเล่า มาชวนทุกคนพูดคุยและมองเห็นมุมใหม่ๆ ในเรื่องใกล้ตัวชัดเจนขึ้น',
    constitutionHeading: 'หลักการทำงาน (Editorial Constitution)',
    constitutionIntro:
      'ทุกชิ้นงานของคลี่มีข้อตกลงร่วมกันตั้งแต่การตั้งคำถาม การตรวจสอบที่มาของข้อมูล จนถึงการแยกแยะข้อเท็จจริงและข้อสังเกต',
    constitution: [
      {
        title: 'Question-led',
        description:
          'เราให้ความสำคัญกับการตั้งคำถามมากกว่าคำตอบ เพื่อเปิดใจสำรวจเรื่องราวที่หลากหลาย'
      },
      {
        title: 'Evidence-based',
        description:
          'เราเล่าเรื่องบนฐานของข้อมูลที่มีที่มาชัดเจน และแยกให้เห็นเสมอว่าส่วนไหนคือข้อเท็จจริงหรือมุมมองเพิ่มเติม'
      },
      {
        title: 'Visually told',
        description:
          'เราใช้ภาพและ Interactive อย่างพอดี เพื่อให้เรื่องที่ซับซ้อนเข้าใจง่ายขึ้น ไม่ใช่แค่เพื่อความสวยงาม'
      },
      {
        title: 'Perspective Shift',
        description:
          'เราตั้งใจเปิดพื้นที่ให้คนอ่านได้คิดต่อและมองในมุมของตัวเอง โดยไม่คิดหรือตัดสินแทนใคร'
      }
    ]
  },
  workWithUs: {
    heading: 'ชวนคุยหรือทดลองเล่าเรื่องไปด้วยกัน',
    description:
      'ตอนนี้คลี่ยังเป็นพื้นที่ทดลองเล่าเรื่องขนาดกะทัดรัด หากคุณมีประเด็นใกล้ตัว ชุดข้อมูลที่น่าสนใจ หรืออยากชวนร่วมทำโปรเจกต์และการสื่อสารข้อมูลเล็กๆ ไปด้วยกัน ทักมาคุยกันก่อนได้เลยครับ',
    ctaLabel: 'ส่งอีเมลมาคุยกัน →',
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
