<script lang="ts">
  import type { ArticleSection } from '$lib/data/articles';
  import FigureField from './FigureField.svelte';
  import {
    BLOCK_LABELS,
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
  let slashIndex = $state(0);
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
      if (slashFor !== id) slashIndex = 0;
      slashFor = id;
      slashQuery = value.slice(1);
      slashIndex = Math.min(slashIndex, Math.max(0, slashFiltered.length - 1));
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
      const pick = slashFiltered[slashIndex] ?? slashFiltered[0];
      if ((event.key === 'Enter' || event.key === 'Tab') && pick) {
        event.preventDefault();
        replaceBlock(id, pick.type);
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const n = slashFiltered.length || 1;
        slashIndex = (slashIndex + (event.key === 'ArrowDown' ? 1 : -1) + n) % n;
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
    if (type === 'heading') return 'หัวข้อ';
    if (type === 'callout') return 'ข้อความเน้น';
    return 'เขียนต่อ… หรือพิมพ์ / เพื่อเลือกชนิดบล็อก';
  }

  function onFigureChange() {
    blocks = [...blocks];
    syncOut();
  }
</script>

<div class="doc">
  <div class="blocks" role="list" aria-label="เนื้อหาบทความ">
    {#each blocks as block, i (block.id)}
      <div
        class="row"
        class:is-focused={focusedId === block.id}
        class:is-hover={hoverId === block.id}
        data-type={block.type}
        role="listitem"
        onmouseenter={() => (hoverId = block.id)}
        onmouseleave={() => {
          if (hoverId === block.id) hoverId = null;
        }}
      >
        <div class="gutter">
          <span class="type-tag">{BLOCK_LABELS[block.type]}</span>
          <div class="gutter-btns">
            <button type="button" class="g-btn" title="เลื่อนขึ้น" aria-label="เลื่อนขึ้น" disabled={i === 0} onclick={() => moveBlock(block.id, -1)}>↑</button>
            <button type="button" class="g-btn" title="เลื่อนลง" aria-label="เลื่อนลง" disabled={i === blocks.length - 1} onclick={() => moveBlock(block.id, 1)}>↓</button>
            <button type="button" class="g-btn danger" title="ลบบล็อก" aria-label="ลบบล็อก" onclick={() => removeBlock(block.id)}>×</button>
          </div>
        </div>

        <div class="block">
          {#if block.type === 'figure'}
            {#if focusedId === block.id}
              <div class="figure-edit">
                <FigureField
                  bind:figure={block.figure}
                  uploadKey={`block-figure-${block.id}`}
                  {uploadingKey}
                  {onUpload}
                  onChange={onFigureChange}
                  compact
                />
              </div>
            {:else}
              <button type="button" class="figure-peek" onclick={() => focusBlock(block.id)}>
                {#if block.figure.src}
                  <img src={block.figure.src} alt="" />
                  <span class="cap">{block.figure.caption || block.figure.alt || 'รูปประกอบ'}</span>
                {:else}
                  <span class="cap">คลิกเพื่อใส่รูปประกอบ</span>
                {/if}
              </button>
            {/if}
          {:else if block.type === 'heading'}
            <input
              class="field heading"
              value={block.text}
              placeholder={placeholderFor('heading')}
              aria-label="หัวข้อ"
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
              aria-label={BLOCK_LABELS[block.type]}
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
              {#each slashFiltered as item, si}
                <button
                  type="button"
                  class="slash-item"
                  class:is-active={si === slashIndex}
                  role="option"
                  aria-selected={si === slashIndex}
                  onmouseenter={() => (slashIndex = si)}
                  onmousedown={(e) => e.preventDefault()}
                  onclick={() => replaceBlock(block.id, item.type)}
                >
                  <span class="s-label">{item.label}</span>
                  <span class="s-hint">{item.hint}</span>
                </button>
              {/each}
              <p class="slash-foot">↑↓ เลือก · Enter ใช้ · Esc ปิด</p>
            </div>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  <div class="add-row">
    {#each SLASH_ITEMS as item}
      <button
        type="button"
        class="a-btn is-quiet is-sm"
        onclick={() => {
          const id = insertAt(blocks.length, item.type);
          focusBlock(id);
        }}
      >
        ＋ {item.label}
      </button>
    {/each}
  </div>
  <p class="hint">พิมพ์ <kbd class="a-kbd">/</kbd> ที่ต้นบรรทัดเพื่อเปลี่ยนชนิดบล็อก · <kbd class="a-kbd">Enter</kbd> ขึ้นย่อหน้าใหม่ · <kbd class="a-kbd">Shift</kbd>+<kbd class="a-kbd">Enter</kbd> ขึ้นบรรทัดในย่อหน้าเดียวกัน</p>
</div>

<style>
  .doc {
    display: grid;
    gap: 8px;
  }

  .blocks {
    display: grid;
    gap: 2px;
  }

  .row {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    align-items: start;
  }

  .row[data-type='heading'] {
    margin-top: 24px;
  }

  .row[data-type='heading']:first-child {
    margin-top: 0;
  }

  .gutter {
    display: grid;
    justify-items: end;
    gap: 2px;
    padding: 9px 10px 0 0;
    opacity: 0;
    transition: opacity 0.12s ease;
  }

  .row[data-type='heading'] .gutter {
    padding-top: 12px;
  }

  .row.is-hover .gutter,
  .row.is-focused .gutter {
    opacity: 1;
  }

  .type-tag {
    font-size: 0.6875rem;
    font-weight: 500;
    color: var(--a-faint);
    white-space: nowrap;
  }

  .gutter-btns {
    display: flex;
    gap: 0;
  }

  .g-btn {
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    font-size: 0.8125rem;
    line-height: 1;
    color: var(--a-faint);
  }

  .g-btn:hover:not(:disabled) {
    color: var(--a-fg);
    background: var(--a-hover);
  }

  .g-btn.danger:hover {
    color: var(--a-danger);
  }

  .g-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }

  .block {
    position: relative;
    padding: 2px 0 2px 14px;
    border-left: 2px solid transparent;
    transition: border-color 0.12s ease;
  }

  .row.is-focused .block {
    border-left-color: var(--a-accent);
  }

  .field {
    display: block;
    width: 100%;
    border: 0;
    background: transparent;
    color: var(--a-fg);
    font: inherit;
    font-size: 1.125rem;
    line-height: 1.85;
    resize: none;
    padding: 4px 0;
    outline: none;
    overflow: hidden;
  }

  .field::placeholder {
    color: var(--a-faint);
    opacity: 0.6;
  }

  .row.is-focused .field::placeholder {
    opacity: 1;
  }

  .field.heading {
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.5;
  }

  .field.callout {
    padding: 12px 16px;
    background: var(--a-accent-soft);
    border-left: 3px solid var(--a-accent);
    font-size: 1.0625rem;
  }

  .figure-edit {
    padding: 12px;
    border: 1px solid var(--a-line);
    background: var(--a-surface);
  }

  .figure-peek {
    width: 100%;
    display: grid;
    gap: 8px;
    text-align: left;
    padding: 0;
    color: inherit;
  }

  .figure-peek img {
    width: 100%;
    max-height: 340px;
    object-fit: cover;
    display: block;
    border: 1px solid var(--a-line);
  }

  .figure-peek:not(:has(img)) {
    padding: 28px;
    place-items: center;
    border: 1.5px dashed var(--a-line-strong);
    background: var(--a-sunken);
  }

  .cap {
    font-size: 0.8125rem;
    color: var(--a-muted);
  }

  .slash {
    position: absolute;
    left: 14px;
    top: calc(100% + 4px);
    z-index: 15;
    width: min(320px, 80vw);
    display: grid;
    gap: 2px;
    padding: 6px;
    background: var(--a-surface);
    border: 1px solid var(--a-line-strong);
    box-shadow: var(--a-shadow);
  }

  .slash-item {
    display: grid;
    gap: 1px;
    text-align: left;
    padding: 8px 10px;
    color: inherit;
  }

  .slash-item.is-active {
    background: var(--a-accent-soft);
  }

  .s-label {
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .s-hint {
    font-size: 0.75rem;
    color: var(--a-muted);
  }

  .slash-foot {
    padding: 6px 10px 2px;
    border-top: 1px solid var(--a-line);
    font-size: 0.6875rem;
    color: var(--a-faint);
  }

  .add-row {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    margin: 12px 0 0 84px;
  }

  .hint {
    margin-left: 90px;
    font-size: 0.75rem;
    color: var(--a-faint);
    line-height: 2;
  }

  @media (max-width: 720px) {
    .row {
      grid-template-columns: minmax(0, 1fr);
    }

    .gutter {
      display: none;
    }

    .row.is-focused .gutter {
      display: flex;
      justify-content: space-between;
      align-items: center;
      order: 2;
      padding: 2px 0 6px 14px;
    }

    .block {
      padding-left: 10px;
    }

    .add-row,
    .hint {
      margin-left: 0;
    }

    .field {
      font-size: 1.0625rem;
    }

    .field.heading {
      font-size: 1.3125rem;
    }
  }
</style>
