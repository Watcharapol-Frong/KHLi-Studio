import gniRaw from './thailand_gni_atlas.csv?raw';
import gdpRaw from './thailand_gdppc.csv?raw';
import growthRaw from './thailand_growth.csv?raw';
import koreaRaw from './korea_gdppc.csv?raw';

/**
 * Locked scale from the build brief (overrides the outline's 400 px/year).
 * Desktop x of a year = INTRO + (year − 1960) × PX_PER_YEAR.
 * Height of the history line: 1 px = USD_PER_PX constant-2015 dollars.
 */
export const PX_PER_YEAR = 300;
export const MOBILE_PX_PER_YEAR = 240;
export const MOBILE_SCALE = MOBILE_PX_PER_YEAR / PX_PER_YEAR;
export const INTRO = 1200;
export const WORLD_END = 31600;
export const OUTRO_START = 30400;
export const USD_PER_PX = 12;
export const YEAR_MIN = 1960;
export const YEAR_HISTORY_END = 2025;
export const YEAR_FUTURE_END = 2056;

/** Cited high-income threshold (FY27) and 2025 Atlas GNI. Not re-downloaded in this pass. */
export const HIGH_INCOME_FY27 = 14375;
export const GNI_2025_ATLAS = 7690;

export const RATE_VISION = 0.054;
export const RATE_RECENT = 0.022;
export const RATE_BASELINE = 0.029;
export const THRESHOLD_INFLATION = 0.011;

export interface YearValue {
  year: number;
  usd: number;
}

export interface GrowthRow {
  year: number;
  gdppcGrowth: number | null;
  gdpGrowth: number | null;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

function parseCsv(raw: string): Record<string, string>[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));
  const header = splitCsvLine(lines[0] ?? '');
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row: Record<string, string> = {};
    header.forEach((key, index) => {
      row[key] = cells[index] ?? '';
    });
    return row;
  });
}

function parseUsd(raw: string, column: string): YearValue[] {
  return parseCsv(raw).map((row) => ({
    year: Number(row.year),
    usd: Number(row[column])
  }));
}

export const THAILAND_GDP: YearValue[] = parseUsd(gdpRaw, 'gdppc_constant_2015_usd');
export const KOREA_GDP: YearValue[] = parseUsd(koreaRaw, 'gdppc_constant_2015_usd');

export const THAILAND_GNI: { year: number; usd: number | null }[] = parseCsv(gniRaw).map((row) => {
  const cell = row.gni_per_capita_atlas_current_usd;
  return {
    year: Number(row.year),
    usd: cell ? Number(cell) : null
  };
});

export const THAILAND_GROWTH: GrowthRow[] = parseCsv(growthRaw).map((row) => ({
  year: Number(row.year),
  gdppcGrowth: row.gdppc_growth_annual_pct ? Number(row.gdppc_growth_annual_pct) : null,
  gdpGrowth: row.gdp_growth_annual_pct ? Number(row.gdp_growth_annual_pct) : null
}));

const gdpByYear = new Map(THAILAND_GDP.map((row) => [row.year, row.usd]));
const growthByYear = new Map(THAILAND_GROWTH.map((row) => [row.year, row.gdppcGrowth]));

export function gdp(year: number): number {
  const value = gdpByYear.get(year);
  if (value === undefined) {
    throw new Error(`Missing Thailand GDP per capita for ${year}`);
  }
  return value;
}

export function growth(year: number): number | null {
  return growthByYear.get(year) ?? null;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatUsd(value: number, digits = 1): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

export function formatInt(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

/** Desktop timeline position. Year sits at the start of its 300 px span. */
export function desktopX(year: number): number {
  return INTRO + (year - YEAR_MIN) * PX_PER_YEAR;
}

/** Mobile time axis: the desktop x compressed by 240/300. */
export function mobileYFromX(desktopPx: number): number {
  return desktopPx * MOBILE_SCALE;
}

export function mobileY(year: number): number {
  return mobileYFromX(desktopX(year));
}

export function yearFromDesktopX(x: number): number {
  return YEAR_MIN + (x - INTRO) / PX_PER_YEAR;
}

/**
 * Illustrative level only: compound the stated rate from the 2025 WDI point.
 * These are not official year-by-year dollar figures.
 */
export function illustrate(rate: number, year: number): number {
  const base = gdp(YEAR_HISTORY_END);
  const steps = year - YEAR_HISTORY_END;
  if (steps <= 0) return base;
  return base * Math.pow(1 + rate, steps);
}

/**
 * KHLi slider identity from the outline (Table D).
 * n = ln(14,375 ÷ 7,690) ÷ ln(1 + g), counted from 2025.
 * Illustrative. Not a forecast. At 2.2% this is about 2054, beside the Bank's 2056.
 */
export function yearsToThreshold(rate: number): number | null {
  if (rate <= 0) return null;
  return Math.log(HIGH_INCOME_FY27 / GNI_2025_ATLAS) / Math.log(1 + rate);
}

export function thresholdYear(rate: number): number | null {
  const n = yearsToThreshold(rate);
  if (n === null) return null;
  return YEAR_HISTORY_END + n;
}

export const GDP_1960 = gdp(1960);
export const GDP_2025 = gdp(YEAR_HISTORY_END);

/** Shortcut rates for S29, from the outline Table D arithmetic means (S3) plus the two report rates. */
export const SLIDER_SHORTCUTS: { id: string; label: string; rate: number; hint: string }[] = [
  { id: 'boom', label: 'ยุคบูม', rate: 7.57, hint: 'เฉลี่ย 1987–1996' },
  { id: 'post', label: 'หลังวิกฤต', rate: 3.86, hint: 'เฉลี่ย 1999–2008' },
  { id: 'slow', label: 'ทศวรรษ 2010', rate: 3.13, hint: 'เฉลี่ย 2010–2019' },
  { id: 'covid', label: 'หลังโควิด', rate: 2.2, hint: 'ฉากทัศน์ของรายงาน' },
  { id: 'vision', label: 'ฉากทัศน์ 5.4%', rate: 5.4, hint: 'วิสัยทัศน์ของรายงาน' }
];
