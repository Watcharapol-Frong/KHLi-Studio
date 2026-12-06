/**
 * Seed D1 from the in-repo ARTICLES constant (compiled as JSON via a temp dump).
 * Usage:
 *   node scripts/seed-articles.mjs --local
 *   node scripts/seed-articles.mjs --remote
 *
 * Relies on `wrangler d1 execute` and a generated SQL file.
 */

import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// Inline seed matching src/lib/data/articles.ts (keep in sync when seeding).
const ARTICLES = [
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

function esc(value) {
  return String(value).replaceAll("'", "''");
}

function sqlString(value) {
  return `'${esc(typeof value === 'string' ? value : JSON.stringify(value))}'`;
}

const now = new Date().toISOString();
const statements = [];

for (const a of ARTICLES) {
  statements.push(`DELETE FROM article_sections WHERE article_id = ${sqlString(a.id)};`);
  statements.push(`DELETE FROM articles WHERE id = ${sqlString(a.id)} OR slug = ${sqlString(a.slug)};`);
  statements.push(`INSERT INTO articles (
    id, slug, title, subtitle, topic, category, published_at, read_time,
    author_ids, featured, cover_image, cover_alt, summary, takeaways,
    infographics, sources, status, created_at, updated_at
  ) VALUES (
    ${sqlString(a.id)},
    ${sqlString(a.slug)},
    ${sqlString(a.title)},
    ${sqlString(a.subtitle)},
    ${sqlString(a.topic)},
    ${sqlString(a.category)},
    ${sqlString(a.publishedAt)},
    ${sqlString(a.readTime)},
    ${sqlString(a.authorIds)},
    ${a.featured ? 1 : 0},
    ${sqlString(a.coverImage)},
    ${sqlString(a.coverAlt)},
    ${sqlString(a.summary)},
    ${sqlString(a.takeaways)},
    ${sqlString(a.infographics)},
    ${sqlString(a.sources)},
    'published',
    ${sqlString(now)},
    ${sqlString(now)}
  );`);

  a.sections.forEach((section, i) => {
    statements.push(`INSERT INTO article_sections (
      article_id, sort_order, heading, paragraphs, callout, figure
    ) VALUES (
      ${sqlString(a.id)},
      ${i},
      ${sqlString(section.heading)},
      ${sqlString(section.paragraphs)},
      ${section.callout ? sqlString(section.callout) : 'NULL'},
      ${section.figure ? sqlString(section.figure) : 'NULL'}
    );`);
  });
}

const sqlPath = join(root, '.seed-articles.sql');
writeFileSync(sqlPath, statements.join('\n'), 'utf8');

const remote = process.argv.includes('--remote');
const args = [
  'wrangler',
  'd1',
  'execute',
  'khli-articles',
  remote ? '--remote' : '--local',
  '--file',
  sqlPath
];

try {
  execFileSync('npx', args, { cwd: root, stdio: 'inherit' });
} finally {
  try {
    unlinkSync(sqlPath);
  } catch {
    // ignore
  }
}

console.log(`Seeded ${ARTICLES.length} article(s) (${remote ? 'remote' : 'local'}).`);
