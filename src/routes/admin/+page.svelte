<script lang="ts">
  import { ARTICLE_CATEGORIES, type ArticleCategory } from '$lib/data/articles';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  type StatusFilter = 'all' | 'published' | 'draft';

  let query = $state('');
  let statusFilter = $state<StatusFilter>('all');
  let categoryFilter = $state<'all' | ArticleCategory>('all');

  const publishedCount = $derived(data.articles.filter((a) => a.status === 'published').length);
  const draftCount = $derived(data.articles.filter((a) => a.status === 'draft').length);

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return data.articles.filter((article) => {
      if (statusFilter !== 'all' && article.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && article.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.slug.toLowerCase().includes(q) ||
        article.subtitle?.toLowerCase().includes(q)
      );
    });
  });
</script>

<section class="admin-list-page">
  <div class="admin-head">
    <div>
      <h1 class="t-h2">Articles</h1>
      <p class="t-micro meta">
        {data.articles.length} บท · published {publishedCount} · draft {draftCount}
        {#if filtered.length !== data.articles.length}
          · แสดง {filtered.length}
        {/if}
      </p>
    </div>
    <a class="btn-text t-small create" href="/admin/articles/new">(+ สร้างบทความ)</a>
  </div>

  <div class="filters">
    <label class="search">
      <span class="t-micro sr-only">ค้นหา</span>
      <input
        class="text-input"
        type="search"
        placeholder="ค้นหา title / slug"
        bind:value={query}
      />
    </label>

    <div class="chip-row" role="group" aria-label="สถานะ">
      {#each [
        { id: 'all', label: 'ทั้งหมด' },
        { id: 'published', label: 'published' },
        { id: 'draft', label: 'draft' }
      ] as chip}
        <button
          type="button"
          class="filter-chip t-micro"
          class:is-active={statusFilter === chip.id}
          onclick={() => {
            statusFilter = chip.id as StatusFilter;
          }}
        >
          {chip.label}
        </button>
      {/each}
    </div>

    <label class="category">
      <span class="t-micro">หมวด</span>
      <select class="text-input" bind:value={categoryFilter}>
        <option value="all">ทั้งหมด</option>
        {#each ARTICLE_CATEGORIES as cat}
          <option value={cat}>{cat}</option>
        {/each}
      </select>
    </label>
  </div>

  {#if data.articles.length === 0}
    <div class="empty">
      <p class="t-body">ยังไม่มีบทความใน D1</p>
      <p class="t-micro meta">กดสร้างบทความ หรือรัน `npm run db:seed:local`</p>
    </div>
  {:else if filtered.length === 0}
    <div class="empty">
      <p class="t-body">ไม่พบบทความตามตัวกรอง</p>
      <p class="t-micro meta">ลองเปลี่ยนคำค้นหรือสถานะ</p>
    </div>
  {:else}
    <ul class="admin-list">
      {#each filtered as article (article.id)}
        <li>
          <a href="/admin/articles/{article.id}">
            <div class="thumb" aria-hidden="true">
              {#if article.coverImage}
                <img src={article.coverImage} alt="" loading="lazy" />
              {/if}
            </div>
            <div class="row-body">
              <div class="row-main">
                <span class="t-small title">{article.title}</span>
                <span class="t-micro badge" data-status={article.status}>{article.status}</span>
              </div>
              <span class="t-micro meta">
                {article.publishedAt || 'no date'} · /{article.slug} · {article.category}
                {#if article.featured}
                  · featured
                {/if}
              </span>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .admin-list-page {
    display: grid;
    gap: 20px;
    max-width: 920px;
    padding-top: 24px;
  }

  .admin-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .create {
    flex-shrink: 0;
    margin-top: 4px;
  }

  .filters {
    display: grid;
    gap: 12px;
    padding-bottom: 4px;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
  }

  .search input {
    width: 100%;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .filter-chip {
    appearance: none;
    background: transparent;
    border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
    color: inherit;
    padding: 5px 10px;
    cursor: pointer;
    opacity: 0.65;
  }

  .filter-chip.is-active {
    opacity: 1;
    background: var(--ink);
    color: var(--paper);
    border-color: var(--ink);
  }

  .category {
    display: grid;
    gap: 6px;
    max-width: 280px;
  }

  .admin-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0;
  }

  .admin-list a {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 14px;
    padding: 14px 0;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
    text-decoration: none;
    color: inherit;
    align-items: center;
  }

  .admin-list a:hover .title {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .thumb {
    width: 72px;
    aspect-ratio: 4 / 3;
    border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
    background: color-mix(in srgb, var(--ink) 4%, transparent);
    overflow: hidden;
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .row-body {
    display: grid;
    gap: 6px;
    min-width: 0;
  }

  .row-main {
    display: flex;
    gap: 12px;
    align-items: baseline;
    justify-content: space-between;
  }

  .title {
    font-weight: 500;
  }

  .badge {
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 2px 8px;
    border: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
    flex-shrink: 0;
  }

  .badge[data-status='published'] {
    border-color: color-mix(in srgb, var(--green, #2ba676) 70%, var(--ink));
  }

  .meta {
    opacity: 0.65;
  }

  .empty {
    display: grid;
    gap: 8px;
    padding: 32px 0;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }

  @media (max-width: 560px) {
    .admin-list a {
      grid-template-columns: 56px 1fr;
      gap: 10px;
    }
    .thumb {
      width: 56px;
    }
  }
</style>
