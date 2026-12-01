<script lang="ts">
  import { tick } from 'svelte';
  import { memberById } from '$lib/data/site';
  import type { Article, ArticleFigure } from '$lib/data/articles';
  import {
    footnoteId,
    footnoteRefId,
    splitFootnotes,
    type FootnotePart
  } from '$lib/utils/footnotes';

  let {
    article,
    preview = false,
    backHref = '/articles',
    backLabel = '(← ดู Articles ทั้งหมด)'
  }: {
    article: Article;
    preview?: boolean;
    backHref?: string;
    backLabel?: string;
  } = $props();

  const authors = $derived(article.authorIds.map((id) => memberById(id)));
  const authorLine = $derived(
    authors.length ? authors.map((a) => a.name).join(' & ') : article.authorIds.join(', ')
  );
  const infographics = $derived(article.infographics);
  const featuredGraphic = $derived(infographics[0]);
  const thumbGraphics = $derived(infographics.slice(1));
  const sources = $derived(article.sources);

  const annotatedSections = $derived.by(() => {
    const seen = new Set<number>();
    return article.sections.map((section) => ({
      heading: section.heading,
      figure: section.figure,
      paragraphs: section.paragraphs.map((p) => splitFootnotes(p, seen)),
      callout: section.callout ? splitFootnotes(section.callout, seen) : null
    }));
  });

  let activeSection = $state('');
  let activeGraphic = $state<ArticleFigure | null>(null);
  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeBtn: HTMLButtonElement | undefined = $state();
  let lastTrigger: HTMLButtonElement | null = null;

  function sectionId(index: number) {
    return preview ? `preview-section-${index}` : `section-${index}`;
  }

  async function openGraphic(graphic: ArticleFigure, trigger: HTMLButtonElement) {
    lastTrigger = trigger;
    activeGraphic = graphic;
    await tick();
    if (dialogEl && typeof dialogEl.showModal === 'function' && !dialogEl.open) {
      dialogEl.showModal();
    }
    closeBtn?.focus();
  }

  function closeGraphic() {
    if (dialogEl && typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
      return;
    }
    releaseGraphic();
  }

  function releaseGraphic() {
    activeGraphic = null;
    const trigger = lastTrigger;
    lastTrigger = null;
    trigger?.focus();
  }

  function onDialogClick(event: MouseEvent) {
    if (!dialogEl) return;
    const rect = dialogEl.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) closeGraphic();
  }

  $effect(() => {
    if (preview) {
      activeSection = article.sections.length ? sectionId(0) : '';
      return;
    }

    const sections = article.sections;
    const ids = sections.map((_, i) => sectionId(i));
    if (ids.length === 0) {
      activeSection = '';
      return;
    }

    activeSection = ids[0];

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0];
        if (top?.target.id) {
          activeSection = top.target.id;
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.1, 0.25]
      }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  });
</script>

