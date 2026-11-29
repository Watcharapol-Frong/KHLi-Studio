export type FootnotePart =
  | { type: 'text'; value: string }
  | { type: 'fn'; n: number; isFirst: boolean };

/** Split plain text on `[1]`-style markers; `seen` tracks first cite per number. */
export function splitFootnotes(text: string, seen: Set<number>): FootnotePart[] {
  const parts: FootnotePart[] = [];
  const re = /\[(\d+)\]/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      parts.push({ type: 'text', value: text.slice(last, match.index) });
    }
    const n = Number(match[1]);
    const isFirst = !seen.has(n);
    if (isFirst) seen.add(n);
    parts.push({ type: 'fn', n, isFirst });
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    parts.push({ type: 'text', value: text.slice(last) });
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }];
}

export function footnoteId(n: number) {
  return `fn-${n}`;
}

export function footnoteRefId(n: number) {
  return `fnref-${n}`;
}
