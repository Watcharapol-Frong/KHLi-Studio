const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

/** "2026-11-04" → "4 พ.ย. 2026". Keeps the Christian-era year the site already uses. */
export function thaiDate(iso: string | undefined | null): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return iso || '';
  const month = THAI_MONTHS[Number(m[2]) - 1];
  if (!month) return iso || '';
  return `${Number(m[3])} ${month} ${m[1]}`;
}

/** "6 min read" / "6 นาที" / "6" → "อ่าน 6 นาที". Falls back to the raw text. */
export function thaiReadTime(readTime: string | undefined | null): string {
  const text = (readTime ?? '').trim();
  const n = /(\d+)/.exec(text)?.[1];
  if (n) return `อ่าน ${Number(n)} นาที`;
  return text;
}
