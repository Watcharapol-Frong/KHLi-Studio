<script lang="ts">
  import { page } from '$app/state';
  import { SITE_META, TOKENS, TOPICS, memberById, topicById, type TopicId } from '$lib/data/site';
  import { STORIES } from '$lib/data/stories';
  import { normText } from '$lib/utils/rng';

  let query = $state('');
  let selectedTopics = $state<TopicId[]>([]);

  $effect(() => {
    const param = page.url.searchParams.get('topic') as TopicId | null;
    if (param && TOPICS.some((t) => t.id === param)) {
      selectedTopics = [param];
    }
  });

  function toggleTopic(id: TopicId) {
    if (selectedTopics.includes(id)) {
      selectedTopics = selectedTopics.filter((t) => t !== id);
    } else {
      selectedTopics = [...selectedTopics, id];
    }
  }

  function clearFilters() {
    query = '';
    selectedTopics = [];
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    return STORIES.filter((story) => {
      if (selectedTopics.length > 0 && !selectedTopics.includes(story.topic)) return false;
      if (q) {
        const authors = story.authorIds.map((id) => memberById(id).name).join(' ');
        const hay = normText(`${story.title} ${story.subtitle} ${story.summary} ${authors}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });
</script>

<svelte:head>
  <title>Stories{SITE_META.siteTitleSuffix}</title>
  <meta
    name="description"
    content="Interactive scrollytelling investigations and data visualisations by KHLi Studio."
  />
</svelte:head>

<section class="sub-sec" data-surface="paper" data-pager="Stories">
  <div class="grid">
    <p class="col-1-3 t-micro">(Stories)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">Interactive scrollytelling.</h1>
      <p class="t-body" style="margin-top:16px;">
        Visual investigations built with Svelte and D3.js. Scroll frame by frame to inspect how
        public systems work, with source datasets linked at the bottom of every story.
      </p>
    </div>

    <div class="col-full talks-controls">
      <div class="talks-search-row">
        <div class="field-group">
          <label class="t-micro" for="stories-search">Search stories</label>
          <input
            class="text-input"
            type="search"
            id="stories-search"
            placeholder="Try: budget, commute, heat"
            bind:value={query}
          />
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
        {filtered.length} of {STORIES.length} stories
      </p>
    </div>

    <div class="col-full">
      {#if filtered.length === 0}
        <div class="schedule-empty">
          <p class="t-lead">No story matches your filter.</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>
            (Clear filters)
          </button>
        </div>
      {:else}
        <div class="stories-grid">
          {#each filtered as story (story.slug)}
            {@const tp = topicById(story.topic)}
            <a class="story-card" href="/stories/{story.slug}">
              <div>
                <div class="story-card-meta">
                  <span class="t-micro tnum">{story.id} · {story.publishedAt}</span>
                  <span class="track-chip track-chip-{story.topic}">{tp.label}</span>
                </div>
                <h2 class="t-h2 story-card-title">{story.title}</h2>
                <p class="t-body story-card-summary">{story.summary}</p>
              </div>
              <div class="story-card-foot">
                <span class="t-micro">
                  {story.readTime} · {story.steps.length} frames
                </span>
                <span class="t-micro u-anim">(Open story →)</span>
              </div>
            </a>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</section>
