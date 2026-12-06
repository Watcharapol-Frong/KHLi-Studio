import { browser } from '$app/environment';

type FrameFn = (now: number) => void;

const STORAGE_KEY = 'khli.motion';
const THEME_STORAGE_KEY = 'khli.theme';

export type ThemeMode = 'light' | 'dark';

function readInitialMotion(): boolean {
  if (!browser) return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) return Boolean(JSON.parse(raw));
  } catch {
    // Ignore storage errors
  }
  const prefersReduce =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !prefersReduce;
}

function readInitialTheme(): ThemeMode {
  if (!browser) return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

class MotionController {
  on = $state(true);
  theme = $state<ThemeMode>('light');
  menuOpen = $state(false);
  headerSurface = $state<'sodium' | 'ink' | 'paper'>('sodium');
  bottomSurface = $state<'sodium' | 'ink' | 'paper'>('sodium');
  showTopBtn = $state(false);

  tipVisible = $state(false);
  tipText = $state('');
  tipLeft = $state(0);
  tipTop = $state(0);

  private subs = new Set<FrameFn>();
  private rafId = 0;
  private wipeCallback: ((onFull?: () => void) => void) | null = null;
  private tipTimer = 0;
  private initialized = false;

  init(): void {
    if (!browser || this.initialized) return;
    this.initialized = true;
    this.setMotion(readInitialMotion());
    this.setTheme(readInitialTheme());

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (this.rafId) {
          window.cancelAnimationFrame(this.rafId);
          this.rafId = 0;
        }
      } else {
        this.ensureLoop();
      }
    });
  }

  setTheme(next: ThemeMode): void {
    this.theme = next;
    if (!browser) return;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, this.theme);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.dataset.theme = this.theme;
    window.dispatchEvent(new CustomEvent('khli:themechange', { detail: { theme: this.theme } }));
  }

  toggleTheme(): void {
    this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
  }

  setMotion(next: boolean): void {
    this.on = Boolean(next);
    if (!browser) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.on));
    } catch {
      // Ignore storage errors
    }
    document.documentElement.classList.toggle('motion-on', this.on);
    window.dispatchEvent(new CustomEvent('khli:motionchange', { detail: { on: this.on } }));
  }

  toggleMotion(): void {
    this.setMotion(!this.on);
  }

  addFrame(fn: FrameFn): void {
    if (!browser) return;
    this.subs.add(fn);
    this.ensureLoop();
  }

  removeFrame(fn: FrameFn): void {
    this.subs.delete(fn);
    if (this.subs.size === 0 && this.rafId && browser) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private ensureLoop(): void {
    if (!browser) return;
    if (!this.rafId && this.subs.size > 0 && document.visibilityState !== 'hidden') {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number): void => {
    this.rafId = 0;
    if (!browser || document.visibilityState === 'hidden' || this.subs.size === 0) return;
    for (const fn of Array.from(this.subs)) {
      try {
        fn(now);
      } catch {
        this.subs.delete(fn);
      }
    }
    if (this.subs.size > 0 && !document.hidden) {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  };

  registerWipe(handler: (onFull?: () => void) => void): void {
    this.wipeCallback = handler;
  }

  playWipe(onFull?: () => void): void {
    if (this.wipeCallback) {
      this.wipeCallback(onFull);
    } else if (onFull) {
      onFull();
    }
  }

  showTip(rect: DOMRect, text: string, immediate = false): void {
    if (!browser || !text) return;
    window.clearTimeout(this.tipTimer);
    const run = () => {
      this.tipText = text;
      this.tipVisible = true;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const estW = Math.min(280, Math.max(120, text.length * 7 + 20));
      const estH = 34;
      let left = rect.right + 8;
      let top = rect.top - estH - 8;
      if (left + estW > vw - 8) left = Math.max(8, rect.left - estW - 8);
      if (top < 8) top = Math.min(vh - estH - 8, rect.bottom + 8);
      this.tipLeft = Math.round(left);
      this.tipTop = Math.round(top);
    };
    if (immediate) run();
    else this.tipTimer = window.setTimeout(run, 120);
  }

  hideTip(): void {
    if (!browser) return;
    window.clearTimeout(this.tipTimer);
    this.tipVisible = false;
  }
}

export const motionStore = new MotionController();
