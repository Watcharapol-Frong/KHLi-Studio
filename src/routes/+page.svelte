<script lang="ts">
  import { chipStyle, rowStyle } from '$lib/data/badgeColors';
  import { onMount } from 'svelte';
  import { HERO_COPY, SITE_META } from '$lib/data/site';
  import { STORIES } from '$lib/data/stories';
  import { svgBitmapText } from '$lib/utils/bitmap';
  import Seo from '$lib/components/Seo.svelte';
  import HeroCanvas from '$lib/components/HeroCanvas.svelte';
  import FeaturedWorksSection from '$lib/components/FeaturedWorksSection.svelte';
  import VisualNotesSection from '$lib/components/VisualNotesSection.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
  const articles = $derived(data.articles);

  let splitWrapEl: HTMLDivElement | undefined = $state();

  onMount(() => {
    const fitHeroSplitLines = () => {
      if (!splitWrapEl) return;
      const lines = Array.from(splitWrapEl.querySelectorAll<HTMLElement>('.split-line'));
      if (window.innerWidth < 768) {
        lines.forEach((ln) => ln.classList.remove('is-stacked'));
        return;
      }
      const wrapW = splitWrapEl.clientWidth;
      lines.forEach((ln) => {
        ln.classList.remove('is-stacked');
        const spans = ln.querySelectorAll('span');
        if (spans.length < 2) return;
        const lw = spans[0].textContent ? spans[0].getBoundingClientRect().width : 0;
        const rw = spans[1].textContent ? spans[1].getBoundingClientRect().width : 0;
        if (lw > 0 && rw > 0 && lw + rw + 32 > wrapW) {
          ln.classList.add('is-stacked');
        }
      });
    };

    fitHeroSplitLines();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitHeroSplitLines);
    }
    const splitRo = new ResizeObserver(fitHeroSplitLines);
    if (splitWrapEl) splitRo.observe(splitWrapEl);

    return () => {
      splitRo.disconnect();
    };
  });
</script>

<Seo title={SITE_META.homeTitle} description={HERO_COPY.aboutLead} />

<section class="hero-sec" id="hero" data-surface="sodium" data-pager="Hero">
  <h1 class="visually-hidden">{HERO_COPY.h1}</h1>
  <div class="grid" style="padding-inline:0;">
    <div class="hero-top-address t-lead reveal-text">
      {#each HERO_COPY.address as line}
        <div>{line}</div>
      {/each}
    </div>
  </div>

  <HeroCanvas />

  <div class="grid hero-bottom-row" style="padding-inline:0;">
    <div class="hero-split-wrap t-lead reveal-text" bind:this={splitWrapEl}>
      {#each HERO_COPY.split as line}
        <div class="split-line" class:only-right={!line.left && Boolean(line.right)}>
          <span>{line.left}</span>
          <span class="frag-right">{line.right}</span>
        </div>
      {/each}
    </div>
    <p class="hero-final-wrap t-lead">{HERO_COPY.final}</p>
  </div>
</section>

<section class="sec" id="about" data-surface="sodium" data-pager="About">
  <div class="grid">
    <p class="col-1-3 t-micro">(About)</p>
    <h2 class="col-5-12 t-h2 reveal-text">{HERO_COPY.aboutLead}</h2>
  </div>
  <div class="grid about-paras">
    <p class="about-para-1 t-body reveal-text">{HERO_COPY.aboutP1}</p>
    <div class="about-para-2">
      <p class="t-body reveal-text">{HERO_COPY.aboutP2}</p>
      <p style="margin-top:16px;">
        <a class="btn-text t-micro u-always" href="/about">รู้จักคลี่ให้มากขึ้น</a>
      </p>
    </div>
  </div>
</section>

<FeaturedWorksSection articles={articles} />

<section class="sec" id="published" data-surface="paper" data-pager="Published">
  <div class="grid">
    <p class="col-1-3 t-micro">(Published)</p>
    <h2 class="col-5-12 t-h2 reveal-text">
      งานที่คลี่เผยแพร่แล้ว ทั้ง Stories และ Articles
    </h2>
  </div>
  <div class="grid home-dual-cols">
    <div class="home-dual-col">
      {@html svgBitmapText('Stories', 5, 'currentColor', {
        className: 'section-bitmap',
        ariaHidden: true,
        bold: true
      })}
      <h3 class="t-lead">Scrollytelling</h3>
      <p class="t-micro section-kicker">เลื่อนอ่านไปพร้อมภาพและข้อมูล</p>
      <div class="index-list">
        {#each STORIES as story (story.slug)}
          <a class="index-row" href="/stories/{story.slug}" data-track={story.topic}>
            <div class="t-micro tnum">{story.publishedAt} · {story.readTime}</div>
            <div class="t-small index-title">{story.title}</div>
            <div class="t-micro index-meta">
              <span>{story.steps.length} เฟรม</span>
              <span class="track-chip track-chip-{story.topic}">{story.category}</span>
            </div>
          </a>
        {/each}
      </div>
      <div class="section-more">
        <a class="btn-text t-micro u-anim" href="/stories">(ดู Stories ทั้งหมด)</a>
      </div>
    </div>

    <div class="home-dual-col">
      {@html svgBitmapText('Articles', 5, 'currentColor', {
        className: 'section-bitmap',
        ariaHidden: true,
        bold: true
      })}
      <h3 class="t-lead">Editorial</h3>
      <p class="t-micro section-kicker">บทความเชิงลึก บทวิเคราะห์ และข่าวสาร</p>
      <div class="index-list">
        {#each articles as article (article.slug)}
          <a class="index-row" href="/articles/{article.slug}" data-tax style={rowStyle(article.categoryColor)}>
            <div class="t-micro tnum">
              {article.publishedAt} · {article.readTime}
            </div>
            <div class="t-small index-title">{article.title}</div>
            <div class="t-micro index-meta">
              <span>{article.subtitle.slice(0, 62)}…</span>
              <span class="tax-chip" style={chipStyle(article.categoryColor)}>{article.category}</span>
            </div>
          </a>
        {/each}
      </div>
      <div class="section-more">
        <a class="btn-text t-micro u-anim" href="/articles">(ดู Articles ทั้งหมด)</a>
      </div>
    </div>
  </div>
</section>

<VisualNotesSection articles={articles} />
