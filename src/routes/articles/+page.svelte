<script lang="ts">
  import { SITE_META, memberById } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import { ARTICLE_CATEGORIES, type ArticleCategory } from '$lib/data/articles';
  import { normText } from '$lib/utils/rng';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const articles = $derived(data.articles);

  let query = $state('');
  let selectedCategory = $state<ArticleCategory | 'all'>('all');

  /** Only categories that appear on published articles (order from ARTICLE_CATEGORIES). */
  const availableCategories = $derived(
    ARTICLE_CATEGORIES.filter((cat) => articles.some((a) => a.category === cat))
  );

  $effect(() => {
    if (selectedCategory !== 'all' && !availableCategories.includes(selectedCategory)) {
      selectedCategory = 'all';
    }
  });

  function clearFilters() {
    query = '';
    selectedCategory = 'all';
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    const list = articles.filter((a) => {
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
      if (q) {
        const authors = a.authorIds.map((id) => memberById(id).name).join(' ');
        const takeaways = a.takeaways.join(' ');
        const hay = normText(
          `${a.title} ${a.subtitle} ${a.summary} ${a.category} ${authors} ${takeaways}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  });
</script>

<Seo
  title="Articles{SITE_META.siteTitleSuffix}"
  description="บทความเชิงลึก บทวิเคราะห์ เบื้องหลังวิธีคิด และข่าวสารเรื่องข้อมูล จาก KHLi Studio"
/>

<section class="sub-sec" data-surface="paper" data-pager="Articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(Articles)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">บทความเชิงลึก บทวิเคราะห์ และข่าวสาร</h1>
      <p class="t-body" style="margin-top:16px;">
        งานเขียนที่พาไปดูเบื้องหลังตัวเลข ตั้งคำถามกับข้อมูลรอบตัว
        และเล่าว่าคลี่คิดและทำงานกันอย่างไร
      </p>
    </div>

    <div class="col-full catalog-controls">
      <div class="catalog-search-row">
        <div class="field-group">
          <label class="t-micro" for="articles-search">ค้นหาบทความ</label>
          <input
            class="text-input"
            type="search"
            id="articles-search"
            placeholder="เช่น PDF, ค่าเฉลี่ย, Scrollytelling"
            bind:value={query}
          />
        </div>
        <div class="track-toggles-wrap" role="group" aria-label="กรองตามหมวดหมู่บทความ">
          <button
            type="button"
            class="chip-toggle t-small"
            aria-pressed={selectedCategory === 'all' ? 'true' : 'false'}
            onclick={() => (selectedCategory = 'all')}
          >
            ทั้งหมด
          </button>
          {#each availableCategories as cat (cat)}
            {@const pressed = selectedCategory === cat}
            <button
              type="button"
              class="chip-toggle t-small"
              aria-pressed={pressed ? 'true' : 'false'}
              onclick={() => (selectedCategory = pressed ? 'all' : cat)}
            >
              {cat}
            </button>
          {/each}
        </div>
      </div>
      <p class="t-micro" aria-live="polite">
        แสดง {filtered.length} จาก {articles.length} บทความ
      </p>
    </div>

    <div class="col-full">
      {#if filtered.length === 0}
        <div class="catalog-empty">
          <p class="t-lead">ยังไม่มีบทความที่ตรงกับคำค้นนี้</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>
            (ล้างตัวกรองทั้งหมด)
          </button>
        </div>
      {:else}
        <div class="articles-index">
          {#each filtered as article (article.slug)}
            {@const authorNames = article.authorIds.map((id) => memberById(id).name).join(', ')}
            <a
              class="articles-index-row"
              href="/articles/{article.slug}"
              data-track={article.topic}
            >
              {#if article.coverImage}
                <div class="articles-index-thumb">
                  <img
                    src={article.coverImage}
                    alt=""
                    loading="lazy"
                  />
                </div>
              {/if}
              <div class="articles-index-body">
                <div class="t-micro tnum articles-index-date">
                  <time datetime={article.publishedAt}>{article.publishedAt}</time>
                  · {article.readTime}
                </div>
                <h2 class="t-lead articles-index-title">{article.title}</h2>
                <p class="t-body articles-index-deck">{article.subtitle}</p>
                <div class="t-micro articles-index-meta">
                  <span class="track-chip track-chip-{article.topic}">{article.category}</span>
                  <span>{authorNames}</span>
                </div>
              </div>
            </a>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</section>
