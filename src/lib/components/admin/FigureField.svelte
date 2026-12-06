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
    showCaption = true
  }: {
    figure: ArticleFigure;
    uploadKey: string;
    uploadingKey?: string | null;
    onUpload: (key: string, file: File | undefined, apply: (url: string) => void) => Promise<void>;
    onChange?: () => void;
    compact?: boolean;
    showCaption?: boolean;
  } = $props();

  let pickerOpen = $state(false);

  function touch() {
    onChange?.();
  }
</script>

<div class="media-row" class:compact>
  <div class="media-preview" class:sm={compact}>
    {#if figure.src}
      <img src={figure.src} alt="" />
    {:else}
      <span class="t-micro">ยังไม่มีรูป</span>
    {/if}
  </div>
  <div class="media-fields">
    <label>
      <span class="t-micro">URL รูป</span>
      <input
        class="text-input"
        bind:value={figure.src}
        oninput={touch}
      />
    </label>
    <div class="file-row">
      <label class="file-btn ghost t-micro">
        {uploadingKey === uploadKey ? 'กำลังอัปโหลด…' : 'อัปโหลด'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
          disabled={uploadingKey !== null}
          onchange={(e) => {
            const input = e.currentTarget;
            void onUpload(uploadKey, input.files?.[0], (url) => {
              figure.src = url;
              touch();
            }).finally(() => {
              input.value = '';
            });
          }}
        />
      </label>
      <button type="button" class="ghost t-micro" onclick={() => (pickerOpen = true)}>
        จากคลัง
      </button>
    </div>
    <label>
      <span class="t-micro">คำอธิบายภาพ</span>
      <input class="text-input" bind:value={figure.alt} oninput={touch} />
    </label>
    {#if showCaption}
      <label>
        <span class="t-micro">คำบรรยาย</span>
        <input class="text-input" bind:value={figure.caption} oninput={touch} />
      </label>
    {/if}
  </div>
</div>

<MediaPicker
  bind:open={pickerOpen}
  onSelect={(url) => {
    figure.src = url;
    touch();
  }}
/>

<style>
  .media-row {
    display: grid;
    grid-template-columns: 160px 1fr;
    gap: 14px;
    align-items: start;
  }

  .media-row.compact {
    grid-template-columns: 120px 1fr;
  }

  .media-preview {
    aspect-ratio: 4 / 3;
    border: 1px dashed color-mix(in srgb, var(--ink) 25%, transparent);
    display: grid;
    place-items: center;
    overflow: hidden;
    background: color-mix(in srgb, var(--ink) 3%, transparent);
  }

  .media-preview.sm {
    aspect-ratio: 1;
  }

  .media-preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .media-fields {
    display: grid;
    gap: 10px;
  }

  label {
    display: grid;
    gap: 6px;
  }

  .file-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }

  .ghost {
    appearance: none;
    border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
    background: transparent;
    color: inherit;
    padding: 6px 10px;
    cursor: pointer;
    line-height: 1.2;
  }

  .file-btn {
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }

  .file-btn input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  @media (max-width: 720px) {
    .media-row,
    .media-row.compact {
      grid-template-columns: 1fr;
    }
  }
</style>
