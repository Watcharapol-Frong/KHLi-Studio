<script lang="ts">
  import { SITE_META } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import ArticleView from '$lib/components/articles/ArticleView.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const article = $derived(data.article);
</script>

<Seo
  title="{article.title}{SITE_META.siteTitleSuffix}"
  description={article.subtitle}
  type="article"
/>

<ArticleView {article} />

<section class="sec article-more" data-surface="sodium" data-pager="More articles">
  <div class="grid">
    <p class="col-1-3 t-micro">(More articles)</p>
    <div class="col-5-12">
      <h2 class="t-h2">อ่านบทความอื่นต่อ</h2>
      <div class="article-more-list">
        {#each data.related as rel (rel.slug)}
          <a class="article-more-row" href="/articles/{rel.slug}">
            <time class="t-micro tnum" datetime={rel.publishedAt}>{rel.publishedAt}</time>
            <span class="t-body article-more-title">{rel.title}</span>
          </a>
        {/each}
      </div>
    </div>
  </div>
</section>
