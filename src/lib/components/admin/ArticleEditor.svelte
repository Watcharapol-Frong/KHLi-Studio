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

  type Status = 'draft' | 'published';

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
    takeaways: string;
    sources: string;
    infographicsJson: string;
    sectionsJson: string;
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

  function emptySection(): ArticleSection {
    return { heading: '', paragraphs: [''] };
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
        takeaways: '',
        sources: '',
        infographicsJson: '[]',
        sectionsJson: JSON.stringify([emptySection(), emptySection()], null, 2),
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
      takeaways: a.takeaways.join('\n'),
      sources: a.sources.join('\n'),
      infographicsJson: JSON.stringify(a.infographics, null, 2),
      sectionsJson: JSON.stringify(a.sections, null, 2),
      status: a.status === 'draft' ? 'draft' : 'published'
    };
  }

  let form = $state<EditorModel>(toModel(null));
  let message = $state('');
  let saving = $state(false);
  let uploading = $state(false);
  let hydratedId = $state<string | null>(null);

  $effect(() => {
    const id = article?.id ?? null;
    if (id !== hydratedId) {
      form = toModel(article);
      hydratedId = id;
    }
  });

  function lines(value: string): string[] {
    return value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function uploadFile(file: File): Promise<string> {
    const body = new FormData();
    body.set('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const data = (await res.json()) as { error?: string; url?: string };
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    if (!data.url) throw new Error('Upload missing url');
    return data.url;
  }

  async function onCoverUpload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    uploading = true;
    message = '';
    try {
      form.coverImage = await uploadFile(file);
      message = 'อัปโหลด cover แล้ว';
    } catch (err) {
      message = err instanceof Error ? err.message : 'Upload failed';
    } finally {
      uploading = false;
      input.value = '';
    }
  }

  async function save(nextStatus: Status) {
    saving = true;
    message = '';
    try {
      let infographics: ArticleFigure[];
      let sections: ArticleSection[];
      try {
        infographics = JSON.parse(form.infographicsJson) as ArticleFigure[];
        sections = JSON.parse(form.sectionsJson) as ArticleSection[];
      } catch {
        throw new Error('infographics หรือ sections ไม่ใช่ JSON ที่ถูกต้อง');
      }

      if (sections.length < 2) {
        throw new Error('ต้องมีอย่างน้อย 2 sections');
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
        takeaways: lines(form.takeaways),
        sources: lines(form.sources),
        infographics,
        sections,
        status: nextStatus
      };

      const isEdit = mode === 'edit' && form.id;
      const res = await fetch(isEdit ? `/api/admin/articles/${form.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = (await res.json()) as { error?: string; article?: { id: string } };
      if (!res.ok) throw new Error(data.error || 'Save failed');

      message = nextStatus === 'published' ? 'Published แล้ว' : 'บันทึก Draft แล้ว';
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

<form class="editor" onsubmit={(e) => e.preventDefault()}>
  <div class="row two">
    <label>
      <span class="t-micro">Title</span>
      <input class="text-input" bind:value={form.title} required />
    </label>
    <label>
      <span class="t-micro">Slug</span>
      <input class="text-input" bind:value={form.slug} required />
    </label>
  </div>

  <label>
    <span class="t-micro">Subtitle</span>
    <input class="text-input" bind:value={form.subtitle} />
  </label>

  <div class="row three">
    <label>
      <span class="t-micro">Category</span>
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
    <label>
      <span class="t-micro">Published at</span>
      <input class="text-input" type="date" bind:value={form.publishedAt} />
    </label>
  </div>

  <div class="row three">
    <label>
      <span class="t-micro">Read time</span>
      <input class="text-input" bind:value={form.readTime} />
    </label>
    <label>
      <span class="t-micro">Author IDs (comma)</span>
      <input class="text-input" bind:value={form.authorIds} />
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={form.featured} />
      <span class="t-micro">Featured</span>
    </label>
  </div>

  <label>
    <span class="t-micro">Summary</span>
    <textarea class="text-input" rows="3" bind:value={form.summary}></textarea>
  </label>

  <div class="row two">
    <label>
      <span class="t-micro">Cover image URL</span>
      <input class="text-input" bind:value={form.coverImage} />
    </label>
    <label>
      <span class="t-micro">Upload cover</span>
      <input class="text-input" type="file" accept="image/*" onchange={onCoverUpload} disabled={uploading} />
    </label>
  </div>

  <label>
    <span class="t-micro">Cover alt</span>
    <input class="text-input" bind:value={form.coverAlt} />
  </label>

  <label>
    <span class="t-micro">Takeaways (one per line)</span>
    <textarea class="text-input" rows="5" bind:value={form.takeaways}></textarea>
  </label>

  <label>
    <span class="t-micro">Sources / footnotes (one per line)</span>
    <textarea class="text-input" rows="4" bind:value={form.sources}></textarea>
  </label>

  <label>
    <span class="t-micro">Infographics JSON</span>
    <textarea class="text-input mono" rows="6" bind:value={form.infographicsJson}></textarea>
  </label>

  <label>
    <span class="t-micro">Sections JSON (≥2)</span>
    <textarea class="text-input mono" rows="16" bind:value={form.sectionsJson}></textarea>
  </label>

  <div class="actions">
    <button type="button" class="btn-text t-small" disabled={saving} onclick={() => save('draft')}>
      (Save draft)
    </button>
    <button type="button" class="btn-text t-small" disabled={saving} onclick={() => save('published')}>
      (Publish)
    </button>
    {#if mode === 'edit'}
      <button type="button" class="btn-text t-small danger" onclick={remove}>(Delete)</button>
      <a class="btn-text t-small" href="/articles/{form.slug}" target="_blank" rel="noopener">(ดูหน้าสาธารณะ)</a>
    {/if}
  </div>

  {#if message}
    <p class="t-micro status" aria-live="polite">{message}</p>
  {/if}
</form>

<style>
  .editor {
    display: grid;
    gap: 16px;
  }
  label {
    display: grid;
    gap: 6px;
  }
  .row.two {
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr 1fr;
  }
  .row.three {
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr 1fr 1fr;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-top: 22px;
  }
  .mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
  }
  .danger {
    color: #b00020;
  }
  .status {
    margin-top: 8px;
  }
  @media (max-width: 720px) {
    .row.two,
    .row.three {
      grid-template-columns: 1fr;
    }
  }
</style>
