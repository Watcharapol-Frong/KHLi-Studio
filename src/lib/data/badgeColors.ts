/** Badge colors for categories and topics, from the Aqua Splash palette (see app.css). */
export const BADGE_COLORS = {
  aqua: { label: 'Aqua Splash', bg: 'var(--aqua)', fg: 'var(--ink)' },
  mauve: { label: 'Mauveglow', bg: 'var(--mauve)', fg: 'var(--ink)' },
  holiday: { label: 'Holiday', bg: 'var(--holiday)', fg: 'var(--ink)' },
  fjord: { label: 'Frozen Fjord', bg: 'var(--fjord)', fg: 'var(--ink)' },
  cyclamen: { label: 'Cyclamen', bg: 'var(--cyclamen)', fg: 'var(--ink)' },
  endive: { label: 'Endive', bg: 'var(--endive)', fg: 'var(--ink)' },
  soft: { label: 'Aqua อ่อน', bg: 'var(--aqua-soft)', fg: 'var(--ink)' },
  slate: { label: 'Slate', bg: 'var(--slate-text)', fg: 'var(--paper)' }
} as const;

export type BadgeColor = keyof typeof BADGE_COLORS;

export const BADGE_COLOR_KEYS = Object.keys(BADGE_COLORS) as BadgeColor[];

export const DEFAULT_BADGE_COLOR: BadgeColor = 'aqua';

export function isBadgeColor(value: unknown): value is BadgeColor {
  return typeof value === 'string' && value in BADGE_COLORS;
}

export function badgeColor(key: string | undefined | null) {
  return BADGE_COLORS[isBadgeColor(key) ? key : DEFAULT_BADGE_COLOR];
}

/** Inline style for a chip: `style={chipStyle(color)}`. */
export function chipStyle(key: string | undefined | null): string {
  const c = badgeColor(key);
  return `--chip-bg:${c.bg};--chip-fg:${c.fg};`;
}

/** Inline style for an index row whose hover color follows its category. */
export function rowStyle(key: string | undefined | null): string {
  const c = badgeColor(key);
  return `--row-bg:${c.bg};--row-fg:${c.fg};`;
}
