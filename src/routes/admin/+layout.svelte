<script lang="ts">
  import '$lib/components/admin/admin.css';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { motionStore } from '$lib/stores/motion.svelte';
  import { SHOW_TAGS } from '$lib/data/features';
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();

  const path = $derived(page.url.pathname);
  const inEditor = $derived(path.startsWith('/admin/articles/'));
  const onArticles = $derived(path === '/admin' || path.startsWith('/admin/articles'));
  const onMedia = $derived(path.startsWith('/admin/media'));
    const onTopics = $derived(path.startsWith('/admin/topics') || path.startsWith('/admin/categories'));
  const onTags = $derived(path.startsWith('/admin/tags'));
  const isDark = $derived(motionStore.theme === 'dark');

  onMount(() => motionStore.init());
</script>

<svelte:head>
  <title>KHLi · หลังบ้าน</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="admin-shell" class:in-editor={inEditor}>
  <aside class="rail" aria-label="เมนูหลังบ้าน">
    <a class="brand" href="/admin">
      <span class="brand-mark" aria-hidden="true">K</span>
      <span class="brand-text">
        <strong>KHLi</strong>
        <span>หลังบ้าน</span>
      </span>
    </a>

    <a class="a-btn is-primary new-btn" href="/admin/articles/new">
      <span aria-hidden="true">＋</span><span class="lbl">เขียนบทความใหม่</span>
    </a>

    <nav class="nav" aria-label="ส่วนต่าง ๆ">
      <a class="nav-item" class:is-active={onArticles} href="/admin" aria-current={onArticles ? 'page' : undefined}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5h7l3 3v10H5z M12 3.5v3h3 M7.5 10h5 M7.5 13h5" /></svg>
        บทความ
      </a>
      <a class="nav-item" class:is-active={onMedia} href="/admin/media" aria-current={onMedia ? 'page' : undefined}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 4.5h13v11h-13z M3.5 12.5l4-4 4 4 2-2 3 3" /><circle cx="13" cy="7.5" r="1.2" /></svg>
        คลังรูป
      </a>
      <a class="nav-item" class:is-active={onTopics} href="/admin/topics" aria-current={onTopics ? 'page' : undefined}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 4.5h5l8 8-4 4-8-8z" /><circle cx="7" cy="8" r="1.1" /></svg>
        หมวด
      </a>
      {#if SHOW_TAGS}
        <a class="nav-item" class:is-active={onTags} href="/admin/tags" aria-current={onTags ? 'page' : undefined}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 3.5l-2 13 M14.5 3.5l-2 13 M3.5 7.5h13 M3 12.5h13" /></svg>
          แท็ก
        </a>
      {/if}
    </nav>

    <div class="rail-foot">
      <button
        type="button"
        class="a-btn is-quiet is-sm theme-btn"
        onclick={() => motionStore.toggleTheme()}
        aria-pressed={isDark}
        title="สลับโหมดสว่าง/มืด"
      >
        {#if isDark}
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 12.5A6 6 0 0 1 7.5 4.5a6 6 0 1 0 8 8z" /></svg>
          <span class="lbl">โหมดมืด</span>
        {:else}
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.2" /><path d="M10 2.5v2 M10 15.5v2 M2.5 10h2 M15.5 10h2 M4.7 4.7l1.4 1.4 M13.9 13.9l1.4 1.4 M4.7 15.3l1.4-1.4 M13.9 6.1l1.4-1.4" /></svg>
          <span class="lbl">โหมดสว่าง</span>
        {/if}
      </button>
      <a class="a-btn is-quiet is-sm" href="/" target="_blank" rel="noopener">ดูหน้าเว็บ ↗</a>
      <span class="who" title={data.adminEmail}>{data.adminEmail}</span>
    </div>
  </aside>

  <div class="main">
    {@render children()}
  </div>
</div>

<style>
  :global(body:has(.admin-shell)) {
    padding-top: 0;
    background: var(--paper);
  }

  :global(html[data-theme='dark'] body:has(.admin-shell)) {
    background: var(--d-bg);
  }

  .admin-shell {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: var(--a-sidebar) minmax(0, 1fr);
    font-size: 0.9375rem;
  }

  .rail {
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 20px 16px;
    border-right: 1px solid var(--a-line);
    background: var(--a-sunken);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 2px 4px;
    color: inherit;
    text-decoration: none;
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    background: var(--aqua);
    color: var(--ink);
    font-weight: 700;
    font-size: 1rem;
  }

  .brand-text {
    display: grid;
    line-height: 1.2;
  }

  .brand-text strong {
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .brand-text span {
    font-size: 0.75rem;
    color: var(--a-muted);
  }

  .new-btn {
    width: 100%;
    min-height: 40px;
  }

  .nav {
    display: grid;
    gap: 2px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    color: var(--a-muted);
    text-decoration: none;
    font-weight: 500;
    border-left: 2px solid transparent;
  }

  .nav-item:hover {
    color: var(--a-fg);
    background: var(--a-hover);
  }

  .nav-item.is-active {
    color: var(--a-fg);
    background: var(--a-surface);
    border-left-color: var(--a-accent);
  }

  svg {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .rail-foot {
    margin-top: auto;
    display: grid;
    gap: 4px;
    justify-items: start;
  }

  .who {
    padding: 8px 10px 0;
    font-size: 0.75rem;
    color: var(--a-faint);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .main {
    min-width: 0;
  }

  /* Tablet / mobile: rail becomes a compact top bar */
  @media (max-width: 900px) {
    .admin-shell {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }

    .rail {
      position: sticky;
      z-index: 30;
      height: auto;
      flex-direction: row;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-right: 0;
      border-bottom: 1px solid var(--a-line);
    }

    .brand-text span,
    .who {
      display: none;
    }

    .new-btn {
      order: 3;
      width: auto;
      min-height: 34px;
      margin-left: auto;
      padding: 0 12px;
    }

    .nav {
      display: flex;
      gap: 0;
    }

    .nav-item {
      padding: 7px 10px;
      border-left: 0;
      border-bottom: 2px solid transparent;
    }

    .nav-item.is-active {
      background: transparent;
      border-bottom-color: var(--a-accent);
    }

    .rail-foot {
      order: 4;
      margin-top: 0;
      display: flex;
    }

    .rail-foot > a {
      display: none;
    }

    .theme-btn {
      width: 34px;
      padding: 0;
    }

    .theme-btn .lbl {
      display: none;
    }

    /* Editor has its own sticky bar; keep the app bar scrolling away */
    .admin-shell.in-editor .rail {
      position: relative;
    }
  }

  @media (max-width: 560px) {
    .brand-text {
      display: none;
    }

    .nav-item svg {
      display: none;
    }

    .new-btn {
      width: 34px;
      padding: 0;
    }

    .new-btn .lbl {
      display: none;
    }
  }
</style>
