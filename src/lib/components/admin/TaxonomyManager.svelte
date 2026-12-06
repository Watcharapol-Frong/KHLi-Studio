<script lang="ts">
  import { invalidate } from '$app/navigation';
  import { BADGE_COLORS, BADGE_COLOR_KEYS, chipStyle, type BadgeColor } from '$lib/data/badgeColors';

  type Item = { name: string; color: string; count: number };

  let { kind, initial }: { kind: 'category' | 'topic'; initial: Item[] } = $props();

  const isCat = $derived(kind === 'category');
  const word = $derived(isCat ? 'หมวด' : 'แท็ก');
  const endpoint = $derived(`/api/admin/taxonomy/${isCat ? 'categories' : 'topics'}`);

  // svelte-ignore state_referenced_locally
  let list = $state<Item[]>(initial);
  let newName = $state('');
  let newColor = $state<BadgeColor>('aqua');
  let message = $state('');
  let isError = $state(false);
  let busy = $state(false);
  let editing = $state<string | null>(null);
  let editValue = $state('');
  let deleting = $state<string | null>(null);
  let moveTo = $state('');
  let colorFor = $state<string | null>(null);

  function notify(text: string, error = false) {
    message = text;
    isError = error;
  }

  async function call(method: string, body: unknown): Promise<boolean> {
    busy = true;
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
      });
      const out = (await res.json()) as { items?: Item[]; error?: string };
      if (!res.ok) throw new Error(out.error || 'ทำรายการไม่สำเร็จ');
      if (out.items) list = out.items;
      void invalidate('admin:taxonomy');
      return true;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ทำรายการไม่สำเร็จ', true);
      return false;
    } finally {
      busy = false;
    }
  }

  async function add(event: SubmitEvent) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (await call('POST', { name, color: newColor })) {
      newName = '';
      notify(`เพิ่ม${word} "${name}" แล้ว`);
    }
  }

  function startEdit(name: string) {
    editing = name;
    editValue = name;
    deleting = null;
    colorFor = null;
    queueMicrotask(() => (document.getElementById('tax-edit') as HTMLInputElement | null)?.select());
  }

  async function saveEdit() {
    if (!editing) return;
    const from = editing;
    const to = editValue.trim();
    if (!to || to === from) {
      editing = null;
      return;
    }
    if (await call('PUT', { from, to })) {
      editing = null;
      notify(`เปลี่ยนชื่อเป็น "${to}" แล้ว บทความที่ใช้${word}นี้เปลี่ยนตามให้ด้วย`);
    }
  }

  async function setColor(item: Item, color: BadgeColor) {
    colorFor = null;
    if (color === item.color) return;
    await call('PUT', { from: item.name, color });
  }

  async function move(index: number, delta: number) {
    const next = index + delta;
    if (next < 0 || next >= list.length) return;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    list = copy;
    await call('PUT', { order: copy.map((c) => c.name) });
  }

  function startDelete(item: Item) {
    editing = null;
    colorFor = null;
    deleting = item.name;
    moveTo = isCat ? (list.find((c) => c.name !== item.name)?.name ?? '') : '';
  }

  async function confirmDelete(item: Item) {
    const body = moveTo ? { name: item.name, moveTo } : { name: item.name };
    if (await call('DELETE', body)) {
      deleting = null;
      notify(
        item.count > 0 && moveTo
          ? `ลบ${word} "${item.name}" แล้ว ย้าย ${item.count} บทความไปที่ "${moveTo}"`
          : `ลบ${word} "${item.name}" แล้ว`
      );
    }
  }
</script>

