<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { ARTICLE_CATEGORIES, type ArticleCategory } from '$lib/data/articles';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  type StatusFilter = 'all' | 'published' | 'draft';
  type SortKey = 'newest' | 'oldest' | 'title';

  let query = $state('');
  let statusFilter = $state<StatusFilter>('all');
  let categoryFilter = $state<'all' | ArticleCategory>('all');
  let sortKey = $state<SortKey>('newest');
  let searchEl: HTMLInputElement | undefined = $state();

  const counts = $derived({
    all: data.articles.length,
    published: data.articles.filter((a) => a.status === 'published').length,
    draft: data.articles.filter((a) => a.status === 'draft').length
  });

  const statusTabs: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'draft', label: 'ฉบับร่าง' },
    { id: 'published', label: 'เผยแพร่แล้ว' }
  ];

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const list = data.articles.filter((article) => {
      if (statusFilter !== 'all' && article.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && article.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.slug.toLowerCase().includes(q) ||
        article.subtitle?.toLowerCase().includes(q)
      );
    });
    const byDate = (a: string, b: string) => (a || '').localeCompare(b || '');
    if (sortKey === 'title') return [...list].sort((a, b) => a.title.localeCompare(b.title, 'th'));
    if (sortKey === 'oldest') return [...list].sort((a, b) => byDate(a.publishedAt, b.publishedAt));
    return [...list].sort((a, b) => byDate(b.publishedAt, a.publishedAt));
  });

  const hasFilters = $derived(query.trim() !== '' || statusFilter !== 'all' || categoryFilter !== 'all');

  function clearFilters() {
    query = '';
    statusFilter = 'all';
    categoryFilter = 'all';
  }

  const thaiDate = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
  function formatDate(iso: string) {
    if (!iso) return 'ยังไม่ระบุวัน';
    const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
    return Number.isNaN(d.getTime()) ? iso : thaiDate.format(d);
  }

  function isTyping(target: EventTarget | null) {
    const el = target as HTMLElement | null;
    return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  }

  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/' && !isTyping(e.target)) {
        e.preventDefault();
        searchEl?.focus();
      } else if (e.key.toLowerCase() === 'n' && !isTyping(e.target)) {
        e.preventDefault();
        void goto('/admin/articles/new');
      } else if (e.key === 'Escape' && e.target === searchEl) {
        query = '';
        searchEl?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<section class="page">
  <header class="head">
    <div>
      <h1>บทความ</h1>
      <p class="a-mute sub">
        เผยแพร่แล้ว {counts.published} · ฉบับร่าง {counts.draft}
      </p>
    </div>
    <p class="shortcuts a-mute" aria-hidden="true">
      <span><kbd class="a-kbd">/</kbd> ค้นหา</span>
      <span><kbd class="a-kbd">N</kbd> เขียนใหม่</span>
    </p>
  </header>

  <div class="toolbar">
    <div class="seg" role="tablist" aria-label="กรองตามสถานะ">
      {#each statusTabs as tab}
        <button
          type="button"
          role="tab"
          class="seg-item"
          aria-selected={statusFilter === tab.id}
          onclick={() => (statusFilter = tab.id)}
        >
          {tab.label}
          <span class="seg-count">{counts[tab.id]}</span>
        </button>
      {/each}
    </div>

    <div class="tools">
      <label class="search">
        <span class="sr-only">ค้นหาบทความ</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2l3.3 3.3" /></svg>
        <input
          class="a-input"
          type="search"
          placeholder="ค้นหาชื่อเรื่อง คำโปรย หรือ slug"
          bind:value={query}
          bind:this={searchEl}
        />
      </label>
      <label>
        <span class="sr-only">หมวด</span>
        <select class="a-input" bind:value={categoryFilter}>
          <option value="all">ทุกหมวด</option>
          {#each ARTICLE_CATEGORIES as cat}
            <option value={cat}>{cat}</option>
          {/each}
        </select>
      </label>
      <label>
        <span class="sr-only">เรียงตาม</span>
        <select class="a-input" bind:value={sortKey}>
          <option value="newest">ใหม่สุดก่อน</option>
          <option value="oldest">เก่าสุดก่อน</option>
          <option value="title">ตามชื่อ ก–ฮ</option>
        </select>
      </label>
    </div>
  </div>

  {#if data.articles.length === 0}
    <div class="empty a-card">
      <p class="empty-title">ยังไม่มีบทความ</p>
      <p class="a-mute">เริ่มเขียนเรื่องแรกได้เลย</p>
      <a class="a-btn is-primary" href="/admin/articles/new">เขียนบทความใหม่</a>
    </div>
  {:else if filtered.length === 0}
    <div class="empty a-card">
      <p class="empty-title">ไม่พบบทความที่ตรงกัน</p>
      <p class="a-mute">ลองเปลี่ยนคำค้นหรือตัวกรอง</p>
      <button type="button" class="a-btn" onclick={clearFilters}>ล้างตัวกรอง</button>
    </div>
  {:else}
    <ul class="list a-card">
      {#each filtered as article (article.id)}
        <li>
          <a class="row" href="/admin/articles/{article.id}">
            <div class="thumb" aria-hidden="true">
              {#if article.coverImage}
                <img src={article.coverImage} alt="" loading="lazy" />
              {:else}
                <span>ไม่มีปก</span>
              {/if}
            </div>
            <div class="body">
              <span class="title">{article.title || 'ไม่มีชื่อเรื่อง'}</span>
              {#if article.subtitle}
                <span class="deck">{article.subtitle}</span>
              {/if}
              <span class="meta">
                <span>{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(article.publishedAt)}</span>
                {#if article.featured}
                  <span aria-hidden="true">·</span>
                  <span class="featured">★ แนะนำ</span>
                {/if}
              </span>
            </div>
            <span class="a-status" data-status={article.status}>
              {article.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
            </span>
          </a>
        </li>
      {/each}
    </ul>
    {#if hasFilters}
      <p class="a-mute foot">
        แสดง {filtered.length} จาก {counts.all} บทความ ·
        <button type="button" class="link" onclick={clearFilters}>ล้างตัวกรอง</button>
      </p>
    {/if}
  {/if}
</section>

<style>
  .page {
    display: grid;
    gap: 20px;
    max-width: 1040px;
    margin: 0 auto;
    padding: 36px clamp(16px, 4vw, 48px) 80px;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
  }

  h1 {
    font-size: clamp(1.5rem, 1.2rem + 1vw, 1.875rem);
    font-weight: 600;
    line-height: 1.4;
  }

  .sub {
    margin-top: 2px;
    font-size: 0.875rem;
  }

  .shortcuts {
    display: flex;
    gap: 14px;
    font-size: 0.8125rem;
  }

  .shortcuts span {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .seg {
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    background: var(--a-sunken);
    border: 1px solid var(--a-line);
  }

  .seg-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--a-muted);
  }

  .seg-item:hover {
    color: var(--a-fg);
  }

  .seg-item[aria-selected='true'] {
    background: var(--a-surface);
    color: var(--a-fg);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  }

  .seg-count {
    min-width: 20px;
    padding: 1px 6px;
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    background: var(--a-line);
    text-align: center;
  }

  .seg-item[aria-selected='true'] .seg-count {
    background: var(--a-accent-soft);
    color: var(--a-accent-text);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .tools select {
    width: auto;
  }

  .search {
    position: relative;
    display: block;
  }

  .search svg {
    position: absolute;
    left: 11px;
    top: 50%;
    width: 16px;
    height: 16px;
    transform: translateY(-50%);
    fill: none;
    stroke: var(--a-faint);
    stroke-width: 1.6;
    stroke-linecap: round;
    pointer-events: none;
  }

  .search input {
    width: min(300px, 70vw);
    padding-left: 34px;
  }

  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }

  .list li + li {
    border-top: 1px solid var(--a-line);
  }

  .row {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr) auto;
    gap: 16px;
    align-items: center;
    padding: 14px 18px 14px 14px;
    color: inherit;
    text-decoration: none;
    transition: background-color 0.12s ease;
  }

  .row:hover {
    background: var(--a-hover);
  }

  .row:hover .title {
    color: var(--a-accent-text);
  }

  .row:focus-visible {
    outline-offset: -2px;
  }

  .thumb {
    width: 96px;
    aspect-ratio: 16 / 10;
    background: var(--a-sunken);
    border: 1px solid var(--a-line);
    display: grid;
    place-items: center;
    overflow: hidden;
    font-size: 0.6875rem;
    color: var(--a-faint);
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .body {
    display: grid;
    gap: 3px;
    min-width: 0;
  }

  .title {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.5;
    transition: color 0.12s ease;
  }

  .deck {
    font-size: 0.875rem;
    color: var(--a-muted);
    line-height: 1.5;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 0.8125rem;
    color: var(--a-faint);
  }

  .featured {
    color: var(--a-accent-text);
  }

  .empty {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 56px 24px;
    text-align: center;
  }

  .empty-title {
    font-size: 1.0625rem;
    font-weight: 600;
  }

  .empty .a-btn {
    margin-top: 12px;
  }

  .foot {
    font-size: 0.8125rem;
  }

  .link {
    color: var(--a-accent-text);
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: inherit;
  }

  @media (max-width: 720px) {
    .page {
      padding-top: 24px;
    }

    .shortcuts {
      display: none;
    }

    .toolbar,
    .tools {
      width: 100%;
    }

    .seg {
      width: 100%;
    }

    .seg-item {
      flex: 1;
      justify-content: center;
      gap: 6px;
      padding: 7px 4px;
      font-size: 0.8125rem;
      white-space: nowrap;
    }

    .search {
      flex: 1 1 100%;
    }

    .search input {
      width: 100%;
    }

    .tools label:not(.search) {
      flex: 1;
    }

    .tools select {
      width: 100%;
    }

    .row {
      grid-template-columns: 64px minmax(0, 1fr);
      gap: 12px;
      padding: 12px;
    }

    .thumb {
      width: 64px;
      grid-row: span 2;
      align-self: start;
    }

    .a-status {
      justify-self: start;
      grid-column: 2;
    }
  }
</style>
