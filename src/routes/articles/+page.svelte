<script lang="ts">
  import { SITE_META, TOKENS, TOPICS, memberById, topicById, type TopicId } from '$lib/data/site';
  import { ARTICLES, type ArticleCategory } from '$lib/data/articles';
  import { normText } from '$lib/utils/rng';

  const CATEGORIES: ArticleCategory[] = ['Essay', 'Explainer', 'Report', 'Notebook'];

  let query = $state('');
  let selectedCategories = $state<ArticleCategory[]>([]);
  let selectedTopics = $state<TopicId[]>([]);
  let sortCol = $state<'date' | 'title' | 'id'>('date');
  let sortDir = $state<'asc' | 'desc'>('desc');

  function toggleCategory(cat: ArticleCategory) {
    if (selectedCategories.includes(cat)) {
      selectedCategories = selectedCategories.filter((c) => c !== cat);
    } else {
      selectedCategories = [...selectedCategories, cat];
    }
  }

  function toggleTopic(id: TopicId) {
    if (selectedTopics.includes(id)) {
      selectedTopics = selectedTopics.filter((t) => t !== id);
    } else {
      selectedTopics = [...selectedTopics, id];
    }
  }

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
    selectedCategories = [];
    selectedTopics = [];
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    const list = ARTICLES.filter((a) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(a.category)) return false;
      if (selectedTopics.length > 0 && !selectedTopics.includes(a.topic)) return false;
      if (q) {
        const authors = a.authorIds.map((id) => memberById(id).name).join(' ');
        const hay = normText(`${a.title} ${a.subtitle} ${a.summary} ${authors}`);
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

<svelte:head>
  <title>Articles{SITE_META.siteTitleSuffix}</title>
  <meta
    name="description"
    content="Editorial articles, data explainers, reports and technical notebooks from KHLi Studio."
  />
</svelte:head>

<section class="sub-sec" data-surface="paper" data-pager="Articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(Articles)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">Essays, explainers &amp; notebooks.</h1>
      <p class="t-body" style="margin-top:16px;">
        Long-form editorial writing, open-data commentary and studio notes behind our interactive
        stories. Search by topic, keyword or format.
      </p>
    </div>

    <div class="col-full talks-controls">
      <div class="talks-search-row">
        <div class="field-group">
          <label class="t-micro" for="articles-search">Search articles</label>
          <input
            class="text-input"
            type="search"
            id="articles-search"
            placeholder="Try: PDF, PM2.5, palette"
            bind:value={query}
          />
        </div>
        <div class="track-toggles-wrap" aria-label="Filter by format">
          {#each CATEGORIES as cat (cat)}
            {@const pressed = selectedCategories.includes(cat)}
            <button
              type="button"
              class="chip-toggle t-small"
              aria-pressed={pressed ? 'true' : 'false'}
              onclick={() => toggleCategory(cat)}
            >
              ({cat})
            </button>
          {/each}
        </div>
        <div class="track-toggles-wrap" aria-label="Filter by pillar">
          {#each TOPICS as topic (topic.id)}
            {@const pressed = selectedTopics.includes(topic.id)}
            <button
              type="button"
              class="chip-toggle t-small"
              aria-pressed={pressed ? 'true' : 'false'}
              onclick={() => toggleTopic(topic.id)}
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                shape-rendering="crispEdges"
                aria-hidden="true"
              >
                <rect x="0" y="0" width="10" height="10" fill={TOKENS.ink} />
                <rect x="1" y="1" width="8" height="8" fill={topic.chipBg} />
              </svg>
              ({topic.label})
            </button>
          {/each}
        </div>
      </div>
      <p class="t-micro" aria-live="polite">
        {filtered.length} of {ARTICLES.length} articles
      </p>
    </div>

    <div class="col-full">
      {#if filtered.length === 0}
        <div class="schedule-empty">
          <p class="t-lead">No article matches “{query}”.</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>
            (Clear search)
          </button>
        </div>
      {:else}
        <table class="data-table responsive-table talks-table">
          <caption class="t-micro">Published articles</caption>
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
                  Title
                </button>
              </th>
              <th class="t-micro col-speakers">Author</th>
              <th class="t-micro">Pillar</th>
              <th class="t-micro">Format</th>
              <th
                class="t-micro"
                aria-sort={sortCol === 'date' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <button type="button" class="sort-btn t-micro" onclick={() => toggleSort('date')}>
                  Published
                </button>
              </th>
              <th class="t-micro">Read</th>
            </tr>
          </thead>
          <tbody>
            {#each filtered as article (article.slug)}
              {@const tp = topicById(article.topic)}
              {@const authorNames = article.authorIds.map((id) => memberById(id).name).join(', ')}
              <tr class="talk-row" data-track={article.topic}>
                <td data-label="№" class="t-small tnum">{article.id}</td>
                <td data-label="Title" class="t-small fw-600">
                  <a class="u-anim" href="/articles/{article.slug}">{article.title}</a>
                </td>
                <td data-label="Author" class="t-small col-speakers">{authorNames}</td>
                <td data-label="Pillar" class="t-small">
                  <span class="track-chip track-chip-{article.topic}">{tp.label}</span>
                </td>
                <td data-label="Format" class="t-small">{article.category}</td>
                <td data-label="Published" class="t-small tnum">{article.publishedAt}</td>
                <td data-label="Read" class="t-small tnum">{article.readTime}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  </div>
</section>
