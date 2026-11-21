<script lang="ts">
  import { SITE_META, memberById, topicById } from '$lib/data/site';
  import ScrollyStage from '$lib/components/ScrollyStage.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const story = $derived(data.story);
  const topic = $derived(topicById(story.topic));
  const authors = $derived(story.authorIds.map((id) => memberById(id)));
</script>

<svelte:head>
  <title>{story.title}{SITE_META.siteTitleSuffix}</title>
  <meta name="description" content={story.subtitle} />
  <meta property="og:title" content="{story.title}{SITE_META.siteTitleSuffix}" />
  <meta property="og:description" content={story.subtitle} />
  <meta property="og:type" content="article" />
</svelte:head>

<section class="sub-sec" data-surface="sodium" data-pager="Story">
  <div class="grid">
    <div class="col-1-3">
      <a class="btn-text t-micro u-anim" href="/stories">(← All stories)</a>
    </div>
    <div class="col-5-12">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px;">
        <span class="track-chip track-chip-{story.topic}">{topic.label}</span>
        <span class="t-micro tnum">{story.publishedAt} · {story.readTime}</span>
      </div>
      <h1 class="t-h1" tabindex="-1">{story.title}</h1>
      <p class="t-lead" style="margin-top:20px;">{story.subtitle}</p>
      <p class="t-micro" style="margin-top:20px;">
        By {authors.map((a) => a.name).join(' & ')}
      </p>
    </div>
  </div>
</section>

<section class="sec" data-surface="paper" data-pager="Scrollytelling">
  <div class="grid">
    <p class="col-1-3 t-micro">(Scrollytelling)</p>
    <p class="col-5-12 t-body">{story.summary}</p>
  </div>

  <ScrollyStage steps={story.steps} accentColor={topic.chipBg} />

  <div class="grid">
    <div class="col-full meta-box">
      <div>
        <p class="t-micro">(Data Source)</p>
        <p class="t-small" style="margin-top:8px;">{story.dataSource}</p>
      </div>
      <div>
        <p class="t-micro">(Methodology)</p>
        <p class="t-small" style="margin-top:8px;">{story.methodology}</p>
      </div>
    </div>
  </div>
</section>

<section class="sec" data-surface="sodium" data-pager="More stories">
  <div class="grid">
    <p class="col-1-3 t-micro">(Next stories)</p>
    <div class="col-5-12">
      <h2 class="t-h2">Continue exploring</h2>
    </div>
    <div class="col-full">
      <div class="stories-grid">
        {#each data.related as item (item.slug)}
          {@const tp = topicById(item.topic)}
          <a class="story-card" href="/stories/{item.slug}">
            <div>
              <div class="story-card-meta">
                <span class="t-micro tnum">{item.publishedAt}</span>
                <span class="track-chip track-chip-{item.topic}">{tp.label}</span>
              </div>
              <h3 class="t-lead story-card-title">{item.title}</h3>
              <p class="t-small story-card-summary">{item.subtitle}</p>
            </div>
            <div class="story-card-foot">
              <span class="t-micro">{item.readTime}</span>
              <span class="t-micro u-anim">(Open story →)</span>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </div>
</section>
