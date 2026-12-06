<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import type { StoryStep } from '$lib/data/stories';
  import { TOKENS } from '$lib/data/site';
  import { motionStore } from '$lib/stores/motion.svelte';

  interface Props {
    steps: StoryStep[];
  }

  let { steps }: Props = $props();
  let activeIndex = $state(0);
  let stepEls: (HTMLElement | null)[] = [];

  const isDark = $derived(motionStore.theme === 'dark');
  // Chart palette: Green-Blue Slate / Aqua Splash for base bars, Mauveglow for the highlighted value.
  // Light: slate #3A8284 (4.2:1 on Bright White), deep mauve #B9666B (3.8:1).
  // Dark: aqua #8ACED3 (9:1 on #132426), lifted mauve #DE9A9D (7:1).
  const textFill = $derived(isDark ? '#E8F3F4' : TOKENS.ink);
  const baseBarFill = $derived(isDark ? TOKENS.sodium : TOKENS.blue);
  const highlightFill = $derived(isDark ? '#DE9A9D' : '#B9666B');
  const gridStroke = $derived(isDark ? 'rgba(232,243,244,0.18)' : 'rgba(11,31,33,0.16)');

  const activeStep = $derived(steps[activeIndex] ?? steps[0]);

  const maxValue = $derived(
    Math.max(
      10,
      ...steps.flatMap((s) => s.data.map((d) => d.value))
    )
  );

  // D3 linear scale for crisp responsive SVG bars
  const chartW = 560;
  const chartH = 320;
  const padLeft = 124;
  const padRight = 56;
  const padTop = 20;
  const padBottom = 24;

  const xScale = $derived(
    d3
      .scaleLinear()
      .domain([0, Math.ceil(maxValue / 10) * 10])
      .range([0, chartW - padLeft - padRight])
  );

  const yScale = $derived(
    d3
      .scaleBand<string>()
      .domain(activeStep.data.map((d) => d.label))
      .range([padTop, chartH - padBottom])
      .padding(0.28)
  );

  const ticks = $derived(xScale.ticks(4));

  onMount(() => {
    const validEls = stepEls.filter((el): el is HTMLElement => Boolean(el));
    if (validEls.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIdx);
            if (!Number.isNaN(idx)) activeIndex = idx;
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 }
    );

    validEls.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
</script>

<div class="scrolly-layout grid">
  <div class="scrolly-steps">
    {#each steps as step, idx (step.id)}
      <article
        class="scrolly-step"
        class:is-active={idx === activeIndex}
        data-step-idx={idx}
        bind:this={stepEls[idx]}
      >
        <p class="t-micro scrolly-kicker">({step.kicker})</p>
        <h2 class="t-h2 scrolly-heading">{step.heading}</h2>
        <p class="t-body scrolly-body">{step.body}</p>
        <button
          type="button"
          class="btn-text t-micro u-anim scrolly-focus-btn"
          aria-pressed={idx === activeIndex ? 'true' : 'false'}
          onclick={() => (activeIndex = idx)}
        >
          {idx === activeIndex ? '(กำลังดูอยู่)' : '(ดูเฟรมนี้)'}
        </button>
      </article>
    {/each}
  </div>

  <aside class="scrolly-graphic" aria-live="polite">
    <div class="scrolly-card">
      <div class="scrolly-card-head">
        <span class="t-micro">({activeStep.kicker})</span>
        <span class="t-micro tnum">
          เฟรม {activeIndex + 1} / {steps.length}
        </span>
      </div>
      <h3 class="t-lead scrolly-chart-title">{activeStep.chartTitle}</h3>
      <p class="t-micro scrolly-chart-unit">{activeStep.chartUnit}</p>

      <svg
        class="scrolly-svg"
        viewBox="0 0 {chartW} {chartH}"
        role="img"
        aria-label={activeStep.chartTitle}
      >
        {#each ticks as t (t)}
          {@const tx = padLeft + xScale(t)}
          <line
            x1={tx}
            y1={padTop}
            x2={tx}
            y2={chartH - padBottom}
            stroke={gridStroke}
            stroke-width="1"
            shape-rendering="crispEdges"
          />
          <text
            x={tx}
            y={chartH - 6}
            text-anchor="middle"
            font-size="11"
            fill={textFill}
            font-family="'Inter Tight', 'Anuphan', sans-serif"
          >
            {t}
          </text>
        {/each}

        {#each activeStep.data as d (d.label)}
          {@const y = yScale(d.label) ?? 0}
          {@const h = yScale.bandwidth()}
          {@const w = Math.max(2, xScale(d.value))}
          <g class="scrolly-bar-row">
            <text
              x={padLeft - 10}
              y={y + h / 2 + 4}
              text-anchor="end"
              font-size="12"
              font-weight={d.highlight ? '700' : '500'}
              fill={textFill}
              font-family="'Inter Tight', 'Anuphan', sans-serif"
            >
              {d.label}
            </text>
            <rect
              class="scrolly-bar"
              x={padLeft}
              {y}
              width={w}
              height={h}
              fill={d.highlight ? highlightFill : baseBarFill}
              shape-rendering="crispEdges"
            />
            <text
              x={padLeft + w + 8}
              y={y + h / 2 + 4}
              text-anchor="start"
              font-size="12"
              font-weight="600"
              fill={textFill}
              font-family="'Inter Tight', 'Anuphan', sans-serif"
            >
              {d.value}
            </text>
          </g>
        {/each}
      </svg>

      <div class="scrolly-step-nav">
        {#each steps as step, idx (step.id)}
          <button
            type="button"
            class="chip-toggle t-micro"
            aria-pressed={idx === activeIndex ? 'true' : 'false'}
            onclick={() => {
              activeIndex = idx;
              stepEls[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            ({String(idx + 1).padStart(2, '0')})
          </button>
        {/each}
      </div>
    </div>
  </aside>
</div>
