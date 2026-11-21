import { GLYPHS, GLYPHS_BOLD } from '$lib/data/glyphs';
import { esc } from '$lib/utils/rng';

export interface GlyphCell {
  x: number;
  y: number;
}

export interface GlyphLayout {
  cols: number;
  rows: number;
  cells: GlyphCell[];
}

export interface SvgBitmapOpts {
  perCell?: boolean;
  fluid?: boolean;
  className?: string;
  ariaHidden?: boolean;
  bold?: boolean;
}

export function layoutGlyphLines(
  lines: string[],
  gapRows = 2,
  useBold = false
): GlyphLayout {
  const gap = gapRows || 2;
  const set = useBold ? GLYPHS_BOLD : GLYPHS;
  let maxCols = 0;
  const cells: GlyphCell[] = [];
  let rowOffset = 0;

  for (let l = 0; l < lines.length; l++) {
    const str = lines[l];
    let colOffset = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const g = set[ch] || set[' '];
      const w = g[0].length;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < w; c++) {
          if (g[r][c] === '#') {
            cells.push({ x: colOffset + c, y: rowOffset + r });
          }
        }
      }
      colOffset += w + (i < str.length - 1 ? 1 : 0);
    }
    if (colOffset > maxCols) maxCols = colOffset;
    rowOffset += 9 + (l < lines.length - 1 ? gap : 0);
  }
  return { cols: maxCols, rows: rowOffset, cells };
}

export function svgBitmapText(
  str: string | string[],
  cellH: number,
  fill = 'currentColor',
  opts: SvgBitmapOpts = {}
): string {
  const layout = layoutGlyphLines(Array.isArray(str) ? str : [str], 2, Boolean(opts.bold));
  const vbW = layout.cols * 5;
  const vbH = layout.rows * 4;
  const color = fill || 'currentColor';
  let rects = '';

  if (opts.perCell) {
    for (let i = 0; i < layout.cells.length; i++) {
      const cell = layout.cells[i];
      rects += `<rect x="${cell.x * 5}" y="${cell.y * 4}" width="5" height="4" data-gx="${cell.x}" data-gy="${cell.y}"/>`;
    }
  } else {
    const rowMap = new Map<number, number[]>();
    for (let i = 0; i < layout.cells.length; i++) {
      const cell = layout.cells[i];
      const list = rowMap.get(cell.y);
      if (list) list.push(cell.x);
      else rowMap.set(cell.y, [cell.x]);
    }
    rowMap.forEach((xs, y) => {
      xs.sort((a, b) => a - b);
      let start = xs[0];
      let prev = xs[0];
      for (let k = 1; k <= xs.length; k++) {
        if (k < xs.length && xs[k] === prev + 1) {
          prev = xs[k];
        } else {
          const span = prev - start + 1;
          rects += `<rect x="${start * 5}" y="${y * 4}" width="${span * 5}" height="4.04"/>`;
          if (k < xs.length) {
            start = xs[k];
            prev = xs[k];
          }
        }
      }
    });
  }

  const wAttr = opts.fluid
    ? 'width="100%"'
    : `width="${layout.cols * cellH * 1.25}" height="${layout.rows * cellH}"`;
  const cls = opts.className ? ` class="${esc(opts.className)}"` : '';
  const aria = opts.ariaHidden ? ' aria-hidden="true"' : '';
  return `<svg${cls} viewBox="0 0 ${vbW} ${vbH}" ${wAttr} shape-rendering="crispEdges" fill="${color}"${aria}>${rects}</svg>`;
}

export type PixelIconName = 'plus' | 'minus' | 'check' | 'arrow-right' | 'tri-up' | 'tri-down';

export function svgPixelIcon(name: PixelIconName, size = 15): string {
  const grids: Record<PixelIconName, readonly string[]> = {
    plus: ['..#..', '..#..', '#####', '..#..', '..#..'],
    minus: ['.....', '.....', '#####', '.....', '.....'],
    check: ['....#', '...#.', '#.#..', '.#...', '.....'],
    'arrow-right': ['..#..', '...#.', '#####', '...#.', '..#..'],
    'tri-up': ['..#..', '.###.', '#####', '.....', '.....'],
    'tri-down': ['.....', '.....', '#####', '.###.', '..#..']
  };
  const g = grids[name] || grids.plus;
  let rects = '';
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if (g[y][x] === '#') {
        rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 5 5" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}
