<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { afterNavigate, beforeNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import WipeCanvas from '$lib/components/WipeCanvas.svelte';
  import TrailCanvas from '$lib/components/TrailCanvas.svelte';
  import { motionStore } from '$lib/stores/motion.svelte';
  import { trackPageView } from '$lib/analytics';

  let { children } = $props();
  let mainEl: HTMLElement | undefined = $state();
  const isAdmin = $derived(page.url.pathname.startsWith('/admin'));

  let cleanupObservers: (() => void) | null = null;

  function setupPageObservers() {
    if (cleanupObservers) {
      cleanupObservers();
      cleanupObservers = null;
    }
    if (typeof document === 'undefined') return;

    const header = document.getElementById('site-header');
    const surfaceEls = Array.from(document.querySelectorAll<HTMLElement>('[data-surface]')).filter(
      (el) => el.id !== 'site-header' && el.id !== 'menu' && el.id !== 'top-btn' && el.tagName !== 'BODY'
    );

    const setHeaderSurface = (surf: string | null) => {
      if (surf === 'sodium' || surf === 'ink' || surf === 'paper') {
        motionStore.headerSurface = surf;
      }
    };
    const setBottomSurface = (surf: string | null) => {
      if (surf === 'sodium' || surf === 'ink' || surf === 'paper') {
        motionStore.bottomSurface = surf;
      }
    };

    const syncSurfacesAtScroll = () => {
      const hh = header ? header.getBoundingClientRect().height || 64 : 64;
      const topY = hh + 4;
      const botY = window.innerHeight - 20;
      for (const el of surfaceEls) {
        const r = el.getBoundingClientRect();
        if (r.top <= topY && r.bottom >= topY) setHeaderSurface(el.getAttribute('data-surface'));
        if (r.top <= botY && r.bottom >= botY) setBottomSurface(el.getAttribute('data-surface'));
      }
      motionStore.showTopBtn = window.scrollY >= window.innerHeight;
    };

    const surfaceHeaderIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHeaderSurface(entry.target.getAttribute('data-surface'));
          }
        }
      },
      { rootMargin: '-65px 0px -88% 0px' }
    );

    const surfaceBottomIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setBottomSurface(entry.target.getAttribute('data-surface'));
          }
        }
      },
      { rootMargin: '-95% 0px -1px 0px' }
    );

    surfaceEls.forEach((el) => {
      surfaceHeaderIO.observe(el);
      surfaceBottomIO.observe(el);
    });

    window.addEventListener('scroll', syncSurfacesAtScroll, { passive: true });
    syncSurfacesAtScroll();

    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.reveal-text, .reveal-block'));
    let revealIO: IntersectionObserver | null = null;
    if (!motionStore.on) {
      revealEls.forEach((el) => {
        el.classList.remove('is-pending');
        el.classList.add('is-shown');
      });
    } else {
      revealEls.forEach((el) => el.classList.add('is-pending'));
      revealIO = new IntersectionObserver(
        (entries) => {
          let batch = 0;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const el = entry.target;
              const delay = Math.min(batch, 7) * 40;
              batch++;
              window.setTimeout(() => {
                el.classList.remove('is-pending');
                el.classList.add('is-shown');
              }, delay);
              revealIO?.unobserve(el);
            }
          }
        },
        { threshold: 0.15 }
      );
      revealEls.forEach((el) => revealIO?.observe(el));
    }

    cleanupObservers = () => {
      surfaceHeaderIO.disconnect();
      surfaceBottomIO.disconnect();
      revealIO?.disconnect();
      window.removeEventListener('scroll', syncSurfacesAtScroll);
    };
  }

  onMount(() => {
    motionStore.init();
    setupPageObservers();

    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') motionStore.hideTip();
    };
    document.addEventListener('keydown', onKeydown);

    return () => {
      document.removeEventListener('keydown', onKeydown);
      cleanupObservers?.();
    };
  });

  beforeNavigate((nav) => {
    if (nav.from?.url.pathname !== nav.to?.url.pathname) {
      motionStore.hideTip();
      if (!nav.to?.url.pathname.startsWith('/admin')) {
        motionStore.playWipe();
      }
    }
  });

  afterNavigate((nav) => {
    const url = nav.to?.url;
    if (url) queueMicrotask(() => trackPageView(url));
    window.requestAnimationFrame(() => {
      setupPageObservers();
    });
  });

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: motionStore.on ? 'smooth' : 'auto' });
  }
</script>

<a class="skip-link" href="#main">Skip to content</a>

{#if !isAdmin}
  <Header />
{/if}

<main id="main" tabindex="-1" bind:this={mainEl} class:admin-main-root={isAdmin}>
  {@render children()}
</main>

{#if !isAdmin}
  <Footer />

  <button
    type="button"
    class="top-btn t-micro u-anim"
    class:is-visible={motionStore.showTopBtn}
    id="top-btn"
    data-surface={motionStore.bottomSurface}
    onclick={scrollToTop}
  >
    (Top)
  </button>

  <div
    id="tip"
    role="tooltip"
    class="t-micro"
    class:is-visible={motionStore.tipVisible}
    style="left:{motionStore.tipLeft}px;top:{motionStore.tipTop}px;"
  >
    {motionStore.tipText}
  </div>

  <TrailCanvas />
  <WipeCanvas />
{/if}

<style>
  :global(main.admin-main-root) {
    min-height: 100vh;
  }
</style>
