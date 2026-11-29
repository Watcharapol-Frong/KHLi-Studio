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
