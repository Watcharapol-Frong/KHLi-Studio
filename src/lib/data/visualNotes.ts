import type { TopicId } from './site';

export interface VisualNote {
  id: string;
  code: string;
  topic: TopicId;
  title: string;
  image: string;
  alt: string;
  sourceNote: string;
  href: string;
  linkLabel: string;
}

export const VISUAL_NOTES: VisualNote[] = [
  {
    id: 'vn-01',
    code: 'VN-01',
    topic: 'craft',
    title: 'เงินเฟ้อลดลง ไม่ได้แปลว่าราคาถูกลง',
    image: '/infographics/vn-01.svg',
    alt: 'Infographic VN-01: เงินเฟ้อลดลง ไม่ได้แปลว่าราคาถูกลง',
    sourceNote: 'ฐานข้อมูล CPI · Pilot 01',
    href: '/stories/why-prices-still-rise',
    linkLabel: '(คลี่ต่อ →)'
  },
  {
    id: 'vn-02',
    code: 'VN-02',
    topic: 'systems',
    title: 'ค่าเฉลี่ยตัวเดียวอาจหลอกตาได้',
    image: '/infographics/vn-02.svg',
    alt: 'Infographic VN-02: ค่าเฉลี่ยตัวเดียวอาจหลอกตาได้',
    sourceNote: 'ชุดข้อมูลตัวอย่าง · Pilot 02',
    href: '/stories/same-data-different-stories',
    linkLabel: '(คลี่ต่อ →)'
  },
  {
    id: 'vn-03',
    code: 'VN-03',
    topic: 'render',
    title: 'ไฟล์ PDF สแกน vs ข้อมูลเปิดมาตรฐาน',
    image: '/infographics/vn-03.svg',
    alt: 'Infographic VN-03: ไฟล์ PDF สแกน vs ข้อมูลเปิดมาตรฐาน',
    sourceNote: 'Open Data · Essay',
    href: '/articles/why-open-data-fails-in-pdfs',
    linkLabel: '(อ่านต่อ →)'
  }
];
