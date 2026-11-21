<script lang="ts">
  import { SITE_META, memberById, topicById } from '$lib/data/site';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const article = $derived(data.article);
  const topic = $derived(topicById(article.topic));
  const authors = $derived(article.authorIds.map((id) => memberById(id)));
</script>

<svelte:head>
  <title>{article.title}{SITE_META.siteTitleSuffix}</title>
  <meta name="description" content={article.subtitle} />
  <meta property="og:title" content="{article.title}{SITE_META.siteTitleSuffix}" />
  <meta property="og:description" content={article.subtitle} />
  <meta property="og:type" content="article" />
</svelte:head>

<section class="sub-sec" data-surface="paper" data-pager="Article">
  <div class="grid">
    <div class="col-1-3">
      <a class="btn-text t-micro u-anim" href="/articles">(← All articles)</a>
    </div>
    <div class="col-5-12">
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px;">
        <span class="track-chip track-chip-{article.topic}">{topic.label}</span>
        <span class="t-micro">{article.category}</span>
        <span class="t-micro tnum">{article.publishedAt} · {article.readTime}</span>
      </div>
      <h1 class="t-h1" tabindex="-1">{article.title}</h1>
      <p class="t-lead" style="margin-top:20px;">{article.subtitle}</p>
      <p class="t-micro" style="margin-top:20px;">
        By {authors.map((a) => `${a.name} (${a.role})`).join(' & ')}
      </p>
    </div>
  </div>

  <div class="grid" style="margin-top:56px;">
    <aside class="col-1-3">
      <p class="t-micro">(Summary)</p>
      <p class="t-small" style="margin-top:12px;">{article.summary}</p>
    </aside>

    <article class="col-5-12 article-prose">
      {#each article.sections as section}
        <section>
          <h2 class="t-h2 article-section-head">{section.heading}</h2>
          <div class="article-section-body">
            {#each section.paragraphs as p}
              <p class="t-body">{p}</p>
            {/each}
          </div>
          {#if section.callout}
            <blockquote class="article-callout t-lead">{section.callout}</blockquote>
          {/if}
        </section>
      {/each}
    </article>
  </div>
</section>

<section class="sec" data-surface="sodium" data-pager="More articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(More articles)</p>
    <div class="col-5-12">
      <h2 class="t-h2">Keep reading</h2>
      <div class="day-session-list" style="margin-top:24px;">
        {#each data.related as rel (rel.slug)}
          {@const tp = topicById(rel.topic)}
          <a class="day-session-row" href="/articles/{rel.slug}" data-track={rel.topic}>
            <div class="t-micro tnum">{rel.publishedAt} · {rel.category} · {rel.readTime}</div>
            <div class="t-lead day-session-title">{rel.title}</div>
            <div class="t-micro day-session-meta">
              <span>{rel.subtitle}</span>
              <span class="track-chip track-chip-{rel.topic}">{tp.label}</span>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </div>
</section>
