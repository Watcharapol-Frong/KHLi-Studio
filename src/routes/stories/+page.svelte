<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE_META, memberById, topicById } from '$lib/data/site';
  import { STORIES, STORY_CATEGORIES, type StoryCategory } from '$lib/data/stories';
  import { buildWeaveSvg } from '$lib/utils/weaves';
  import { normText } from '$lib/utils/rng';
  import { motionStore } from '$lib/stores/motion.svelte';
  import Seo from '$lib/components/Seo.svelte';

  let query = $state('');
  let selectedCategory = $state<StoryCategory | 'all'>('all');

  /** Only categories that appear on published stories (order from STORY_CATEGORIES). */
  const availableCategories = $derived(
    STORY_CATEGORIES.filter((cat) => STORIES.some((s) => s.category === cat))
  );

  $effect(() => {
    if (selectedCategory !== 'all' && !availableCategories.includes(selectedCategory)) {
      selectedCategory = 'all';
    }
  });

  let phases = $state<Record<string, number>>(
    Object.fromEntries(STORIES.map((s) => [s.id, 0]))
  );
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
    return () => {
      Object.values(timers).forEach((t) => window.clearInterval(t));
    };
  });

  function clearFilters() {
    query = '';
    selectedCategory = 'all';
  }

  const filtered = $derived.by(() => {
    const q = normText(query.trim());
    return STORIES.filter((story) => {
      if (selectedCategory !== 'all' && story.category !== selectedCategory) return false;
      if (q) {
        const authors = story.authorIds.map((id) => memberById(id).name).join(' ');
        const hay = normText(
          `${story.title} ${story.subtitle} ${story.summary} ${story.category} ${authors}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });
</script>

<Seo
  title="Stories{SITE_META.siteTitleSuffix}"
  description="สำรวจเรื่องใกล้ตัวผ่านข้อมูลและภาพเล่าเรื่องแบบ Interactive Scrollytelling จาก KHLi Studio"
/>

<section class="sub-sec" data-surface="paper" data-pager="Stories">
  <div class="grid">
    <p class="col-1-3 t-micro">(Stories)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">สำรวจเรื่องใกล้ตัวผ่านข้อมูลและภาพเล่าเรื่อง</h1>
      <p class="t-body" style="margin-top:16px;">
        งานเล่าเรื่องแบบ Interactive Scrollytelling ที่ชวนเลื่อนดูข้อมูลและภาพประกอบ
        เพื่อคลี่ดูบริบทและที่มาของเรื่องราวรอบตัว
      </p>
    </div>

    <div class="col-full catalog-controls">
      <div class="catalog-search-row">
        <div class="track-toggles-wrap" role="group" aria-label="กรองตามหมวดหมู่">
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
        <div class="field-group">
          <label class="t-micro" for="stories-search">ค้นหาเรื่องเล่า</label>
          <input
            class="text-input"
            type="search"
            id="stories-search"
            placeholder="เช่น เงินเฟ้อ, ค่าเดินทาง, ค่าเฉลี่ย"
            bind:value={query}
          />
        </div>
      </div>
      <p class="t-micro" aria-live="polite">
        แสดง {filtered.length} จาก {STORIES.length} เรื่อง
      </p>
    </div>

    <div class="col-full">
      {#if filtered.length === 0}
        <div class="catalog-empty">
          <p class="t-lead">ไม่พบเรื่องเล่าที่ตรงกับคำค้นหา</p>
          <button type="button" class="btn-text t-small u-anim" onclick={clearFilters}>
            (ล้างตัวกรองทั้งหมด)
          </button>
        </div>
      {:else}
        <div class="stories-grid">
          {#each filtered as story (story.slug)}
            {@const tp = topicById(story.topic)}
            <a
              class="story-card"
              href="/stories/{story.slug}"
              onmouseenter={() => !story.coverImage && playWeave(story.id)}
              onfocus={() => !story.coverImage && playWeave(story.id)}
            >
              <div class="story-card-media" style="--track-band:{tp.panelBand}">
                {#if story.coverImage}
                  <img
                    class="story-card-img"
                    src={story.coverImage}
                    alt={story.coverAlt ?? story.title}
                    loading="lazy"
                  />
                {:else}
                  <svg
                    class="story-card-svg"
                    viewBox="0 0 128 56"
                    shape-rendering="crispEdges"
                    aria-hidden="true"
                  >
                    {@html buildWeaveSvg(
                      tp.weaveType,
                      tp.panelColA,
                      tp.panelColB,
                      phases[story.id] ?? 0,
                      32,
                      14
                    )}
                  </svg>
                {/if}
              </div>
              <div class="story-card-body">
                <div>
                  <div class="story-card-meta">
                    <span class="track-chip track-chip-{story.topic}">{story.category}</span>
                    <span class="t-micro tnum">{story.publishedAt}</span>
                  </div>
                  <h2 class="t-h2 story-card-title">{story.title}</h2>
                  <p class="t-body story-card-summary">{story.subtitle}</p>
                </div>
                <div class="story-card-foot">
                  <span class="t-micro">
                    {story.readTime} · {story.steps.length} เฟรม
                  </span>
                  <span class="t-micro u-anim">(คลี่ดูเรื่องนี้ →)</span>
                </div>
              </div>
            </a>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</section>
