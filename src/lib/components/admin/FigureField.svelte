<script lang="ts">
  import MediaPicker from './MediaPicker.svelte';
  import type { ArticleFigure } from '$lib/data/articles';

  let {
    figure = $bindable(),
    uploadKey,
    uploadingKey = null,
    onUpload,
    onChange,
    compact = false,
    stacked = false,
    showCaption = true
  }: {
    figure: ArticleFigure;
    uploadKey: string;
    uploadingKey?: string | null;
    onUpload: (key: string, file: File | undefined, apply: (url: string) => void) => Promise<void>;
    onChange?: () => void;
    compact?: boolean;
    stacked?: boolean;
    showCaption?: boolean;
  } = $props();

  let pickerOpen = $state(false);
  let dragOver = $state(false);

  function touch() {
    onChange?.();
  }

  function apply(url: string) {
    figure.src = url;
    touch();
  }
</script>

<div class="fig" class:compact class:stacked>
  <div
    class="preview"
    class:is-drag={dragOver}
    role="group"
    aria-label="รูป"
    ondragover={(e) => {
      e.preventDefault();
      dragOver = true;
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={(e) => {
      e.preventDefault();
      dragOver = false;
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) void onUpload(uploadKey, file, apply);
    }}
  >
    {#if uploadingKey === uploadKey}
      <span class="hint">กำลังอัปโหลด…</span>
    {:else if figure.src}
      <img src={figure.src} alt="" />
    {:else}
      <span class="hint">ลากรูปมาวาง</span>
    {/if}
  </div>

  <div class="fields">
    <div class="btns">
      <label class="a-btn is-sm a-file">
        {figure.src ? 'เปลี่ยนรูป' : 'อัปโหลด'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
          disabled={uploadingKey !== null}
          onchange={(e) => {
            const input = e.currentTarget;
            void onUpload(uploadKey, input.files?.[0], apply).finally(() => {
              input.value = '';
            });
          }}
        />
      </label>
      <button type="button" class="a-btn is-sm" onclick={() => (pickerOpen = true)}>เลือกจากคลัง</button>
    </div>
    <input
      class="a-input"
      bind:value={figure.alt}
      oninput={touch}
      placeholder="คำอธิบายภาพ (alt)"
      aria-label="คำอธิบายภาพ"
    />
    {#if showCaption}
      <input
        class="a-input"
        bind:value={figure.caption}
        oninput={touch}
        placeholder="คำบรรยายใต้ภาพ (ไม่บังคับ)"
        aria-label="คำบรรยายใต้ภาพ"
      />
    {/if}
    <details class="url">
      <summary>วาง URL รูปเอง</summary>
      <input class="a-input" bind:value={figure.src} oninput={touch} placeholder="https://…" aria-label="URL รูป" />
    </details>
  </div>
</div>

<MediaPicker bind:open={pickerOpen} onSelect={apply} />

<style>
  .fig {
    display: grid;
    grid-template-columns: 180px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
  }

  .fig.compact {
    grid-template-columns: 132px minmax(0, 1fr);
  }

  .fig.stacked {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .preview {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border: 1.5px dashed var(--a-line-strong);
    background: var(--a-sunken);
    transition: border-color 0.12s ease, background-color 0.12s ease;
  }

  .stacked .preview {
    aspect-ratio: 16 / 10;
  }

  .preview.is-drag {
    border-color: var(--a-accent);
    background: var(--a-accent-soft);
  }

  .preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .hint {
    font-size: 0.8125rem;
    color: var(--a-faint);
  }

  .fields {
    display: grid;
    gap: 8px;
  }

  .btns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .fields .a-input {
    min-height: 36px;
    padding: 6px 10px;
    font-size: 0.875rem;
  }

  .url summary {
    font-size: 0.75rem;
    color: var(--a-faint);
    cursor: pointer;
    width: fit-content;
  }

  .url[open] summary {
    margin-bottom: 6px;
  }

  @media (max-width: 640px) {
    .fig,
    .fig.compact {
      grid-template-columns: 1fr;
    }
  }
</style>