{#snippet richText(parts: FootnotePart[])}
  {#each parts as part, i (i)}
    {#if part.type === 'text'}
      {part.value}
    {:else}
      <a
        class="article-fn-ref"
        id={part.isFirst ? footnoteRefId(part.n) : undefined}
        href="#{footnoteId(part.n)}"
        aria-label="ไปยังแหล่งข้อมูลที่ {part.n}"
      >[{part.n}]</a>
    {/if}
  {/each}
{/snippet}

<section
  class="sub-sec article-reading"
  class:is-preview={preview}
  data-surface="paper"
  data-pager={preview ? undefined : 'Article'}
>
  {#if article.coverImage}
    <figure class="article-banner">
      <img class="article-banner-img" src={article.coverImage} alt={article.coverAlt ?? ''} />
    </figure>
  {/if}

  <div class="grid article-layout">
    <aside class="col-1-3 article-rail">
      <div class="article-rail-head">
        {#if preview}
          <span class="t-micro preview-kicker">(Preview)</span>
        {:else}
          <a class="btn-text t-micro u-anim" href={backHref}>{backLabel}</a>
        {/if}

        <div class="article-rail-meta">
          <span class="track-chip track-chip-{article.topic}">{article.category}</span>
          <p class="t-micro tnum">
            <time datetime={article.publishedAt}>{article.publishedAt || '—'}</time>
            · {article.readTime || '—'}
          </p>
          <p class="t-micro">โดย {authorLine || '—'}</p>
        </div>

        {#if article.sections.length > 0}
          <nav class="article-toc" aria-label="ในบทความนี้">
            <p class="t-micro article-toc-label">(ในบทความนี้)</p>
            <ol class="article-toc-list">
              {#each article.sections as section, i (section.heading + i)}
                {@const id = sectionId(i)}
                <li>
                  <a
                    class="article-toc-link t-small"
                    class:is-active={activeSection === id}
                    href="#{id}"
                  >
                    {section.heading || `Section ${i + 1}`}
                  </a>
                </li>
              {/each}
            </ol>
          </nav>
        {/if}
      </div>

      {#if featuredGraphic?.src}
        <div class="article-rail-infographics">
          <h2 class="t-micro">(อินโฟกราฟิก)</h2>
          <button
            type="button"
            class="article-infographic-hero"
            aria-haspopup="dialog"
            aria-label="ขยายอินโฟกราฟิก{featuredGraphic.caption
              ? `: ${featuredGraphic.caption}`
              : ''}"
            onclick={(event) => {
              const trigger = event.currentTarget;
              if (trigger instanceof HTMLButtonElement) openGraphic(featuredGraphic, trigger);
            }}
          >
            <img src={featuredGraphic.src} alt="" loading="lazy" decoding="async" />
          </button>
          {#if thumbGraphics.length > 0}
            <div class="article-infographic-thumbs">
              {#each thumbGraphics as graphic, gi (graphic.src + gi)}
                {#if graphic.src}
                  <button
                    type="button"
                    class="article-infographic-thumb"
                    aria-haspopup="dialog"
                    aria-label="ขยายอินโฟกราฟิก{graphic.caption ? `: ${graphic.caption}` : ''}"
                    onclick={(event) => {
                      const trigger = event.currentTarget;
                      if (trigger instanceof HTMLButtonElement) openGraphic(graphic, trigger);
                    }}
                  >
                    <img src={graphic.src} alt="" loading="lazy" decoding="async" />
                  </button>
                {/if}
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    </aside>

    <div class="col-5-12 article-main">
      <header class="article-header">
        <h1 class="t-h1" tabindex="-1">{article.title || 'ไม่มีชื่อเรื่อง'}</h1>
        {#if article.subtitle}
          <p class="t-lead article-deck">{article.subtitle}</p>
        {/if}
      </header>

      {#if article.takeaways.length > 0}
        <aside class="article-takeaways" aria-labelledby="article-takeaways-heading">
          <h2 class="t-micro" id="article-takeaways-heading">(ประเด็นสำคัญ)</h2>
          <ul class="article-takeaways-list">
            {#each article.takeaways as item}
              <li class="t-body">{item}</li>
            {/each}
          </ul>
        </aside>
      {/if}

      <article class="article-prose">
        {#each annotatedSections as section, i (section.heading + i)}
          <section class="article-section" id={sectionId(i)}>
            <h2 class="t-h2 article-section-head">{section.heading || `Section ${i + 1}`}</h2>
            <div class="article-section-body">
              {#each section.paragraphs as parts}
                <p class="t-body">{@render richText(parts)}</p>
              {/each}
            </div>
            {#if section.figure?.src}
              <figure class="article-figure">
                <img
                  class="article-figure-img"
                  src={section.figure.src}
                  alt={section.figure.alt}
                  loading="lazy"
                />
                {#if section.figure.caption}
                  <figcaption class="t-micro article-figure-caption">{section.figure.caption}</figcaption
                  >
                {/if}
              </figure>
            {/if}
            {#if section.callout}
              <blockquote class="article-callout t-lead">{@render richText(section.callout)}</blockquote>
            {/if}
          </section>
        {/each}

        {#if sources.length}
          <footer class="article-sources meta-box" aria-labelledby="article-sources-heading">
            <div>
              <h2 class="t-micro" id="article-sources-heading">(แหล่งข้อมูล · Sources)</h2>
              <ol class="article-sources-list">
                {#each sources as source, i}
                  {@const n = i + 1}
                  <li class="article-sources-item t-small" id={footnoteId(n)}>
                    <a class="article-fn-back" href="#{footnoteRefId(n)}"
                      ><span class="article-fn-back-arrow" aria-hidden="true">↑</span>{n}</a
                    >
                    <span class="article-sources-text">{source}</span>
                  </li>
                {/each}
              </ol>
            </div>
          </footer>
        {/if}
      </article>
    </div>
  </div>
</section>

<dialog
  class="studio-dialog visual-note-lightbox"
  bind:this={dialogEl}
  aria-label={activeGraphic ? activeGraphic.alt : 'ขยายอินโฟกราฟิก'}
  onclick={onDialogClick}
  onclose={releaseGraphic}
>
  {#if activeGraphic}
    <div class="visual-note-lightbox-bar">
      <p class="visual-note-lightbox-kicker">
        {activeGraphic.caption ?? 'อินโฟกราฟิก'}
      </p>
      <button
        type="button"
        class="visual-note-lightbox-close t-micro"
        bind:this={closeBtn}
        onclick={closeGraphic}
      >
        (Close)
      </button>
    </div>
    <img class="visual-note-lightbox-img" src={activeGraphic.src} alt={activeGraphic.alt} />
  {/if}
</dialog>

<style>
  .article-reading.is-preview {
    padding-block: 0;
    pointer-events: auto;
  }

  .article-reading.is-preview :global(.article-banner),
  .article-reading.is-preview :global(.article-layout) {
    max-width: none;
  }

  .preview-kicker {
    opacity: 0.55;
    display: inline-block;
    margin-bottom: 8px;
  }
</style>
