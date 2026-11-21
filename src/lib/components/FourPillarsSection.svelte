<script lang="ts">
  import { onMount } from 'svelte';
  import { HERO_COPY, TOKENS, TOPICS } from '$lib/data/site';
  import { layoutGlyphLines } from '$lib/utils/bitmap';
  import { buildWeaveSvg } from '$lib/utils/weaves';
  import { motionStore } from '$lib/stores/motion.svelte';

  let phases = $state<Record<string, number>>({
    render: 0,
    interface: 0,
    craft: 0,
    systems: 0
  });
  const busy: Record<string, boolean> = {};
  const timers: Record<string, number> = {};

  function playWeave(id: string) {
    if (!motionStore.on || busy[id]) return;
    busy[id] = true;
    let step = 0;
    timers[id] = window.setInterval(() => {
      step++;
      phases[id] = step % 6;
      if (step >= 6) {
        window.clearInterval(timers[id]);
        phases[id] = 0;
        busy[id] = false;
      }
    }, 90);
  }

  function buildPillarGlyphSvg(letter: string): string {
    const layout = layoutGlyphLines([letter], 0, true);
    const cell = 6;
    const ox = Math.floor((80 - layout.cols * cell) / 2);
    const oy = Math.floor((72 - layout.rows * cell) / 2);
    return layout.cells
      .map(
        (c) =>
          `<rect x="${ox + c.x * cell}" y="${oy + c.y * cell}" width="${cell}" height="${cell}" fill="${TOKENS.ink}"/>`
      )
      .join('');
  }

  onMount(() => {
    const idleTimer = window.setInterval(() => {
      if (!motionStore.on || document.hidden) return;
      const pick = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      if (pick) playWeave(pick.id);
    }, 6000);

    return () => {
      window.clearInterval(idleTimer);
      Object.values(timers).forEach((t) => window.clearInterval(t));
    };
  });
</script>

<section class="sec" id="pillars" data-surface="ink" data-pager="Our Beliefs">
  <div class="grid">
    <p class="col-1-3 t-micro">(Our Beliefs · ความเชื่อของเรา)</p>
    <h2 class="col-5-12 t-h2 t-paper reveal-text">{HERO_COPY.topicsLead}</h2>
  </div>
  <div class="grid tracks-grid">
    {#each TOPICS as topic (topic.id)}
      <div class="track-fig">
        <a
          class="track-panel-btn"
          data-track={topic.id}
          style="--track-band:{topic.panelBand}"
          href="/stories?topic={topic.id}"
          aria-label="{topic.title}: {topic.tagline}"
          onmouseenter={() => playWeave(topic.id)}
          onfocus={() => playWeave(topic.id)}
        >
          <svg
            class="track-panel-svg"
            viewBox="0 0 80 72"
            shape-rendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="80" height="72" fill={topic.panelBand} />
            <g opacity="0.28">
              {@html buildWeaveSvg(
                topic.weaveType,
                topic.panelColA,
                topic.panelColB,
                phases[topic.id]
              )}
            </g>
            {@html buildPillarGlyphSvg(topic.letter)}
          </svg>
          <div class="track-card-body">
            <div>
              <p class="t-micro" style="margin-bottom:6px;opacity:0.78;">({topic.roleLabel})</p>
              <p class="track-card-title">{topic.title}</p>
              <p class="t-body" style="margin-top:8px;font-weight:600;color:var(--ink);">
                {topic.tagline}
              </p>
              <p class="t-small track-card-desc">{topic.desc}</p>
            </div>
            <div class="track-card-foot" style="justify-content:flex-end;">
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
