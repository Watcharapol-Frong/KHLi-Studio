<script lang="ts">
  import { page } from '$app/state';
  import { replaceState } from '$app/navigation';
  import { SITE_META, memberById } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import type { Article } from '$lib/data/articles';
  import { chipStyle, rowStyle } from '$lib/data/badgeColors';
  import { SHOW_TAGS } from '$lib/data/features';
  import { thaiDate, thaiReadTime } from '$lib/utils/articleFormat';
  import { normText } from '$lib/utils/rng';
  import type { PageData } from './$types';

  const PAGE_SIZE = 10;

  let { data }: { data: PageData } = $props();
  const articles = $derived(data.articles);

  let query = $state('');
  // svelte-ignore state_referenced_locally
  let selectedTopic = $state<string>(page.url.searchParams.get('topic') ?? 'all');
  let selectedTag = $state<string>('');
  let sort = $state<'new' | 'old'>('new');
  let shown = $state(PAGE_SIZE);

  /** Topics (หมวด) used by published articles, in the order set in /admin/topics, with counts. */
  const topics = $derived.by(() => {
    const count = new Map<string, number>();
    for (const a of articles) if (a.category) count.set(a.category, (count.get(a.category) ?? 0) + 1);
    const colorOf = new Map(articles.map((a) => [a.category, a.categoryColor]));
    const ordered = data.categories.filter((c) => count.has(c));
    const extra = [...count.keys()].filter((c) => !data.categories.includes(c));
    return [...ordered, ...extra].map((name) => ({ name, count: count.get(name) ?? 0, color: colorOf.get(name) }));
  });

  /** Tags are hidden for now (SHOW_TAGS); kept so they can come back as a second filter row. */
  const tags = $derived.by(() => {
    if (!SHOW_TAGS) return [];
    const used = new Set(articles.flatMap((a) => a.topics ?? []));
    return data.topics.filter((t) => used.has(t.name));
  });

  $effect(() => {
    if (selectedTopic !== 'all' && !topics.some((t) => t.name === selectedTopic)) selectedTopic = 'all';
  });

  // Keep ?topic= in the address bar so a filtered list can be shared or linked from an article.
  $effect(() => {
    const url = new URL(page.url);
    if (selectedTopic === 'all') url.searchParams.delete('topic');
    else url.searchParams.set('topic', selectedTopic);
    if (url.search !== page.url.search) replaceState(url, page.state);
  });

  // Reset paging whenever the filters change.
  $effect(() => {
    void query;
    void selectedTopic;
    void selectedTag;
    void sort;
    shown = PAGE_SIZE;
  });

  const isFiltered = $derived(query.trim() !== '' || selectedTopic !== 'all' || selectedTag !== '');

  function clearFilters() {
    query = '';
    selectedTopic = 'all';
    selectedTag = '';
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    const list = articles.filter((a) => {
      if (selectedTopic !== 'all' && a.category !== selectedTopic) return false;
      if (selectedTag && !(a.topics ?? []).includes(selectedTag)) return false;
      if (q) {
        const authors = a.authorIds.map((id) => memberById(id).name).join(' ');
        const hay = normText(
          `${a.title} ${a.subtitle} ${a.summary} ${a.category} ${(a.topics ?? []).join(' ')} ${authors} ${a.takeaways.join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const dir = sort === 'new' ? -1 : 1;
    return [...list].sort((a, b) => dir * a.publishedAt.localeCompare(b.publishedAt));
  });

  /** Lead story: only on the unfiltered, newest-first view. Featured wins, else the newest. */
  const lead = $derived.by((): Article | null => {
    if (isFiltered || sort !== 'new' || filtered.length < 2) return null;
    return filtered.find((a) => a.featured) ?? filtered[0];
  });

  const rest = $derived(lead ? filtered.filter((a) => a.slug !== lead.slug) : filtered);
  const visible = $derived(rest.slice(0, shown));

  const authorsOf = (a: Article) => a.authorIds.map((id) => memberById(id).name).join(', ');
  const imageOf = (a: Article) => a.cardImage || a.coverImage || '';
  const altOf = (a: Article) => (a.cardImage ? a.cardAlt : a.coverAlt) || '';
</script>

<Seo
  title="บทความ{SITE_META.siteTitleSuffix}"
  description="บทความเชิงลึก บทวิเคราะห์ เบื้องหลังวิธีคิด และข่าวสารเรื่องข้อมูล จาก KHLi Studio"
/>

<section class="sub-sec" data-surface="paper" data-pager="Articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(Articles)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">บทความ</h1>
      <p class="t-lead articles-intro">
        งานเขียนที่พาไปดูเบื้องหลังตัวเลข ตั้งคำถามกับข้อมูลรอบตัว และเล่าว่าคลี่คิดและทำงานกันอย่างไร
      </p>
    </div>

    <div class="col-full catalog-controls articles-controls">
      <div class="articles-filter" role="group" aria-label="กรองตามหมวด">
        <button
          type="button"
          class="chip-toggle t-small"
          aria-pressed={selectedTopic === 'all' ? 'true' : 'false'}
          onclick={() => (selectedTopic = 'all')}
        >
          ทั้งหมด <span class="chip-count tnum">{articles.length}</span>
        </button>
        {#each topics as t (t.name)}
          {@const pressed = selectedTopic === t.name}
          <button
            type="button"
            class="chip-toggle t-small topic-toggle"
            style={chipStyle(t.color)}
            aria-pressed={pressed ? 'true' : 'false'}
            onclick={() => (selectedTopic = pressed ? 'all' : t.name)}
          >
            <span class="topic-dot" aria-hidden="true"></span>{t.name}
            <span class="chip-count tnum">{t.count}</span>
          </button>
        {/each}
      </div>

      {#if tags.length}
        <div class="track-toggles-wrap" role="group" aria-label="กรองตามแท็ก">
          <span class="t-micro">แท็ก</span>
          {#each tags as t (t.name)}
            {@const pressed = selectedTag === t.name}
            <button
              type="button"
              class="chip-toggle t-micro"
              aria-pressed={pressed ? 'true' : 'false'}
              onclick={() => (selectedTag = pressed ? '' : t.name)}
            >
              {t.name}
            </button>
          {/each}
        </div>
      {/if}

      <div class="articles-toolbar">
        <label class="articles-search">
          <span class="visually-hidden">ค้นหาบทความ</span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5" /><path d="M12.5 12.5l4 4" /></svg>
          <input
            class="text-input"
            type="search"
            placeholder="ค้นหา เช่น PDF, ค่าเฉลี่ย, Scrollytelling"
            bind:value={query}
          />
        </label>
        <label class="articles-sort t-small">
          <span>เรียง</span>
          <select class="text-input" bind:value={sort}>
            <option value="new">ใหม่สุดก่อน</option>
            <option value="old">เก่าสุดก่อน</option>
          </select>
        </label>
        <p class="t-micro articles-count" aria-live="polite">
          {#if isFiltered}
            พบ {filtered.length} จาก {articles.length} บทความ
            <button type="button" class="btn-text t-micro u-anim" onclick={clearFilters}>(ล้างตัวกรอง)</button>
          {:else}
            ทั้งหมด {articles.length} บทความ
          {/if}
        </p>
      </div>
    </div>

    <div class="col-full">
      {#if articles.length === 0}
        <div class="catalog-empty">
          <p class="t-lead">ยังไม่มีบทความที่เผยแพร่</p>
          <p class="t-body">บทความแรกกำลังจะมาเร็ว ๆ นี้</p>
        </div>
      {:else if filtered.length === 0}
        <div class="catalog-empty">
          <p class="t-lead">ไม่พบบทความที่ตรงกับ{query.trim() ? ` "${query.trim()}"` : 'ตัวกรองนี้'}</p>
          <p class="t-body">ลองใช้คำที่สั้นลง หรือเลือกหมวดอื่น</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>(ล้างตัวกรองทั้งหมด)</button>
        </div>
      {:else}
        {#if lead}
          {@const img = imageOf(lead)}
          <a class="articles-lead" href="/articles/{lead.slug}" data-tax style={rowStyle(lead.categoryColor)}>
            <div class="articles-lead-media" style={chipStyle(lead.categoryColor)}>
              {#if img}
                <img src={img} alt={altOf(lead)} decoding="async" />
              {:else}
                <span class="articles-thumb-fallback t-h2" aria-hidden="true">{lead.category}</span>
              {/if}
            </div>
            <div class="articles-lead-body">
              <p class="t-micro articles-lead-kicker">
                <span class="tax-chip" style={chipStyle(lead.categoryColor)}>{lead.category}</span>
                <span>{lead.featured ? 'บทความแนะนำ' : 'ล่าสุด'}</span>
              </p>
              <h2 class="t-h2 articles-lead-title">{lead.title}</h2>
              {#if lead.subtitle}<p class="t-body articles-lead-deck">{lead.subtitle}</p>{/if}
              <p class="t-micro tnum articles-meta">
                <time datetime={lead.publishedAt}>{thaiDate(lead.publishedAt)}</time>
                {#if lead.readTime}<span aria-hidden="true">·</span> {thaiReadTime(lead.readTime)}{/if}
                <span aria-hidden="true">·</span> {authorsOf(lead)}
              </p>
            </div>
          </a>
        {/if}

        {#if visible.length}
          <div class="articles-index" class:after-lead={!!lead}>
            {#each visible as article (article.slug)}
              {@const img = imageOf(article)}
              <a
                class="articles-index-row"
                href="/articles/{article.slug}"
                data-tax
                style={rowStyle(article.categoryColor)}
              >
                <div class="articles-index-thumb" style={chipStyle(article.categoryColor)}>
                  {#if img}
                    <img src={img} alt="" loading="lazy" decoding="async" />
                  {:else}
                    <span class="articles-thumb-fallback t-small" aria-hidden="true">{article.category}</span>
                  {/if}
                </div>
                <div class="articles-index-body">
                  <span class="tax-chip t-micro" style={chipStyle(article.categoryColor)}>{article.category}</span>
                  <h2 class="t-lead articles-index-title">{article.title}</h2>
                  {#if article.subtitle}<p class="t-body articles-index-deck">{article.subtitle}</p>{/if}
                  <p class="t-micro tnum articles-meta">
                    <time datetime={article.publishedAt}>{thaiDate(article.publishedAt)}</time>
                    {#if article.readTime}<span aria-hidden="true">·</span> {thaiReadTime(article.readTime)}{/if}
                    <span aria-hidden="true">·</span> {authorsOf(article)}
                  </p>
                  {#if SHOW_TAGS && article.topics?.length}
                    <div class="tax-chips">
                      {#each article.topics as name}
                        <span class="tax-chip is-topic t-micro" style={chipStyle(article.topicColors?.[name])}>{name}</span>
                      {/each}
                    </div>
                  {/if}
                </div>
              </a>
            {/each}
          </div>
        {/if}

        {#if rest.length > shown}
          <div class="articles-more">
            <button type="button" class="chip-toggle t-small" onclick={() => (shown += PAGE_SIZE)}>
              ดูเพิ่ม ({rest.length - shown} บทความ)
            </button>
          </div>
        {/if}
      {/if}
    </div>
  </div>
</section>
