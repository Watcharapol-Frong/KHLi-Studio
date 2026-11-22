<script lang="ts">
  import { SITE_META, memberById, topicById } from '$lib/data/site';
  import { buildWeaveSvg } from '$lib/utils/weaves';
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
      <a class="btn-text t-micro u-anim" href="/stories">(← ดู Stories ทั้งหมด)</a>
    </div>
    <div class="col-5-12">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px;">
        <span class="track-chip track-chip-{story.topic}">{story.category}</span>
        <span class="t-micro tnum">{story.publishedAt} · {story.readTime}</span>
      </div>
      <h1 class="t-h1" tabindex="-1">{story.title}</h1>
      <p class="t-lead" style="margin-top:20px;">{story.subtitle}</p>
      <p class="t-micro" style="margin-top:20px;">
        โดย {authors.map((a) => a.name).join(' & ')}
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
        <p class="t-micro">(ที่มาของข้อมูล · Data Source)</p>
        <p class="t-small" style="margin-top:8px;">{story.dataSource}</p>
      </div>
      <div>
        <p class="t-micro">(วิธีคิดและการเปรียบเทียบ · Methodology)</p>
        <p class="t-small" style="margin-top:8px;">{story.methodology}</p>
      </div>
    </div>
  </div>
</section>

<section class="sec" data-surface="sodium" data-pager="More stories">
  <div class="grid">
    <p class="col-1-3 t-micro">(Next stories)</p>
    <div class="col-5-12">
      <h2 class="t-h2">สำรวจเรื่องอื่นต่อ</h2>
    </div>
    <div class="col-full">
      <div class="stories-grid">
        {#each data.related as item (item.slug)}
          {@const tp = topicById(item.topic)}
          <a class="story-card" href="/stories/{item.slug}">
            <div class="story-card-media" style="--track-band:{tp.panelBand}">
              {#if item.coverImage}
                <img
                  class="story-card-img"
                  src={item.coverImage}
                  alt={item.coverAlt ?? item.title}
                  loading="lazy"
                />
              {:else}
                <svg
                  class="story-card-svg"
                  viewBox="0 0 128 56"
                  shape-rendering="crispEdges"
                  aria-hidden="true"
                >
                  {@html buildWeaveSvg(tp.weaveType, tp.panelColA, tp.panelColB, 0, 32, 14)}
                </svg>
              {/if}
            </div>
            <div class="story-card-body">
              <div>
                <div class="story-card-meta">
                  <span class="track-chip track-chip-{item.topic}">{item.category}</span>
                  <span class="t-micro tnum">{item.publishedAt}</span>
                </div>
                <h3 class="t-lead story-card-title">{item.title}</h3>
                <p class="t-small story-card-summary">{item.subtitle}</p>
              </div>
              <div class="story-card-foot">
                <span class="t-micro">{item.readTime} · {item.steps.length} เฟรม</span>
                <span class="t-micro u-anim">(คลี่ดูเรื่องนี้ →)</span>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </div>
</section>
