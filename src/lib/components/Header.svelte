<script lang="ts">
  import { page } from '$app/state';
  import { NAV_ITEMS, SITE_META } from '$lib/data/site';
  import { svgBitmapText } from '$lib/utils/bitmap';
  import { makeRng } from '$lib/utils/rng';
  import { motionStore } from '$lib/stores/motion.svelte';

  let logoLinkEl: HTMLAnchorElement | undefined = $state();
  let openBtnEl: HTMLButtonElement | undefined = $state();
  let closeBtnEl: HTMLButtonElement | undefined = $state();
  let menuEl: HTMLDivElement | undefined = $state();

  const logoSvg = svgBitmapText(SITE_META.name, 3, 'currentColor', {
    perCell: true,
    className: 'logo-svg',
    ariaHidden: true
  });

  let jitterTimer = 0;

  function isActive(href: string): boolean {
    const pathname = page.url.pathname;
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  }

  function handleLogoEnter() {
    if (!motionStore.on || !logoLinkEl) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
    const rects = Array.from(logoLinkEl.querySelectorAll('rect'));
    const dirs: [number, number][] = [
      [5, 0],
      [-5, 0],
      [0, 4],
      [0, -4],
      [5, 4],
      [-5, -4]
    ];
    const rng = makeRng(Date.now());
    let step = 0;
    window.clearInterval(jitterTimer);
    const apply = () => {
      step++;
      if (step > 3) {
        rects.forEach((r) => {
          r.setAttribute('x', String(Number(r.dataset.gx) * 5));
          r.setAttribute('y', String(Number(r.dataset.gy) * 4));
        });
        window.clearInterval(jitterTimer);
        return;
      }
      rects.forEach((r) => {
        const bx = Number(r.dataset.gx) * 5;
        const by = Number(r.dataset.gy) * 4;
        if (step === 3) {
          r.setAttribute('x', String(bx));
          r.setAttribute('y', String(by));
        } else {
          const d = dirs[Math.floor(rng() * dirs.length)];
          r.setAttribute('x', String(bx + d[0]));
          r.setAttribute('y', String(by + d[1]));
        }
      });
    };
    apply();
    jitterTimer = window.setInterval(apply, 60);
  }

  function openMenu() {
    const reveal = () => {
      motionStore.menuOpen = true;
      document.documentElement.classList.add('menu-open');
      window.requestAnimationFrame(() => closeBtnEl?.focus());
    };
    motionStore.playWipe(reveal);
  }

  function closeMenu(returnFocus = false) {
    motionStore.menuOpen = false;
    document.documentElement.classList.remove('menu-open');
    if (returnFocus) openBtnEl?.focus();
  }

  function handleMenuKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }
    if (e.key === 'Tab' && menuEl) {
      const focusables = Array.from(menuEl.querySelectorAll<HTMLElement>('a, button')).filter(
        (el) => !el.hidden
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
</script>

{#snippet themeToggle(id: string, size: number)}
  <button
    type="button"
    class="btn-text theme-icon-btn"
    {id}
    aria-label={motionStore.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    title={motionStore.theme === 'dark' ? 'Dark mode (click for light)' : 'Light mode (click for dark)'}
    aria-pressed={motionStore.theme === 'dark' ? 'true' : 'false'}
    onclick={() => motionStore.toggleTheme()}
  >
    {#if motionStore.theme === 'dark'}
      <svg width={size} height={size} viewBox="0 0 9 9" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">
        <rect x="4" y="0" width="1" height="1" />
        <rect x="1" y="1" width="1" height="1" />
        <rect x="7" y="1" width="1" height="1" />
        <rect x="3" y="2" width="3" height="1" />
        <rect x="2" y="3" width="5" height="3" />
        <rect x="0" y="4" width="1" height="1" />
        <rect x="8" y="4" width="1" height="1" />
        <rect x="3" y="6" width="3" height="1" />
        <rect x="1" y="7" width="1" height="1" />
        <rect x="7" y="7" width="1" height="1" />
        <rect x="4" y="8" width="1" height="1" />
      </svg>
    {:else}
      <svg width={size} height={size} viewBox="0 0 9 9" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">
        <rect x="3" y="0" width="3" height="1" />
        <rect x="1" y="1" width="5" height="1" />
        <rect x="1" y="2" width="4" height="1" />
        <rect x="0" y="3" width="4" height="3" />
        <rect x="1" y="6" width="4" height="1" />
        <rect x="1" y="7" width="6" height="1" />
        <rect x="3" y="8" width="4" height="1" />
      </svg>
    {/if}
  </button>
{/snippet}

<header
  class="site-header"
  data-surface={motionStore.headerSurface}
  id="site-header"
>
  <div class="grid header-grid">
    <a
      class="logo-link"
      href="/"
      aria-label="{SITE_META.name}, front page"
      id="header-logo-link"
      bind:this={logoLinkEl}
      onmouseenter={handleLogoEnter}
    >
      {@html logoSvg}
    </a>
    <nav class="main-nav" aria-label="Main" id="header-nav">
      {#each NAV_ITEMS as item (item.href)}
        <a
          class="nav-link t-micro u-anim"
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
        >
          ({item.label})
        </a>
      {/each}
    </nav>
    <div class="header-actions-desktop">
      {@render themeToggle('theme-toggle-desktop', 16)}
      <button
        type="button"
        class="btn-text t-micro u-anim"
        id="motion-toggle-desktop"
        aria-pressed={motionStore.on ? 'true' : 'false'}
        onclick={() => motionStore.toggleMotion()}
      >
        {motionStore.on ? '(Motion: on)' : '(Motion: off)'}
      </button>
    </div>
    <div class="menu-btn-wrap">
      <button
        type="button"
        class="menu-btn t-micro"
        id="menu-open-btn"
        aria-expanded={motionStore.menuOpen ? 'true' : 'false'}
        aria-controls="menu"
        bind:this={openBtnEl}
        onclick={openMenu}
      >
        (Menu)
      </button>
    </div>
  </div>
</header>

<div
  class="menu-overlay"
  class:is-open={motionStore.menuOpen}
  id="menu"
  role="dialog"
  aria-modal="true"
  aria-label="Navigation menu"
  data-surface="sodium"
  tabindex="-1"
  bind:this={menuEl}
  onkeydown={handleMenuKeydown}
>
  <div class="menu-overlay-top grid">
    <span class="col-1-3 t-micro">(Menu)</span>
    <div class="menu-btn-wrap">
      <button
        type="button"
        class="menu-btn t-micro"
        id="menu-close-btn"
        bind:this={closeBtnEl}
        onclick={() => closeMenu(true)}
      >
        (Close)
      </button>
    </div>
  </div>
  <div class="grid">
    <nav class="menu-overlay-links col-full" aria-label="Mobile navigation" id="menu-nav">
      {#each NAV_ITEMS as item (item.href)}
        <a
          class="t-h1"
          href={item.href}
          aria-current={isActive(item.href) ? 'page' : undefined}
          onclick={() => closeMenu(false)}
        >
          {item.label}
        </a>
      {/each}
    </nav>
    <div class="menu-overlay-footer col-full">
      {@render themeToggle('theme-toggle-mobile', 20)}
      <button
        type="button"
        class="btn-text t-small u-anim"
        id="motion-toggle-mobile"
        aria-pressed={motionStore.on ? 'true' : 'false'}
        onclick={() => motionStore.toggleMotion()}
      >
        {motionStore.on ? '(Motion: on)' : '(Motion: off)'}
      </button>
    </div>
  </div>
</div>