<section class="page">
  <header class="head">
    <h1>{isCat ? 'หมวด' : 'แท็ก'}</h1>
    <p class="a-mute sub">
      {#if isCat}
        หมวด (Topic) บอกว่าบทความเป็นเรื่องอะไร บทความหนึ่งอยู่ได้หมวดเดียว ใช้เป็นตัวกรองในหน้ารวมบทความ และเรียงตามลำดับที่ตั้งไว้ที่นี่
      {:else}
        แท็กติดได้หลายอันต่อบทความ ตอนนี้ซ่อนไว้จากหน้าเขียนและหน้าเว็บ ข้อมูลยังเก็บอยู่ครบ
      {/if}
    </p>
  </header>

  <form class="add a-card" onsubmit={add}>
    <label class="sr-only" for="new-tax">ชื่อ{word}ใหม่</label>
    <input
      id="new-tax"
      class="a-input"
      bind:value={newName}
      placeholder={isCat ? 'ชื่อหมวดใหม่ เช่น เศรษฐกิจ' : 'ชื่อแท็กใหม่ เช่น งบประมาณ'}
      maxlength="60"
    />
    <div class="swatches" role="radiogroup" aria-label="สีป้าย">
      {#each BADGE_COLOR_KEYS as key}
        <button
          type="button"
          class="sw"
          role="radio"
          aria-checked={newColor === key}
          aria-label={BADGE_COLORS[key].label}
          title={BADGE_COLORS[key].label}
          style="background:{BADGE_COLORS[key].bg}"
          onclick={() => (newColor = key)}
        ></button>
      {/each}
    </div>
    <button type="submit" class="a-btn is-primary" disabled={busy || !newName.trim()}>＋ เพิ่ม{word}</button>
  </form>

  {#if message}
    <p class="msg" class:is-error={isError} role="status">{message}</p>
  {/if}

  {#if list.length === 0}
    <div class="empty a-card">
      <p>ยังไม่มี{word}</p>
      <p class="a-mute">เพิ่ม{word}แรกจากช่องด้านบน หรือจากหน้าเขียนบทความ</p>
    </div>
  {:else}
    <ul class="list a-card">
      {#each list as item, i (item.name)}
        <li class="row" class:is-open={deleting === item.name}>
          <div class="main">
            <div class="order">
              <button type="button" class="a-btn is-quiet is-sm is-icon" aria-label="เลื่อนขึ้น" disabled={busy || i === 0} onclick={() => move(i, -1)}>↑</button>
              <button type="button" class="a-btn is-quiet is-sm is-icon" aria-label="เลื่อนลง" disabled={busy || i === list.length - 1} onclick={() => move(i, 1)}>↓</button>
            </div>

            {#if editing === item.name}
              <form
                class="edit"
                onsubmit={(e) => {
                  e.preventDefault();
                  void saveEdit();
                }}
              >
                <input
                  id="tax-edit"
                  class="a-input"
                  bind:value={editValue}
                  maxlength="60"
                  aria-label="ชื่อ{word}"
                  onkeydown={(e) => {
                    if (e.key === 'Escape') editing = null;
                  }}
                />
                <button type="submit" class="a-btn is-sm is-primary" disabled={busy}>บันทึก</button>
                <button type="button" class="a-btn is-sm is-quiet" onclick={() => (editing = null)}>ยกเลิก</button>
              </form>
            {:else}
              <div class="name">
                <span class="chip" style={chipStyle(item.color)}>{item.name}</span>
                <span class="count">{item.count ? `${item.count} บทความ` : 'ยังไม่มีบทความ'}</span>
              </div>
              <div class="actions">
                <button
                  type="button"
                  class="a-btn is-sm is-quiet"
                  aria-expanded={colorFor === item.name}
                  onclick={() => {
                    colorFor = colorFor === item.name ? null : item.name;
                    deleting = null;
                  }}>สี</button
                >
                <button type="button" class="a-btn is-sm is-quiet" onclick={() => startEdit(item.name)}>เปลี่ยนชื่อ</button>
                <button
                  type="button"
                  class="a-btn is-sm is-quiet is-danger"
                  disabled={isCat && list.length <= 1}
                  title={isCat && list.length <= 1 ? 'ต้องเหลืออย่างน้อย 1 หมวด' : undefined}
                  onclick={() => startDelete(item)}>ลบ</button
                >
              </div>
            {/if}
          </div>

          {#if colorFor === item.name}
            <div class="panel">
              <div class="swatches" role="radiogroup" aria-label="สีป้ายของ {item.name}">
                {#each BADGE_COLOR_KEYS as key}
                  <button
                    type="button"
                    class="sw"
                    role="radio"
                    aria-checked={item.color === key}
                    aria-label={BADGE_COLORS[key].label}
                    title={BADGE_COLORS[key].label}
                    style="background:{BADGE_COLORS[key].bg}"
                    disabled={busy}
                    onclick={() => setColor(item, key)}
                  ></button>
                {/each}
              </div>
            </div>
          {/if}

          {#if deleting === item.name}
            <div class="panel confirm">
              {#if isCat && item.count > 0}
                <p>หมวดนี้มี {item.count} บทความ ต้องย้ายไปหมวดอื่นก่อนลบ</p>
                <label class="move">
                  <span>ย้ายไปที่</span>
                  <select class="a-input" bind:value={moveTo}>
                    {#each list.filter((c) => c.name !== item.name) as other}
                      <option value={other.name}>{other.name}</option>
                    {/each}
                  </select>
                </label>
              {:else if !isCat && item.count > 0}
                <p>แท็กนี้ติดอยู่กับ {item.count} บทความ</p>
                <label class="move">
                  <span>แทนด้วย</span>
                  <select class="a-input" bind:value={moveTo}>
                    <option value="">ไม่แทน เอาออกจากบทความเลย</option>
                    {#each list.filter((c) => c.name !== item.name) as other}
                      <option value={other.name}>{other.name}</option>
                    {/each}
                  </select>
                </label>
              {:else}
                <p>ลบ{word} "{item.name}"? ไม่มีบทความใช้{word}นี้</p>
              {/if}
              <div class="confirm-btns">
                <button type="button" class="a-btn is-sm is-danger" disabled={busy} onclick={() => confirmDelete(item)}>
                  ลบ{word}
                </button>
                <button type="button" class="a-btn is-sm is-quiet" onclick={() => (deleting = null)}>ยกเลิก</button>
              </div>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .page {
    display: grid;
    gap: 18px;
    max-width: 760px;
    margin: 0 auto;
    padding: 36px clamp(16px, 4vw, 48px) 80px;
  }

  h1 {
    font-size: clamp(1.5rem, 1.2rem + 1vw, 1.875rem);
    font-weight: 600;
    line-height: 1.4;
  }

  .sub {
    margin-top: 2px;
    font-size: 0.875rem;
    line-height: 1.6;
  }

  .add {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 12px;
  }

  .add .a-input {
    flex: 1 1 220px;
  }

  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .sw {
    width: 24px;
    height: 24px;
    border: 1px solid var(--a-line-strong);
    position: relative;
  }

  .sw[aria-checked='true'] {
    outline: 2px solid var(--a-fg);
    outline-offset: 2px;
  }

  .chip {
    display: inline-block;
    width: fit-content;
    padding: 2px 8px;
    font-weight: 600;
    line-height: 1.5;
    background: var(--chip-bg);
    color: var(--chip-fg);
  }

  .msg {
    font-size: 0.875rem;
    color: var(--a-ok);
  }

  .msg.is-error {
    color: var(--a-danger);
  }

  .empty {
    display: grid;
    gap: 4px;
    padding: 40px 24px;
    text-align: center;
  }

  .list {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .row + .row {
    border-top: 1px solid var(--a-line);
  }

  .row.is-open {
    background: var(--a-danger-soft);
  }

  .main {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px 10px 8px;
    min-height: 60px;
  }

  .order {
    display: flex;
    flex-shrink: 0;
  }

  .name {
    flex: 1;
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .count {
    font-size: 0.8125rem;
    color: var(--a-faint);
  }

  .actions {
    display: flex;
    gap: 2px;
  }

  .edit {
    flex: 1;
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .edit .a-input {
    min-height: 34px;
    padding: 4px 10px;
  }

  .panel {
    display: grid;
    gap: 10px;
    padding: 0 14px 14px 76px;
    font-size: 0.875rem;
  }

  .move {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .move .a-input {
    width: auto;
    min-height: 34px;
    padding-top: 4px;
    padding-bottom: 4px;
  }

  .confirm-btns {
    display: flex;
    gap: 6px;
  }

  @media (max-width: 560px) {
    .main {
      flex-wrap: wrap;
    }

    .actions {
      width: 100%;
      justify-content: flex-end;
    }

    .panel {
      padding-left: 14px;
    }
  }
</style>
