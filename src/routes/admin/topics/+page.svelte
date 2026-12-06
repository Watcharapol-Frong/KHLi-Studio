<script lang="ts">
  import TaxonomyManager from '$lib/components/admin/TaxonomyManager.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<TaxonomyManager kind="category" initial={data.taxonomy.categories} />
