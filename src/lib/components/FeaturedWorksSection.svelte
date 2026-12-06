<script lang="ts">
  import { onMount } from 'svelte';
  import { topicById, type TopicId } from '$lib/data/site';
  import type { Article } from '$lib/data/articles';
  import { STORIES } from '$lib/data/stories';
  import { buildWeaveSvg } from '$lib/utils/weaves';
  import { motionStore } from '$lib/stores/motion.svelte';

  let { articles = [] }: { articles?: Article[] } = $props();

  interface FeaturedWorkItem {
    id: string;
    kind: 'Story' | 'Article';
    category: string;
    href: string;
    title: string;
    subtitle: string;
    topic: TopicId;
    meta: string;
    coverImage?: string;
    coverAlt?: string;
  }

  const featuredItems = $derived(
    [
      ...STORIES.filter((s) => s.featured).map((s) => ({
        id: s.id,
        kind: 'Story' as const,
        category: s.category,
        href: `/stories/${s.slug}`,
        title: s.title,
        subtitle: s.subtitle,
        topic: s.topic,
        meta: `${s.readTime} · ${s.steps.length} เฟรม`,
        coverImage: s.coverImage,
        coverAlt: s.coverAlt
      })),
      ...articles
        .filter((a) => a.featured)
        .map((a) => ({
          id: a.id,
          kind: 'Article' as const,
          category: a.category,
          href: `/articles/${a.slug}`,
          title: a.title,
          subtitle: a.subtitle,
          topic: a.topic,
          meta: `${a.readTime} · ${a.category}`,
          // Home card image is optional; fall back to the article cover.
          coverImage: a.cardImage || a.coverImage,
          coverAlt: a.cardImage ? a.cardAlt || a.coverAlt : a.coverAlt
        }))
    ].slice(0, 2)
  );

  let phases = $state<Record<string, number>>({});
  const busy: Record<string, boolean> = {};
  const timers: Record<string, number> = {};

  function playWeave(key: string) {
    if (!motionStore.on || busy[key]) return;
    busy[key] = true;
    let step = 0;
    timers[key] = window.setInterval(() => {
      step++;
      phases[key] = step % 6;
      if (step >= 6) {
        window.clearInterval(timers[key]);
        phases[key] = 0;
        busy[key] = false;
      }
    }, 90);
  }

  onMount(() => {
    const idleTimer = window.setInterval(() => {
      if (!motionStore.on || document.hidden) return;
      const weaveItems = featuredItems.filter((item) => !item.coverImage);
      if (weaveItems.length === 0) return;
      const pick = weaveItems[Math.floor(Math.random() * weaveItems.length)];
      if (pick) playWeave(pick.id);
    }, 6000);

    return () => {
      window.clearInterval(idleTimer);
      Object.values(timers).forEach((t) => window.clearInterval(t));
    };
  });
</script>

<section class="sec" id="featured" data-surface="ink" data-pager="Featured">
  <div class="grid">
    <p class="col-1-3 t-micro">(Featured Works)</p>
    <h2 class="col-5-12 t-h2 t-paper reveal-text">
      เรื่องใกล้ตัว เล่าด้วยข้อมูลและภาพ
    </h2>
  </div>

  <div class="grid tracks-grid is-two">
    {#each featuredItems as item (item.id)}
      {@const topic = topicById(item.topic)}
      <div class="track-fig">
        <a
          class="track-panel-btn"
          data-track={item.topic}
          style="--track-band:{topic.panelBand}"
          href={item.href}
          onmouseenter={() => !item.coverImage && playWeave(item.id)}
          onfocus={() => !item.coverImage && playWeave(item.id)}
        >
          {#if item.coverImage}
            <img
              class="track-panel-img"
              src={item.coverImage}
              alt={item.coverAlt ?? item.title}
              loading="lazy"
            />
          {:else}
            <svg
              class="track-panel-svg"
              viewBox="0 0 128 56"
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              {@html buildWeaveSvg(
                topic.weaveType,
                topic.panelColA,
                topic.panelColB,
                phases[item.id] ?? 0,
                32,
                14
              )}
            </svg>
          {/if}
          <div class="track-card-body">
            <div>
              <p class="t-micro" style="margin-bottom:8px;opacity:0.8;">
                ({item.kind} · {item.category})
              </p>
              <p class="track-card-title">{item.title}</p>
              <p class="t-small track-card-desc">{item.subtitle}</p>
            </div>
            <div class="track-card-foot">
              <span class="t-micro">{item.meta}</span>
              <svg
                class="track-card-arrow"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 12L12 2M12 2H4M12 2V10"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="square"
                />
              </svg>
            </div>
          </div>
        </a>
      </div>
    {/each}
  </div>
</section>
