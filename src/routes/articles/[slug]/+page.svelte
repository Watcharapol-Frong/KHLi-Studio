<script lang="ts">
  import { SITE_META } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import ArticleView from '$lib/components/articles/ArticleView.svelte';
  import { chipStyle } from '$lib/data/badgeColors';
  import { thaiDate, thaiReadTime } from '$lib/utils/articleFormat';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const article = $derived(data.article);
</script>

<Seo
  title="{article.title}{SITE_META.siteTitleSuffix}"
  description={article.summary || article.subtitle}
  type="article"
  image={article.cardImage || article.coverImage || undefined}
  imageAlt={article.coverAlt || article.title}
/>

<ArticleView {article} />

{#if data.related.length}
  <section class="sec article-more" data-surface="sodium" data-pager="More articles">
    <div class="grid">
      <p class="col-1-3 t-micro">(อ่านต่อ)</p>
      <div class="col-5-12">
        <h2 class="t-h2">บทความที่เกี่ยวข้อง</h2>
        <div class="article-more-cards">
          {#each data.related as rel (rel.slug)}
            {@const img = rel.cardImage || rel.coverImage}
            <a class="article-more-card" href="/articles/{rel.slug}">
              <div class="article-more-thumb" style={chipStyle(rel.categoryColor)}>
                {#if img}<img src={img} alt="" loading="lazy" decoding="async" />{/if}
              </div>
              <span class="tax-chip t-micro" style={chipStyle(rel.categoryColor)}>{rel.category}</span>
              <span class="t-body article-more-title">{rel.title}</span>
              <span class="t-micro tnum article-more-meta">
                {thaiDate(rel.publishedAt)}{#if rel.readTime} · {thaiReadTime(rel.readTime)}{/if}
              </span>
            </a>
          {/each}
        </div>
        <a class="btn-text t-small u-anim article-more-all" href="/articles">(ดูบทความทั้งหมด →)</a>
      </div>
    </div>
  </section>
{/if}
