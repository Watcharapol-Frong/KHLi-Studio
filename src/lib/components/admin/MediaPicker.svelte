<script lang="ts">
  type MediaItem = {
    key: string;
    url: string;
    size: number;
    uploaded: string | null;
  };

  let {
    open = $bindable(false),
    onSelect
  }: {
    open?: boolean;
    onSelect: (url: string) => void;
  } = $props();

  let items = $state<MediaItem[]>([]);
  let loading = $state(false);
  let error = $state('');
  let query = $state('');
  let dialogEl: HTMLDialogElement | undefined = $state();

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.key.toLowerCase().includes(q));
  });

  async function loadMedia() {
    loading = true;
    error = '';
    try {
      const res = await fetch('/api/admin/media');
      const data = (await res.json()) as { items?: MediaItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || 'โหลดคลังรูปไม่สำเร็จ');
      items = data.items ?? [];
    } catch (err) {
      error = err instanceof Error ? err.message : 'โหลดคลังรูปไม่สำเร็จ';
      items = [];
    } finally {
      loading = false;
    }
  }

  function close() {
    open = false;
    if (dialogEl?.open) dialogEl.close();
  }

  function choose(url: string) {
    onSelect(url);
    close();
  }

  function onDialogClick(event: MouseEvent) {
    if (!dialogEl) return;
    const rect = dialogEl.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) close();
  }

  $effect(() => {
    if (!open) return;
    void loadMedia();
    queueMicrotask(() => {
      if (dialogEl && typeof dialogEl.showModal === 'function' && !dialogEl.open) {
        dialogEl.showModal();
      }
    });
  });
</script>

{#if open}
  <dialog
    class="picker-dialog"
    bind:this={dialogEl}
    aria-label="เลือกจากคลังรูป"
    onclick={onDialogClick}
    onclose={() => {
      open = false;
    }}
  >
    <div class="picker-bar">
      <p class="t-micro">เลือกจากคลังรูป</p>
      <button type="button" class="btn-text t-micro" onclick={close}>(ปิด)</button>
    </div>

    <label class="search">
      <span class="t-micro sr-only">ค้นหา</span>
      <input class="text-input" type="search" placeholder="ค้นหาชื่อไฟล์" bind:value={query} />
    </label>

    {#if loading}
      <p class="t-micro">กำลังโหลด…</p>
    {:else if error}
      <p class="t-micro error">{error}</p>
    {:else if filtered.length === 0}
      <p class="t-micro">ไม่พบไฟล์</p>
    {:else}
      <ul class="grid">
        {#each filtered as item (item.key)}
          <li>
            <button type="button" class="tile" onclick={() => choose(item.url)}>
              <img src={item.url} alt="" loading="lazy" />
              <span class="t-micro name">{item.key.replace(/^articles\//, '')}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </dialog>
{/if}

<style>
  .picker-dialog {
    width: min(720px, calc(100vw - 32px));
    max-height: min(80vh, 720px);
    border: 1px solid var(--ink);
    padding: 16px;
    background: var(--paper);
    color: var(--ink);
  }

  .picker-dialog::backdrop {
    background: color-mix(in srgb, var(--ink) 45%, transparent);
  }

  .picker-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }

  .search {
    display: block;
    margin-bottom: 12px;
  }

  .search input {
    width: 100%;
  }

  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 10px;
    overflow: auto;
    max-height: 55vh;
  }

  .tile {
    display: grid;
    gap: 6px;
    width: 100%;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent);
    background: transparent;
    color: inherit;
    cursor: pointer;
    text-align: left;
  }

  .tile:hover {
    border-color: var(--ink);
  }

  .tile img {
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    display: block;
  }

  .name {
    padding: 0 6px 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0.7;
  }

  .error {
    color: #b00020;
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
