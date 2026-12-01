<script lang="ts">
  import { onMount } from 'svelte';

  type MediaItem = {
    key: string;
    url: string;
    size: number;
    uploaded: string | null;
  };

  let items = $state<MediaItem[]>([]);
  let loading = $state(true);
  let uploading = $state(false);
  let message = $state('');
  let query = $state('');

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.key.toLowerCase().includes(q) || item.url.toLowerCase().includes(q));
  });

  async function loadMedia() {
    loading = true;
    message = '';
    try {
      const res = await fetch('/api/admin/media');
      const data = (await res.json()) as { items?: MediaItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'โหลดคลังรูปไม่สำเร็จ');
      items = data.items ?? [];
    } catch (err) {
      message = err instanceof Error ? err.message : 'โหลดคลังรูปไม่สำเร็จ';
      items = [];
    } finally {
      loading = false;
    }
  }

  async function onUpload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    uploading = true;
    message = '';
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'อัปโหลดไม่สำเร็จ');
      message = 'อัปโหลดแล้ว';
      await loadMedia();
    } catch (err) {
      message = err instanceof Error ? err.message : 'อัปโหลดไม่สำเร็จ';
    } finally {
      uploading = false;
      input.value = '';
    }
  }

  function formatBytes(n: number) {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  onMount(() => {
    void loadMedia();
  });
</script>

<section class="media-page">
  <div class="head">
    <div>
      <h1 class="t-h2">Media</h1>
      <p class="t-micro meta">
        คลังรูปบน R2 · {items.length} ไฟล์
        {#if filtered.length !== items.length}
          · แสดง {filtered.length}
        {/if}
      </p>
    </div>
    <label class="upload-btn btn-text t-small">
      {uploading ? '(กำลังอัปโหลด…)' : '(+ อัปโหลดรูป)'}
      <input type="file" accept="image/*" disabled={uploading} onchange={onUpload} />
    </label>
  </div>

  {#if message}
    <p class="t-micro status" aria-live="polite">{message}</p>
  {/if}

  <label class="search">
    <span class="t-micro sr-only">ค้นหา</span>
    <input class="text-input" type="search" placeholder="ค้นหาชื่อไฟล์" bind:value={query} />
  </label>

  {#if loading}
    <p class="t-body">กำลังโหลด…</p>
  {:else if filtered.length === 0}
    <div class="empty">
      <p class="t-body">ยังไม่มีไฟล์ในคลัง</p>
      <p class="t-micro meta">อัปโหลดรูป หรือใช้ปุ่มอัปโหลดใน editor</p>
    </div>
  {:else}
    <ul class="grid-list">
      {#each filtered as item (item.key)}
        <li>
          <a class="card" href={item.url} target="_blank" rel="noopener">
            <div class="thumb">
              <img src={item.url} alt="" loading="lazy" />
            </div>
            <div class="meta-block">
              <span class="t-micro key">{item.key.replace(/^articles\//, '')}</span>
              <span class="t-micro dim">
                {formatBytes(item.size)}
                {#if item.uploaded}
                  · {item.uploaded.slice(0, 10)}
                {/if}
              </span>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .media-page {
    display: grid;
    gap: 16px;
    padding-top: 24px;
  }

  .head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: flex-start;
  }

  .upload-btn {
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }

  .upload-btn input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  .meta {
    opacity: 0.65;
  }

  .status {
    opacity: 0.75;
  }

  .search input {
    width: 100%;
    max-width: 420px;
  }

  .grid-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }

  .card {
    display: grid;
    gap: 8px;
    text-decoration: none;
    color: inherit;
  }

  .thumb {
    aspect-ratio: 1;
    border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
    background: color-mix(in srgb, var(--ink) 4%, transparent);
    overflow: hidden;
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .meta-block {
    display: grid;
    gap: 2px;
  }

  .key {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dim {
    opacity: 0.55;
  }

  .empty {
    display: grid;
    gap: 8px;
    padding: 24px 0;
  }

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
