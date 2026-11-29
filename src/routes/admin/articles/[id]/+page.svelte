<script lang="ts">
  import ArticleEditor from '$lib/components/admin/ArticleEditor.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<section>
  <h1 class="t-h2" style="margin-bottom: 20px;">แก้ไขบทความ</h1>
  <ArticleEditor mode="edit" article={data.article} />
</section>
