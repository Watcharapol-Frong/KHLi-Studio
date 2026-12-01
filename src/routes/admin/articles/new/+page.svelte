<script lang="ts">
  import ArticleEditor from '$lib/components/admin/ArticleEditor.svelte';
</script>

<section>
  <h1 class="sr-only">สร้างบทความ</h1>
  <ArticleEditor mode="create" />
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
