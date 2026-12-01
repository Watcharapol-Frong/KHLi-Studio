<script lang="ts">
  import { page } from '$app/state';
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();

  const path = $derived(page.url.pathname);
  const onArticles = $derived(path === '/admin' || path.startsWith('/admin/articles'));
  const onMedia = $derived(path.startsWith('/admin/media'));
</script>

<div class="admin-shell" data-surface="paper">
  <header class="admin-top">
    <div class="admin-brand">
      <a class="t-small brand-link" href="/admin">KHLi Admin</a>
    </div>

    <nav class="admin-nav" aria-label="Admin">
      <a class="t-micro nav-item" class:is-active={onArticles} href="/admin">Articles</a>
      <a class="t-micro nav-item" class:is-active={onMedia} href="/admin/media">Media</a>
    </nav>

    <span class="t-micro admin-email">{data.adminEmail}</span>
    <a class="t-micro site-link" href="/">← กลับเว็บ</a>
  </header>

  <main class="admin-main">
    {@render children()}
  </main>
</div>

<style>
  .admin-shell {
    min-height: 100vh;
    min-height: 100dvh;
    background: var(--paper);
    color: var(--ink);
  }

  :global(body:has(.admin-shell)) {
    background: var(--paper);
    padding-top: 0;
  }

  .admin-top {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 20px;
    align-items: center;
    padding: 14px var(--margin);
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 15%, transparent);
    position: sticky;
    top: 0;
    z-index: 20;
    background: color-mix(in srgb, var(--paper) 94%, transparent);
    backdrop-filter: blur(8px);
  }

  .admin-brand {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }

  .brand-link {
    font-weight: 600;
    text-decoration: none;
    color: inherit;
    letter-spacing: 0.01em;
  }

  .admin-nav {
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .nav-item {
    text-decoration: none;
    color: inherit;
    opacity: 0.55;
    padding: 6px 10px;
    border-bottom: 2px solid transparent;
  }

  .nav-item:hover {
    opacity: 0.85;
  }

  .nav-item.is-active {
    opacity: 1;
    border-bottom-color: var(--ink);
  }

  .admin-email {
    margin-left: auto;
    opacity: 0.65;
  }

  .site-link {
    text-decoration: none;
    color: inherit;
    opacity: 0.7;
  }

  .site-link:hover {
    opacity: 1;
  }

  .admin-main {
    padding: 0 var(--margin) 64px;
    width: 100%;
    max-width: 1480px;
    margin: 0 auto;
  }

  @media (max-width: 640px) {
    .admin-email {
      margin-left: 0;
      width: 100%;
      order: 3;
    }
    .site-link {
      margin-left: auto;
    }
  }
</style>
