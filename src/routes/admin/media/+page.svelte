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

  let dragOver = $state(false);
  let broken = $state<Record<string, boolean>>({});

  async function removeItem(item: MediaItem) {
    const name = item.key.replace(/^articles\//, '');
    if (!confirm(`ลบไฟล์ ${name} ออกจากคลังถาวร? บทความที่ใช้รูปนี้จะแสดงรูปไม่ได้`)) return;
    try {
      const res = await fetch(`/api/admin/media?key=${encodeURIComponent(item.key)}`, { method: 'DELETE' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'ลบไม่สำเร็จ');
      items = items.filter((i) => i.key !== item.key);
      message = 'ลบไฟล์แล้ว';
    } catch (err) {
      message = err instanceof Error ? err.message : 'ลบไม่สำเร็จ';
    }
  }
  let copied = $state('');

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(new URL(url, location.origin).href);
      copied = url;
      setTimeout(() => (copied = ''), 1500);
    } catch {
      message = 'คัดลอกไม่สำเร็จ';
    }
  }

  async function onUpload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    await uploadOne(input.files?.[0]);
    input.value = '';
  }

  async function onDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    for (const file of Array.from(event.dataTransfer?.files ?? [])) {
      if (file.type.startsWith('image/')) await uploadOne(file);
    }
  }

  async function uploadOne(file: File | undefined) {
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

<section
  class="page"
  class:is-drag={dragOver}
  aria-label="คลังรูป"
  ondragover={(e) => {
    e.preventDefault();
    dragOver = true;
  }}
  ondragleave={(e) => {
    if (e.currentTarget === e.target) dragOver = false;
  }}
  ondrop={onDrop}
>
  <header class="head">
    <div>
      <h1>คลังรูป</h1>
      <p class="a-mute sub">
        {items.length} ไฟล์
        {#if filtered.length !== items.length}
          · แสดง {filtered.length}
        {/if}
        · ลากรูปมาวางที่หน้านี้เพื่ออัปโหลด
      </p>
    </div>
    <label class="a-btn is-primary a-file">
      {uploading ? 'กำลังอัปโหลด…' : '＋ อัปโหลดรูป'}
      <input type="file" accept="image/*" disabled={uploading} onchange={onUpload} />
    </label>
  </header>

  {#if message}
    <p class="status" aria-live="polite">{message}</p>
  {/if}

  <label class="search">
    <span class="sr-only">ค้นหา</span>
    <input class="a-input" type="search" placeholder="ค้นหาชื่อไฟล์" bind:value={query} />
  </label>

  {#if loading}
    <ul class="grid" aria-hidden="true">
      {#each Array(8) as _}
        <li class="card skeleton"><div class="thumb"></div></li>
      {/each}
    </ul>
  {:else if filtered.length === 0}
    <div class="empty a-card">
      <p class="empty-title">{items.length ? 'ไม่พบไฟล์ที่ค้นหา' : 'ยังไม่มีรูปในคลัง'}</p>
      <p class="a-mute">อัปโหลดจากปุ่มด้านบน หรือจากหน้าเขียนบทความ</p>
    </div>
  {:else}
    <ul class="grid">
      {#each filtered as item (item.key)}
        <li class="card a-card">
          <a class="thumb" href={item.url} target="_blank" rel="noopener" title="เปิดรูปเต็ม">
            {#if broken[item.key]}
              <span class="broken">ไฟล์เสีย เปิดเป็นรูปไม่ได้</span>
            {:else}
              <img src={item.url} alt="" loading="lazy" onerror={() => (broken[item.key] = true)} />
            {/if}
          </a>
          <div class="info">
            <span class="key" title={item.key}>{item.key.replace(/^articles\//, '')}</span>
            <span class="dim">
              {formatBytes(item.size)}{#if item.uploaded} · {item.uploaded.slice(0, 10)}{/if}
            </span>
            <div class="actions">
              <button type="button" class="a-btn is-sm" onclick={() => copyUrl(item.url)}>
                {copied === item.url ? 'คัดลอกแล้ว ✓' : 'คัดลอกลิงก์'}
              </button>
              <button type="button" class="a-btn is-sm is-quiet is-danger" onclick={() => removeItem(item)}>ลบ</button>
            </div>
          </div>
        </li>
      {/each}
    </ul>
  {/if}

  {#if dragOver}
    <div class="drop-overlay" aria-hidden="true"><span>วางรูปเพื่ออัปโหลด</span></div>
  {/if}
</section>

<style>
  .page {
    position: relative;
    display: grid;
    gap: 18px;
    max-width: 1200px;
    min-height: 100vh;
    align-content: start;
    margin: 0 auto;
    padding: 36px clamp(16px, 4vw, 48px) 80px;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    flex-wrap: wrap;
  }

  h1 {
    font-size: clamp(1.5rem, 1.2rem + 1vw, 1.875rem);
    font-weight: 600;
    line-height: 1.4;
  }

  .sub {
    font-size: 0.875rem;
  }

  .status {
    font-size: 0.875rem;
    color: var(--a-accent-text);
  }

  .search .a-input {
    max-width: 420px;
  }

  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px;
  }

  .card {
    display: grid;
    overflow: hidden;
  }

  .thumb {
    display: block;
    aspect-ratio: 4 / 3;
    background: var(--a-sunken);
    overflow: hidden;
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.25s ease;
  }

  .thumb:hover img {
    transform: scale(1.03);
  }

  .info {
    display: grid;
    gap: 2px;
    padding: 10px 12px 12px;
    font-size: 0.8125rem;
  }

  .key {
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dim {
    color: var(--a-faint);
    font-size: 0.75rem;
  }

  .actions {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    margin-top: 8px;
  }

  .thumb:has(.broken) {
    display: grid;
    place-items: center;
  }

  .broken {
    padding: 12px;
    font-size: 0.75rem;
    color: var(--a-danger);
    text-align: center;
  }

  .skeleton .thumb {
    animation: pulse 1.2s ease-in-out infinite alternate;
  }

  @keyframes pulse {
    from {
      opacity: 0.5;
    }
    to {
      opacity: 1;
    }
  }

  .empty {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 56px 24px;
    text-align: center;
  }

  .empty-title {
    font-weight: 600;
  }

  .drop-overlay {
    position: fixed;
    inset: 16px;
    z-index: 60;
    display: grid;
    place-items: center;
    border: 2px dashed var(--a-accent);
    background: color-mix(in srgb, var(--a-bg) 85%, transparent);
    pointer-events: none;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--a-accent-text);
  }
</style>
