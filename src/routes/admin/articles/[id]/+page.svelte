<script lang="ts">
  import ArticleEditor from '$lib/components/admin/ArticleEditor.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<section>
  <h1 class="sr-only">แก้ไขบทความ</h1>
  {#key data.article.id}
    <ArticleEditor mode="edit" article={data.article} />
  {/key}
</section>

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }
</style>
