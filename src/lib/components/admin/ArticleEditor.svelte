<script lang="ts">
  import { goto } from '$app/navigation';
  import {
    ARTICLE_CATEGORIES,
    type Article,
    type ArticleCategory,
    type ArticleFigure,
    type ArticleSection
  } from '$lib/data/articles';
  import type { TopicId } from '$lib/data/site';
  import ArticleView from '$lib/components/articles/ArticleView.svelte';
  import BlockBodyEditor from './BlockBodyEditor.svelte';
  import FigureField from './FigureField.svelte';
  import MediaPicker from './MediaPicker.svelte';

  type Status = 'draft' | 'published';
  type TabId = 'write' | 'body' | 'points' | 'media' | 'settings';

  interface EditorModel {
    id?: string;
    slug: string;
    title: string;
    subtitle: string;
    topic: TopicId;
    category: ArticleCategory;
    publishedAt: string;
    readTime: string;
    authorIds: string;
    featured: boolean;
    coverImage: string;
    coverAlt: string;
    summary: string;
    takeaways: string[];
    sources: string[];
    infographics: ArticleFigure[];
    sections: ArticleSection[];
    status: Status;
  }

  type EditableArticle = Article & { status?: Status };

  let {
    article = null,
    mode = 'create'
  }: {
    article?: EditableArticle | null;
    mode?: 'create' | 'edit';
  } = $props();

  function emptyFigure(): ArticleFigure {
    return { src: '', alt: '', caption: '' };
  }

  function emptySection(): ArticleSection {
    return { heading: '', paragraphs: [''], callout: '', figure: undefined };
  }

  function toModel(a: EditableArticle | null): EditorModel {
    if (!a) {
      return {
        slug: '',
        title: '',
        subtitle: '',
        topic: 'render',
        category: 'บทวิเคราะห์',
        publishedAt: new Date().toISOString().slice(0, 10),
        readTime: '5 min read',
        authorIds: 'khli-editorial',
        featured: false,
        coverImage: '',
        coverAlt: '',
        summary: '',
        takeaways: [''],
        sources: [''],
        infographics: [emptyFigure()],
        sections: [emptySection(), emptySection()],
        status: 'draft'
      };
    }

    return {
      id: a.id,
      slug: a.slug,
      title: a.title,
      subtitle: a.subtitle,
      topic: a.topic,
      category: a.category,
      publishedAt: a.publishedAt,
      readTime: a.readTime,
      authorIds: a.authorIds.join(', '),
      featured: Boolean(a.featured),
      coverImage: a.coverImage,
      coverAlt: a.coverAlt,
      summary: a.summary,
      takeaways: a.takeaways.length ? [...a.takeaways] : [''],
      sources: a.sources.length ? [...a.sources] : [''],
      infographics: a.infographics.length
        ? a.infographics.map((f) => ({ ...f, caption: f.caption ?? '' }))
        : [emptyFigure()],
      sections: a.sections.map((s) => ({
        heading: s.heading,
        paragraphs: s.paragraphs.length ? [...s.paragraphs] : [''],
        callout: s.callout ?? '',
        figure: s.figure ? { ...s.figure, caption: s.figure.caption ?? '' } : undefined
      })),
      status: a.status === 'draft' ? 'draft' : 'published'
    };
  }

  // Parent remounts via `{#key article.id}` on edit routes when switching articles.
  // svelte-ignore state_referenced_locally
  let form = $state<EditorModel>(toModel(article ?? null));
  let message = $state('');
  let saving = $state(false);
  let uploadingKey = $state<string | null>(null);
  let coverPickerOpen = $state(false);
  // svelte-ignore state_referenced_locally
  let tab = $state<TabId>(mode === 'edit' ? 'body' : 'write');
  let showPreview = $state(false);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'write', label: 'เขียน' },
    { id: 'body', label: 'เนื้อหา' },
    { id: 'points', label: 'ประเด็น' },
    { id: 'media', label: 'รูป' },
    { id: 'settings', label: 'ตั้งค่า' }
  ];

  const previewArticle = $derived.by((): Article => {
    const sections = form.sections.map((section) => {
      const cleaned: ArticleSection = {
        heading: section.heading.trim() || 'หัวข้อ',
        paragraphs: section.paragraphs.map((s) => s.trim()).filter(Boolean)
      };
      const callout = section.callout?.trim();
      if (callout) cleaned.callout = callout;
      if (section.figure?.src?.trim()) {
        cleaned.figure = {
          src: section.figure.src.trim(),
          alt: section.figure.alt.trim(),
          ...(section.figure.caption?.trim()
            ? { caption: section.figure.caption.trim() }
            : {})
        };
      }
      return cleaned;
    });

    return {
      id: form.id ?? 'preview',
      slug: form.slug || 'preview',
      title: form.title,
      subtitle: form.subtitle,
      topic: form.topic,
      category: form.category,
      publishedAt: form.publishedAt,
      readTime: form.readTime,
      authorIds: form.authorIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      coverImage: form.coverImage.trim(),
      coverAlt: form.coverAlt.trim(),
      summary: form.summary.trim(),
      takeaways: form.takeaways.map((s) => s.trim()).filter(Boolean),
      sources: form.sources.map((s) => s.trim()).filter(Boolean),
      infographics: form.infographics
        .filter((f) => f.src.trim())
        .map((f) => ({
          src: f.src.trim(),
          alt: f.alt.trim(),
          ...(f.caption?.trim() ? { caption: f.caption.trim() } : {})
        })),
      sections:
        sections.length >= 1
          ? sections
          : [
              { heading: 'หัวข้อ', paragraphs: ['เริ่มเขียนเนื้อหา…'] },
              { heading: 'หัวข้อถัดไป', paragraphs: [''] }
            ]
    };
  });

  function slugifyTitle() {
    if (form.slug.trim()) return;
    form.slug = form.title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9ก-๙]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  function cleanList(items: string[]): string[] {
    return items.map((s) => s.trim()).filter(Boolean);
  }

  function moveItem<T>(list: T[], index: number, delta: number): T[] {
    const next = index + delta;
    if (next < 0 || next >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    return copy;
  }

  async function uploadFile(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
    return data.url;
  }

  async function handleUpload(key: string, file: File | undefined, apply: (url: string) => void) {
    if (!file) return;
    uploadingKey = key;
    message = '';
    try {
      apply(await uploadFile(file));
      message = 'อัปโหลดรูปแล้ว';
    } catch (err) {
      message = err instanceof Error ? err.message : 'Upload failed';
    } finally {
      uploadingKey = null;
    }
  }

  async function save(nextStatus: Status) {
    saving = true;
    message = '';
    try {
      const sections = form.sections.map((section) => {
        const cleaned: ArticleSection = {
          heading: section.heading.trim(),
          paragraphs: cleanList(section.paragraphs)
        };
        const callout = section.callout?.trim();
        if (callout) cleaned.callout = callout;
        if (section.figure?.src?.trim()) {
          cleaned.figure = {
            src: section.figure.src.trim(),
            alt: section.figure.alt.trim(),
            ...(section.figure.caption?.trim()
              ? { caption: section.figure.caption.trim() }
              : {})
          };
        }
        return cleaned;
      });

      if (sections.length < 2) throw new Error('ต้องมีอย่างน้อย 2 sections');
      if (sections.some((s) => !s.heading || s.paragraphs.length === 0)) {
        throw new Error('ทุก section ต้องมีหัวข้อและอย่างน้อย 1 ย่อหน้า');
      }

      const infographics = form.infographics
        .filter((f) => f.src.trim())
        .map((f) => ({
          src: f.src.trim(),
          alt: f.alt.trim(),
          ...(f.caption?.trim() ? { caption: f.caption.trim() } : {})
        }));

      if (infographics.length < 1) {
        throw new Error('ต้องมีอย่างน้อย 1 infographic');
      }

      const payload = {
        id: form.id,
        slug: form.slug.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        topic: form.topic,
        category: form.category,
        publishedAt: form.publishedAt.trim(),
        readTime: form.readTime.trim(),
        authorIds: form.authorIds
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        featured: form.featured,
        coverImage: form.coverImage.trim(),
        coverAlt: form.coverAlt.trim(),
        summary: form.summary.trim(),
        takeaways: cleanList(form.takeaways),
        sources: cleanList(form.sources),
        infographics,
        sections,
        status: nextStatus
      };

      if (!payload.title || !payload.slug) throw new Error('ต้องมี title และ slug');
      if (!payload.coverImage) throw new Error('ต้องมี cover image');
      if (payload.takeaways.length < 1) throw new Error('ต้องมีอย่างน้อย 1 takeaway');

      const isEdit = mode === 'edit' && form.id;
      const res = await fetch(isEdit ? `/api/admin/articles/${form.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = (await res.json()) as { article?: Article & { status?: Status }; error?: string };
      if (!res.ok) throw new Error(data.error || 'Save failed');

      form.status = nextStatus;
      message = nextStatus === 'published' ? 'เผยแพร่แล้ว' : 'บันทึก draft แล้ว';

      if (!isEdit && data.article?.id) {
        await goto(`/admin/articles/${data.article.id}`);
      }
    } catch (err) {
      message = err instanceof Error ? err.message : 'Save failed';
    } finally {
      saving = false;
    }
  }

  async function remove() {
    if (!form.id) return;
    if (!confirm('ลบบทความนี้?')) return;
    const res = await fetch(`/api/admin/articles/${form.id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      message = data.error || 'Delete failed';
      return;
    }
    await goto('/admin');
  }
</script>

<div class="editor" class:preview-open={showPreview}>
  <header class="topbar">
    <div class="topbar-left">
      <a class="t-micro back" href="/admin">← รายการ</a>
      <span class="t-micro pill" data-status={form.status}>{form.status}</span>
      {#if message}
        <span class="t-micro note" aria-live="polite">{message}</span>
      {/if}
    </div>
    <div class="topbar-actions">
      <button
        type="button"
        class="ghost t-micro"
        class:is-on={showPreview}
        onclick={() => (showPreview = !showPreview)}
      >
        {showPreview ? 'ปิดพรีวิว' : 'พรีวิว'}
      </button>
      {#if mode === 'edit'}
        <a class="ghost t-micro" href="/articles/{form.slug}" target="_blank" rel="noopener">ดูเว็บ</a>
        <button type="button" class="ghost t-micro danger" onclick={remove}>ลบ</button>
      {/if}
      <button type="button" class="ghost t-micro" disabled={saving} onclick={() => save('draft')}>
        บันทึก draft
      </button>
      <button type="button" class="solid t-micro" disabled={saving} onclick={() => save('published')}>
        เผยแพร่
      </button>
    </div>
  </header>

  <div class="stage">
    <div class="compose">
      <div class="title-block">
        <input
          class="title-input"
          bind:value={form.title}
          onblur={slugifyTitle}
          placeholder="ชื่อบทความ"
          required
        />
        {#if form.subtitle}
          <p class="t-micro mute deck">{form.subtitle}</p>
        {:else}
          <p class="t-micro mute deck">ยังไม่มีคำโปรย — แก้ได้ในแท็บเขียน</p>
        {/if}
      </div>

      <nav class="tabs" aria-label="ส่วนแก้ไข">
        {#each tabs as item}
          <button
            type="button"
            class="tab t-micro"
            class:is-active={tab === item.id}
            onclick={() => (tab = item.id)}
          >
            {item.label}
          </button>
        {/each}
      </nav>

      <div class="panel">
        {#if tab === 'write'}
          <section class="stack">
            <label>
              <span class="t-micro">คำโปรย</span>
              <input class="text-input" bind:value={form.subtitle} placeholder="subtitle" />
            </label>
            <label>
              <span class="t-micro">สรุปสั้น</span>
              <textarea
                class="text-input"
                rows="4"
                bind:value={form.summary}
                placeholder="สรุปบทความสำหรับรายการ / SEO"
              ></textarea>
            </label>

            <div class="cover-block">
              <div class="cover-head">
                <h2 class="t-small">ภาพปก</h2>
                <div class="inline-actions">
                  <label class="ghost t-micro file">
                    {uploadingKey === 'cover' ? 'กำลังอัปโหลด…' : 'อัปโหลด'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
                      disabled={uploadingKey !== null}
                      onchange={(e) => {
                        const input = e.currentTarget;
                        void handleUpload('cover', input.files?.[0], (url) => {
                          form.coverImage = url;
                        }).finally(() => {
                          input.value = '';
                        });
                      }}
                    />
                  </label>
                  <button type="button" class="ghost t-micro" onclick={() => (coverPickerOpen = true)}>
                    จากคลัง
                  </button>
                </div>
              </div>
              <div class="cover-preview">
                {#if form.coverImage}
                  <img src={form.coverImage} alt="" />
                {:else}
                  <span class="t-micro mute">ยังไม่มีภาพปก</span>
                {/if}
              </div>
              <label>
                <span class="t-micro">URL ภาพปก</span>
                <input class="text-input" bind:value={form.coverImage} />
              </label>
              <label>
                <span class="t-micro">คำอธิบายภาพ (alt)</span>
                <input class="text-input" bind:value={form.coverAlt} />
              </label>
            </div>
          </section>
        {:else if tab === 'body'}
          <section class="body-tab">
            <BlockBodyEditor bind:sections={form.sections} {uploadingKey} onUpload={handleUpload} />
          </section>
        {:else if tab === 'points'}
          <section class="stack two-col">
            <div class="col">
              <div class="section-toolbar">
                <h2 class="t-small">ประเด็นสำคัญ</h2>
                <button
                  type="button"
                  class="ghost t-micro"
                  onclick={() => {
                    form.takeaways = [...form.takeaways, ''];
                  }}>+ เพิ่ม</button
                >
              </div>
              <div class="list">
                {#each form.takeaways as _, i (i)}
                  <div class="list-item">
                    <span class="t-micro idx">{i + 1}</span>
                    <textarea
                      class="text-input"
                      rows="2"
                      bind:value={form.takeaways[i]}
                      placeholder="ประเด็น"
                    ></textarea>
                    <div class="mini-actions">
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === 0}
                        onclick={() => {
                          form.takeaways = moveItem(form.takeaways, i, -1);
                        }}>↑</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === form.takeaways.length - 1}
                        onclick={() => {
                          form.takeaways = moveItem(form.takeaways, i, 1);
                        }}>↓</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro danger"
                        disabled={form.takeaways.length <= 1}
                        onclick={() => {
                          form.takeaways = form.takeaways.filter((_, idx) => idx !== i);
                        }}>×</button
                      >
                    </div>
                  </div>
                {/each}
              </div>
            </div>

            <div class="col">
              <div class="section-toolbar">
                <h2 class="t-small">แหล่งอ้างอิง</h2>
                <button
                  type="button"
                  class="ghost t-micro"
                  onclick={() => {
                    form.sources = [...form.sources, ''];
                  }}>+ เพิ่ม</button
                >
              </div>
              <p class="t-micro mute tip">อ้างในเนื้อหาด้วย [1], [2], …</p>
              <div class="list">
                {#each form.sources as _, i (i)}
                  <div class="list-item">
                    <span class="t-micro idx">[{i + 1}]</span>
                    <textarea
                      class="text-input"
                      rows="2"
                      bind:value={form.sources[i]}
                      placeholder="แหล่งอ้างอิง"
                    ></textarea>
                    <div class="mini-actions">
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === 0}
                        onclick={() => {
                          form.sources = moveItem(form.sources, i, -1);
                        }}>↑</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === form.sources.length - 1}
                        onclick={() => {
                          form.sources = moveItem(form.sources, i, 1);
                        }}>↓</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro danger"
                        disabled={form.sources.length <= 1}
                        onclick={() => {
                          form.sources = form.sources.filter((_, idx) => idx !== i);
                        }}>×</button
                      >
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          </section>
        {:else if tab === 'media'}
          <section class="stack">
            <div class="section-toolbar">
              <div>
                <h2 class="t-small">อินโฟกราฟิก</h2>
                <p class="t-micro mute">อย่างน้อย 1 ภาพ · ภาพแรกเป็น preview ใหญ่ใน rail</p>
              </div>
              <button
                type="button"
                class="ghost t-micro"
                onclick={() => {
                  form.infographics = [...form.infographics, emptyFigure()];
                }}>+ เพิ่มภาพ</button
              >
            </div>

            <div class="media-cards">
              {#each form.infographics as _, i (i)}
                <div class="media-card">
                  <div class="section-toolbar tight">
                    <span class="t-micro">ภาพ {i + 1}</span>
                    <div class="row-actions">
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === 0}
                        onclick={() => {
                          form.infographics = moveItem(form.infographics, i, -1);
                        }}>ขึ้น</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro"
                        disabled={i === form.infographics.length - 1}
                        onclick={() => {
                          form.infographics = moveItem(form.infographics, i, 1);
                        }}>ลง</button
                      >
                      <button
                        type="button"
                        class="ghost t-micro danger"
                        disabled={form.infographics.length <= 1}
                        onclick={() => {
                          form.infographics = form.infographics.filter((_, idx) => idx !== i);
                        }}>ลบ</button
                      >
                    </div>
                  </div>
                  <FigureField
                    bind:figure={form.infographics[i]}
                    uploadKey={`infographic-${i}`}
                    {uploadingKey}
                    onUpload={handleUpload}
                    compact
                  />
                </div>
              {/each}
            </div>
          </section>
        {:else}
          <section class="stack settings">
            <label>
              <span class="t-micro">Slug</span>
              <input class="text-input" bind:value={form.slug} required />
            </label>
            <div class="grid-2">
              <label>
                <span class="t-micro">หมวด</span>
                <select class="text-input" bind:value={form.category}>
                  {#each ARTICLE_CATEGORIES as cat}
                    <option value={cat}>{cat}</option>
                  {/each}
                </select>
              </label>
              <label>
                <span class="t-micro">Topic</span>
                <select class="text-input" bind:value={form.topic}>
                  <option value="render">render</option>
                  <option value="interface">interface</option>
                  <option value="craft">craft</option>
                  <option value="systems">systems</option>
                </select>
              </label>
            </div>
            <div class="grid-2">
              <label>
                <span class="t-micro">วันที่เผยแพร่</span>
                <input class="text-input" type="date" bind:value={form.publishedAt} />
              </label>
              <label>
                <span class="t-micro">เวลาอ่าน</span>
                <input class="text-input" bind:value={form.readTime} />
              </label>
            </div>
            <label>
              <span class="t-micro">Author IDs</span>
              <input class="text-input" bind:value={form.authorIds} placeholder="khli-editorial" />
            </label>
            <label class="check">
              <input type="checkbox" bind:checked={form.featured} />
              <span class="t-micro">Featured บนหน้าแรก</span>
            </label>
          </section>
        {/if}
      </div>
    </div>

    {#if showPreview}
      <aside class="preview" aria-label="พรีวิวบทความ">
        <div class="preview-bar">
          <span class="t-micro">พรีวิวสด</span>
          <button type="button" class="ghost t-micro" onclick={() => (showPreview = false)}>ปิด</button>
        </div>
        <div class="preview-scroll">
          <div class="preview-scale">
            <ArticleView article={previewArticle} preview />
          </div>
        </div>
      </aside>
    {/if}
  </div>
</div>

<MediaPicker bind:open={coverPickerOpen} onSelect={(url) => (form.coverImage = url)} />

<style>
  .editor {
    display: grid;
    gap: 0;
    margin-inline: calc(-1 * var(--margin));
  }

  .topbar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
    align-items: center;
    justify-content: space-between;
    padding: 10px var(--margin);
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
    position: sticky;
    top: 49px; /* under .admin-top */
    z-index: 8;
    background: color-mix(in srgb, var(--paper) 96%, transparent);
    backdrop-filter: blur(8px);
  }

  .topbar-left,
  .topbar-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .back {
    text-decoration: none;
    color: inherit;
    opacity: 0.7;
  }

  .pill {
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 2px 8px;
    border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
  }

  .pill[data-status='published'] {
    border-color: color-mix(in srgb, var(--green) 70%, var(--ink));
  }

  .note {
    opacity: 0.7;
  }

  .ghost,
  .solid {
    appearance: none;
    border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
    background: transparent;
    color: inherit;
    padding: 6px 10px;
    cursor: pointer;
    text-decoration: none;
    line-height: 1.2;
  }

  .ghost:disabled,
  .solid:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .ghost.is-on,
  .solid {
    background: var(--ink);
    color: var(--paper);
    border-color: var(--ink);
  }

  .ghost.danger {
    color: #b00020;
    border-color: color-mix(in srgb, #b00020 35%, transparent);
  }

  .stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-height: calc(100vh - 120px);
  }

  .editor.preview-open .stage {
    grid-template-columns: minmax(0, 1fr) minmax(320px, 0.95fr);
  }

  .compose {
    padding: 20px var(--margin) 64px;
    max-width: 820px;
  }

  .editor.preview-open .compose {
    max-width: none;
    border-right: 1px solid color-mix(in srgb, var(--ink) 10%, transparent);
  }

  .title-block {
    margin-bottom: 18px;
  }

  .title-input {
    width: 100%;
    border: 0;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: clamp(1.35rem, 2.4vw, 1.85rem);
    font-weight: 600;
    line-height: 1.25;
    padding: 4px 0 10px;
  }

  .title-input:focus {
    outline: none;
    border-bottom-color: var(--ink);
  }

  .deck {
    margin-top: 8px;
  }

  .mute {
    opacity: 0.55;
  }

  .tabs {
    display: flex;
    gap: 0;
    overflow-x: auto;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
    margin-bottom: 22px;
  }

  .tab {
    appearance: none;
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    color: inherit;
    opacity: 0.5;
    padding: 10px 14px;
    cursor: pointer;
    white-space: nowrap;
  }

  .tab.is-active {
    opacity: 1;
    border-bottom-color: var(--ink);
  }

  .panel {
    min-height: 280px;
  }

  .stack {
    display: grid;
    gap: 16px;
  }

  .stack.two-col {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: start;
  }

  .col {
    display: grid;
    gap: 12px;
  }

  label {
    display: grid;
    gap: 6px;
  }

  .cover-block,
  .media-card {
    display: grid;
    gap: 12px;
    padding: 14px;
    border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
    background: color-mix(in srgb, var(--ink) 1.5%, var(--paper));
  }

  .cover-head,
  .section-toolbar {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: baseline;
  }

  .section-toolbar.tight {
    align-items: center;
  }

  .inline-actions,
  .row-actions,
  .mini-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .file {
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }

  .file input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  .cover-preview {
    aspect-ratio: 16 / 9;
    border: 1px dashed color-mix(in srgb, var(--ink) 22%, transparent);
    display: grid;
    place-items: center;
    overflow: hidden;
    background: color-mix(in srgb, var(--ink) 3%, transparent);
  }

  .cover-preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .media-cards,
  .list {
    display: grid;
    gap: 10px;
  }

  .idx {
    opacity: 0.5;
    min-width: 1.25rem;
  }

  .list-item {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 8px;
    align-items: start;
  }

  .tip {
    margin-top: -4px;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .settings {
    max-width: 520px;
  }

  .preview {
    display: grid;
    grid-template-rows: auto 1fr;
    border-left: 1px solid color-mix(in srgb, var(--ink) 10%, transparent);
    background: color-mix(in srgb, var(--ink) 2%, var(--paper));
    min-height: 0;
    position: sticky;
    top: 98px;
    max-height: calc(100vh - 98px);
  }

  .preview-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 10%, transparent);
  }

  .preview-scroll {
    overflow: auto;
    min-height: 0;
  }

  .preview-scale {
    zoom: 0.68;
    transform-origin: top left;
  }

  .danger {
    color: #b00020;
  }

  @media (max-width: 980px) {
    .editor.preview-open .stage {
      grid-template-columns: 1fr;
    }

    .preview {
      position: fixed;
      inset: 0;
      z-index: 40;
      max-height: none;
      background: var(--paper);
    }

    .preview-scale {
      zoom: 1;
    }

    .stack.two-col,
    .grid-2 {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .list-item {
      grid-template-columns: 1fr;
    }

    .mini-actions {
      justify-content: flex-end;
    }
  }

  .body-tab {
    max-width: 720px;
  }
</style>
