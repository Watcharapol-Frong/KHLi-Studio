<script lang="ts">
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();
</script>

<div class="admin-shell" data-surface="paper">
  <header class="admin-top">
    <a class="t-micro" href="/admin">KHLi Admin</a>
    <span class="t-micro admin-email">{data.adminEmail}</span>
    <a class="t-micro" href="/">← กลับเว็บ</a>
  </header>
  {@render children()}
</div>

<style>
  .admin-shell {
    min-height: 100vh;
    padding: 24px 20px 64px;
    max-width: 960px;
    margin: 0 auto;
  }
  .admin-top {
    display: flex;
    gap: 16px;
    align-items: center;
    margin-bottom: 32px;
    padding-bottom: 12px;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 15%, transparent);
  }
  .admin-email {
    margin-left: auto;
    opacity: 0.7;
  }
</style>
