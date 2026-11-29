<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<section>
  <div class="admin-head">
    <h1 class="t-h2">Articles</h1>
    <a class="btn-text t-small" href="/admin/articles/new">(+ สร้างบทความ)</a>
  </div>

  {#if data.articles.length === 0}
    <p class="t-body">ยังไม่มีบทความใน D1 — กดสร้าง หรือรัน seed</p>
  {:else}
    <ul class="admin-list">
      {#each data.articles as article (article.id)}
        <li>
          <a href="/admin/articles/{article.id}">
            <span class="t-small">{article.title}</span>
            <span class="t-micro meta">
              {article.status} · {article.publishedAt || 'no date'} · /{article.slug}
            </span>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .admin-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
  }
  .admin-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
  }
  .admin-list a {
    display: grid;
    gap: 4px;
    padding: 12px 0;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
    text-decoration: none;
    color: inherit;
  }
  .meta {
    opacity: 0.65;
  }
</style>
