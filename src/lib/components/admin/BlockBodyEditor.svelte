<script lang="ts">
  import type { ArticleSection } from '$lib/data/articles';
  import FigureField from './FigureField.svelte';
  import {
    SLASH_ITEMS,
    type Block,
    type BlockType,
    blocksToSections,
    createBlock,
    sectionsToBlocks
  } from './blocks';

  let {
    sections = $bindable(),
    uploadingKey = null,
    onUpload
  }: {
    sections: ArticleSection[];
    uploadingKey?: string | null;
    onUpload: (key: string, file: File | undefined, apply: (url: string) => void) => Promise<void>;
  } = $props();

  // svelte-ignore state_referenced_locally
  const initialBlocks = sectionsToBlocks(sections);
  let blocks = $state<Block[]>(initialBlocks);
  let focusedId = $state<string | null>(initialBlocks[0]?.id ?? null);
  let slashFor = $state<string | null>(null);
  let slashQuery = $state('');
  let hoverId = $state<string | null>(null);

  const fieldEls = new Map<string, HTMLTextAreaElement | HTMLInputElement>();

  const slashFiltered = $derived(
    SLASH_ITEMS.filter((item) => {
      const q = slashQuery.trim().toLowerCase();
      if (!q) return true;
      return item.label.toLowerCase().includes(q) || item.type.includes(q);
    })
  );

  function syncOut() {
    sections = blocksToSections(blocks);
  }

  function focusBlock(id: string, caretEnd = false) {
    focusedId = id;
    queueMicrotask(() => {
      const el = fieldEls.get(id);
      if (!el) return;
      el.focus();
      if (caretEnd && 'setSelectionRange' in el) {
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
  }

  function insertAt(index: number, type: BlockType): string {
    const block = createBlock(type);
    blocks = [...blocks.slice(0, index), block, ...blocks.slice(index)];
    syncOut();
    return block.id;
  }

  function insertAfter(id: string, type: BlockType = 'paragraph') {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const newId = insertAt(index + 1, type);
    focusBlock(newId);
  }

  function replaceBlock(id: string, type: BlockType) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const next = createBlock(type);
    blocks = [...blocks.slice(0, index), next, ...blocks.slice(index + 1)];
    slashFor = null;
    slashQuery = '';
    syncOut();
    focusBlock(next.id);
  }

  function removeBlock(id: string) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    if (blocks.length <= 1) {
      blocks = [createBlock('paragraph')];
      syncOut();
      focusBlock(blocks[0].id);
      return;
    }
    blocks = blocks.filter((b) => b.id !== id);
    syncOut();
    const next = blocks[Math.max(0, index - 1)] ?? blocks[0];
    focusBlock(next.id, true);
  }

  function moveBlock(id: string, delta: number) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const next = index + delta;
    if (next < 0 || next >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    blocks = copy;
    syncOut();
    focusBlock(id);
  }

  function onTextInput(id: string, value: string) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const block = blocks[index];
    if (block.type === 'figure') return;

    if (value.startsWith('/') && value.indexOf('\n') === -1) {
      slashFor = id;
      slashQuery = value.slice(1);
    } else if (slashFor === id) {
      slashFor = null;
      slashQuery = '';
    }

    blocks[index] = { ...block, text: value };
    blocks = [...blocks];
    syncOut();
  }

  function onKeydown(event: KeyboardEvent, id: string) {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const block = blocks[index];

    if (slashFor === id) {
      if (event.key === 'Escape') {
        event.preventDefault();
        slashFor = null;
        slashQuery = '';
        return;
      }
      if (event.key === 'Enter' && slashFiltered[0]) {
        event.preventDefault();
        replaceBlock(id, slashFiltered[0].type);
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        return;
      }
    }

    if (event.key === 'Enter' && !event.shiftKey && block.type !== 'figure') {
      event.preventDefault();
      if (block.type === 'heading') {
        insertAfter(id, 'paragraph');
      } else {
        insertAfter(id, 'paragraph');
      }
      return;
    }

    if (event.key === 'Backspace' && block.type !== 'figure') {
      const el = event.currentTarget as HTMLTextAreaElement | HTMLInputElement;
      if (el.selectionStart === 0 && el.selectionEnd === 0 && block.text === '') {
        event.preventDefault();
        removeBlock(id);
      }
    }
  }

  function autosize(el: HTMLTextAreaElement) {
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 28)}px`;
  }

  function registerField(id: string, el: HTMLTextAreaElement | HTMLInputElement | null) {
    if (el) {
      fieldEls.set(id, el);
      if (el instanceof HTMLTextAreaElement) autosize(el);
    } else {
      fieldEls.delete(id);
    }
  }

  function fieldAction(node: HTMLTextAreaElement | HTMLInputElement, id: string) {
    registerField(id, node);
    return {
      destroy() {
        registerField(id, null);
      }
    };
  }

  function placeholderFor(type: BlockType): string {
    if (type === 'heading') return 'หัวข้อ หรือพิมพ์ /';
    if (type === 'callout') return 'Callout หรือพิมพ์ /';
    return 'พิมพ์ข้อความ หรือ / เพื่อเลือกบล็อก';
  }

  function onFigureChange() {
    blocks = [...blocks];
    syncOut();
  }
</script>

<div class="doc">
  <p class="t-micro hint">
    พิมพ์ <kbd>/</kbd> เพื่อเพิ่มบล็อก · Enter ขึ้นบล็อกใหม่ · Backspace บนช่องว่างเพื่อลบ
  </p>

  <div class="blocks" role="list">
    {#each blocks as block, i (block.id)}
      <div
        class="row"
        class:is-focused={focusedId === block.id}
        class:is-hover={hoverId === block.id}
        role="listitem"
        onmouseenter={() => (hoverId = block.id)}
        onmouseleave={() => {
          if (hoverId === block.id) hoverId = null;
        }}
      >
        <div class="gutter" aria-hidden={focusedId !== block.id && hoverId !== block.id}>
          <button
            type="button"
            class="gutter-btn"
            title="เพิ่มบล็อกด้านล่าง"
            onclick={() => insertAfter(block.id, 'paragraph')}
          >
            +
          </button>
          <button
            type="button"
            class="gutter-btn"
            title="เลื่อนขึ้น"
            disabled={i === 0}
            onclick={() => moveBlock(block.id, -1)}
          >
            ↑
          </button>
          <button
            type="button"
            class="gutter-btn"
            title="เลื่อนลง"
            disabled={i === blocks.length - 1}
            onclick={() => moveBlock(block.id, 1)}
          >
            ↓
          </button>
        </div>

        <div class="block" data-type={block.type}>
          <span class="type-tag t-micro">{block.type}</span>

          {#if block.type === 'figure'}
            {#if focusedId === block.id}
              <FigureField
                bind:figure={block.figure}
                uploadKey={`block-figure-${block.id}`}
                {uploadingKey}
                onUpload={onUpload}
                onChange={onFigureChange}
                compact
              />
            {:else}
              <button
                type="button"
                class="figure-peek"
                onclick={() => focusBlock(block.id)}
              >
                {#if block.figure.src}
                  <img src={block.figure.src} alt="" />
                  <span class="t-micro mute">{block.figure.caption || block.figure.alt || 'รูปประกอบ'}</span>
                {:else}
                  <span class="t-micro mute">คลิกเพื่อใส่รูป</span>
                {/if}
              </button>
            {/if}
          {:else if block.type === 'heading'}
            <input
              class="field heading"
              value={block.text}
              placeholder={placeholderFor('heading')}
              use:fieldAction={block.id}
              onfocus={() => (focusedId = block.id)}
              oninput={(e) => onTextInput(block.id, e.currentTarget.value)}
              onkeydown={(e) => onKeydown(e, block.id)}
            />
          {:else}
            <textarea
              class="field"
              class:callout={block.type === 'callout'}
              rows="1"
              value={block.text}
              placeholder={placeholderFor(block.type)}
              use:fieldAction={block.id}
              onfocus={() => (focusedId = block.id)}
              oninput={(e) => {
                autosize(e.currentTarget);
                onTextInput(block.id, e.currentTarget.value);
              }}
              onkeydown={(e) => onKeydown(e, block.id)}
            ></textarea>
          {/if}

          {#if slashFor === block.id && slashFiltered.length}
            <div class="slash" role="listbox" aria-label="เลือกชนิดบล็อก">
              {#each slashFiltered as item}
                <button
                  type="button"
                  class="slash-item"
                  role="option"
                  aria-selected="false"
                  onclick={() => replaceBlock(block.id, item.type)}
                >
                  <span class="t-small">{item.label}</span>
                  <span class="t-micro mute">{item.hint}</span>
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <button
          type="button"
          class="delete t-micro"
          title="ลบบล็อก"
          onclick={() => removeBlock(block.id)}
        >
          ×
        </button>
      </div>
    {/each}
  </div>

  <button
    type="button"
    class="add-end t-micro"
    onclick={() => {
      const id = insertAt(blocks.length, 'paragraph');
      focusBlock(id);
    }}
  >
    + บล็อกใหม่
  </button>
</div>

<style>
  .doc {
    display: grid;
    gap: 12px;
  }

  .hint {
    opacity: 0.55;
  }

  kbd {
    font: inherit;
    padding: 0 4px;
    border: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
    background: color-mix(in srgb, var(--ink) 4%, transparent);
  }

  .blocks {
    display: grid;
    gap: 2px;
  }

  .row {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) 28px;
    gap: 4px;
    align-items: start;
    padding: 2px 0;
  }

  .gutter {
    display: flex;
    gap: 2px;
    justify-content: flex-end;
    padding-top: 6px;
    opacity: 0;
    transition: opacity 0.12s ease;
  }

  .row.is-hover .gutter,
  .row.is-focused .gutter,
  .row.is-hover .delete,
  .row.is-focused .delete {
    opacity: 1;
  }

  .gutter-btn,
  .delete,
  .add-end {
    appearance: none;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    opacity: 0.55;
    padding: 2px 4px;
    line-height: 1;
  }

  .gutter-btn:hover,
  .delete:hover,
  .add-end:hover {
    opacity: 1;
  }

  .gutter-btn:disabled {
    opacity: 0.2;
    cursor: default;
  }

  .delete {
    opacity: 0;
    color: #b00020;
    padding-top: 8px;
  }

  .block {
    position: relative;
    border-radius: 0;
    padding: 4px 8px 4px 10px;
    border-left: 2px solid transparent;
  }

  .row.is-focused .block {
    background: color-mix(in srgb, var(--ink) 3%, transparent);
    border-left-color: var(--ink);
  }

  .type-tag {
    position: absolute;
    top: 6px;
    right: 8px;
    opacity: 0;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    pointer-events: none;
  }

  .row.is-hover .type-tag,
  .row.is-focused .type-tag {
    opacity: 0.35;
  }

  .field {
    width: 100%;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1.55;
    resize: none;
    padding: 4px 0;
    outline: none;
    overflow: hidden;
  }

  .field.heading {
    font-size: 1.2rem;
    font-weight: 600;
    line-height: 1.35;
  }

  .field.callout {
    padding: 10px 12px;
    background: color-mix(in srgb, var(--ink) 4%, transparent);
    border-left: 3px solid color-mix(in srgb, var(--ink) 35%, transparent);
  }

  .slash {
    position: absolute;
    left: 8px;
    top: calc(100% + 4px);
    z-index: 6;
    min-width: min(320px, 80vw);
    display: grid;
    gap: 2px;
    padding: 6px;
    background: var(--paper);
    border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
    box-shadow: 0 8px 24px color-mix(in srgb, var(--ink) 12%, transparent);
  }

  .slash-item {
    display: grid;
    gap: 2px;
    text-align: left;
    appearance: none;
    border: 0;
    background: transparent;
    color: inherit;
    padding: 8px 10px;
    cursor: pointer;
  }

  .slash-item:hover {
    background: color-mix(in srgb, var(--ink) 5%, transparent);
  }

  .mute {
    opacity: 0.55;
  }

  .add-end {
    justify-self: start;
    border: 1px dashed color-mix(in srgb, var(--ink) 18%, transparent);
    padding: 8px 12px;
    opacity: 0.7;
  }

  .figure-peek {
    width: 100%;
    display: grid;
    gap: 8px;
    text-align: left;
    appearance: none;
    border: 1px dashed color-mix(in srgb, var(--ink) 16%, transparent);
    background: color-mix(in srgb, var(--ink) 2%, transparent);
    color: inherit;
    padding: 8px;
    cursor: pointer;
  }

  .figure-peek img {
    width: 100%;
    max-height: 220px;
    object-fit: cover;
    display: block;
  }

  @media (max-width: 720px) {
    .row {
      grid-template-columns: 56px minmax(0, 1fr) 24px;
    }

    .gutter {
      opacity: 0.7;
    }

    .delete {
      opacity: 0.7;
    }
  }
</style>
