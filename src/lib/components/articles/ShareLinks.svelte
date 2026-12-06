<script lang="ts">
  import { page } from '$app/state';

  let { title, label = '(แชร์บทความ)' }: { title: string; label?: string } = $props();

  const url = $derived(page.url.origin + page.url.pathname);
  const enc = $derived(encodeURIComponent(url));
  const links = $derived([
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc}` },
    { name: 'X', href: `https://x.com/intent/post?url=${enc}&text=${encodeURIComponent(title)}` },
    { name: 'LINE', href: `https://social-plugins.line.me/lineit/share?url=${enc}` }
  ]);

  let copied = $state(false);
  let canNativeShare = $state(false);

  $effect(() => {
    canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      window.prompt('คัดลอกลิงก์นี้', url);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      /* user cancelled */
    }
  }
</script>

<div class="share">
  <p class="t-micro share-label">{label}</p>
  <div class="share-row">
    {#if canNativeShare}
      <button type="button" class="share-btn t-micro" onclick={nativeShare}>แชร์…</button>
    {/if}
    <button type="button" class="share-btn t-micro" onclick={copy} aria-live="polite">
      {copied ? 'คัดลอกแล้ว ✓' : 'คัดลอกลิงก์'}
    </button>
    {#each links as l (l.name)}
      <a class="share-btn t-micro" href={l.href} target="_blank" rel="noopener noreferrer">{l.name}</a>
    {/each}
  </div>
</div>

<style>
  .share-label {
    margin-bottom: 8px;
  }

  .share-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .share-btn {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0 10px;
    border: 1px solid color-mix(in srgb, var(--fg) 28%, transparent);
    background: transparent;
    color: inherit;
    text-decoration: none;
    cursor: pointer;
    font: inherit;
  }

  .share-btn:hover,
  .share-btn:focus-visible {
    border-color: var(--fg);
    background: color-mix(in srgb, var(--fg) 8%, transparent);
    outline: none;
  }
</style>
