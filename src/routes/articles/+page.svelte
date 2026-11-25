<script lang="ts">
  import { SITE_META, memberById } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import { ARTICLES, ARTICLE_CATEGORIES, type ArticleCategory } from '$lib/data/articles';
  import { normText } from '$lib/utils/rng';

  let query = $state('');
  let selectedCategory = $state<ArticleCategory | 'all'>('all');
  let sortCol = $state<'date' | 'title' | 'id'>('date');
  let sortDir = $state<'asc' | 'desc'>('desc');

  function toggleSort(col: 'date' | 'title' | 'id') {
    if (sortCol === col) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortCol = col;
      sortDir = col === 'date' ? 'desc' : 'asc';
    }
  }

  function clearFilters() {
    query = '';
    selectedCategory = 'all';
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    const list = ARTICLES.filter((a) => {
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
      if (q) {
        const authors = a.authorIds.map((id) => memberById(id).name).join(' ');
        const hay = normText(`${a.title} ${a.subtitle} ${a.summary} ${a.category} ${authors}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortCol === 'id') return a.id.localeCompare(b.id) * dir;
      if (sortCol === 'title') return a.title.localeCompare(b.title) * dir;
      return a.publishedAt.localeCompare(b.publishedAt) * dir;
    });
  });
</script>

<Seo
  title="Articles{SITE_META.siteTitleSuffix}"
  description="บทความเชิงลึก บทวิเคราะห์ เบื้องหลังวิธีคิด และข่าวสารด้านข้อมูลจาก KHLi Studio"
/>

<section class="sub-sec" data-surface="paper" data-pager="Articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(Articles)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">บทความเชิงลึก บทวิเคราะห์ และข่าวสาร</h1>
      <p class="t-body" style="margin-top:16px;">
        งานเขียนที่ชวนขยายบริบทเบื้องหลังตัวเลข ตั้งคำถามกับข้อมูลรอบตัว
        และบันทึกวิธีคิดจากการทำงานของคลี่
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
          {#each ARTICLE_CATEGORIES as cat (cat)}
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
        แสดง {filtered.length} จาก {ARTICLES.length} บทความ
      </p>
    </div>

    <div class="col-full">
      {#if filtered.length === 0}
        <div class="catalog-empty">
          <p class="t-lead">ไม่พบบทความที่ตรงกับคำค้นหา</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>
            (ล้างตัวกรองทั้งหมด)
          </button>
        </div>
      {:else}
        <table class="data-table responsive-table articles-table">
          <caption class="t-micro">รายการบทความที่เผยแพร่</caption>
          <thead>
            <tr>
              <th
                class="t-micro"
                aria-sort={sortCol === 'id' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <button type="button" class="sort-btn t-micro" onclick={() => toggleSort('id')}>
                  №
                </button>
              </th>
              <th
                class="t-micro"
                aria-sort={sortCol === 'title' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <button type="button" class="sort-btn t-micro" onclick={() => toggleSort('title')}>
                  ชื่อบทความ
                </button>
              </th>
              <th class="t-micro col-authors">ผู้เขียน</th>
              <th class="t-micro">หมวดหมู่</th>
              <th
                class="t-micro"
                aria-sort={sortCol === 'date' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <button type="button" class="sort-btn t-micro" onclick={() => toggleSort('date')}>
                  วันที่เผยแพร่
                </button>
              </th>
              <th class="t-micro">เวลาอ่าน</th>
            </tr>
          </thead>
          <tbody>
            {#each filtered as article (article.slug)}
              {@const authorNames = article.authorIds.map((id) => memberById(id).name).join(', ')}
              <tr class="article-row" data-track={article.topic}>
                <td data-label="№" class="t-small tnum article-col-id">{article.id}</td>
                <td data-label="ชื่อบทความ" class="t-small fw-600 article-title-cell">
                  <a class="u-anim article-title-link" href="/articles/{article.slug}"
                    ><span class="article-title">{article.title}</span><span class="article-mobile-meta"><span class="track-chip track-chip-{article.topic}">{article.category}</span><span class="article-mobile-dot" aria-hidden="true">·</span><time class="tnum" datetime={article.publishedAt}>{article.publishedAt}</time></span></a>
                </td>
                <td data-label="ผู้เขียน" class="t-small col-authors">{authorNames}</td>
                <td data-label="หมวดหมู่" class="t-small article-col-category">
                  <span class="track-chip track-chip-{article.topic}">{article.category}</span>
                </td>
                <td data-label="วันที่เผยแพร่" class="t-small tnum article-col-date">{article.publishedAt}</td>
                <td data-label="เวลาอ่าน" class="t-small tnum article-col-read">{article.readTime}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  </div>
</section>
