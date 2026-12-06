<script lang="ts">
  import { onMount } from 'svelte';
  import { beforeNavigate, goto, invalidate } from '$app/navigation';
  import { page } from '$app/state';
  import {
    type Article,
    type ArticleCategory,
    type ArticleFigure,
    type ArticleSection
  } from '$lib/data/articles';
  import type { TopicId } from '$lib/data/site';
  import { chipStyle } from '$lib/data/badgeColors';
  import { SHOW_TAGS } from '$lib/data/features';
  import ArticleView from '$lib/components/articles/ArticleView.svelte';
  import BlockBodyEditor from './BlockBodyEditor.svelte';
  import FigureField from './FigureField.svelte';
  import MediaPicker from './MediaPicker.svelte';

  type Status = 'draft' | 'published';
  type SaveState = 'idle' | 'saving' | 'saved' | 'error';

  interface EditorModel {
    id?: string;
    slug: string;
    title: string;
    subtitle: string;
    topic: TopicId;
    category: ArticleCategory;
    topics: string[];
    publishedAt: string;
    readTime: string;
    authorIds: string;
    featured: boolean;
    coverImage: string;
    coverAlt: string;
    cardImage: string;
    cardAlt: string;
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


  const SEO_TITLE_MAX = 60;
  const SEO_DESC_MAX = 160;
  const AUTOSAVE_MS = 5000;

  function emptyFigure(): ArticleFigure {
    return { src: '', alt: '', caption: '', showOnHome: false };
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
        topics: [],
        publishedAt: new Date().toISOString().slice(0, 10),
        readTime: '5 min read',
        authorIds: 'khli-editorial',
        featured: false,
        coverImage: '',
        coverAlt: '',
        cardImage: '',
        cardAlt: '',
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
      topics: [...(a.topics ?? [])],
      publishedAt: a.publishedAt,
      readTime: a.readTime,
      authorIds: a.authorIds.join(', '),
      featured: Boolean(a.featured),
      coverImage: a.coverImage,
      coverAlt: a.coverAlt,
      cardImage: a.cardImage ?? '',
      cardAlt: a.cardAlt ?? '',
      summary: a.summary,
      takeaways: a.takeaways.length ? [...a.takeaways] : [''],
      sources: a.sources.length ? [...a.sources] : [''],
      infographics: a.infographics.length
        ? a.infographics.map((f) => ({ ...f, caption: f.caption ?? '', showOnHome: Boolean(f.showOnHome) }))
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
  // svelte-ignore state_referenced_locally
  let savedSnapshot = $state(JSON.stringify(form));
  let saveState = $state<SaveState>('idle');
  let savedAt = $state<Date | null>(null);
  let message = $state('');
  let uploadingKey = $state<string | null>(null);
  let coverPickerOpen = $state(false);
  let cardPickerOpen = $state(false);
  type Term = { name: string; color: string };
  let adding = $state<null | 'category' | 'topic'>(null);
  let newTerm = $state('');
  let termError = $state('');
  let extraCats = $state<Term[]>([]);
  let extraTopics = $state<Term[]>([]);
  let topicQuery = $state('');

  const tax = $derived(
    (page.data.taxonomy as { categories: Term[]; topics: Term[] } | undefined) ?? { categories: [], topics: [] }
  );

  function mergeTerms(base: Term[], extra: Term[]): Term[] {
    const seen = new Set(base.map((t) => t.name));
    return [...base, ...extra.filter((t) => !seen.has(t.name))];
  }

  const categoryTerms = $derived(mergeTerms(tax.categories, extraCats));
  const categoryOptions = $derived.by(() => {
    const list = categoryTerms.map((t) => t.name);
    if (form.category && !list.includes(form.category)) list.push(form.category);
    return list;
  });
  const categoryColor = $derived(categoryTerms.find((t) => t.name === form.category)?.color);
  const topicTerms = $derived(mergeTerms(tax.topics, extraTopics));
  const topicColor = (name: string) => topicTerms.find((t) => t.name === name)?.color;
  const topicSuggestions = $derived(
    topicTerms.filter(
      (t) => !form.topics.includes(t.name) && t.name.toLowerCase().includes(topicQuery.trim().toLowerCase())
    )
  );

  function toggleTopic(name: string) {
    form.topics = form.topics.includes(name) ? form.topics.filter((t) => t !== name) : [...form.topics, name];
  }

  async function addTerm(kind: 'category' | 'topic', rawName: string) {
    termError = '';
    const name = rawName.trim();
    if (!name) return;
    const existing = (kind === 'category' ? categoryTerms : topicTerms).find((t) => t.name === name);
    if (existing) {
      if (kind === 'category') form.category = name;
      else if (!form.topics.includes(name)) form.topics = [...form.topics, name];
      newTerm = '';
      topicQuery = '';
      adding = null;
      return;
    }
    const res = await fetch(`/api/admin/taxonomy/${kind === 'category' ? 'categories' : 'topics'}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const data = (await res.json()) as { name?: string; items?: Term[]; error?: string };
    if (!res.ok || !data.name) {
      termError = data.error || 'เพิ่มไม่สำเร็จ';
      return;
    }
    const created = data.items?.find((t) => t.name === data.name) ?? { name: data.name, color: 'aqua' };
    if (kind === 'category') {
      extraCats = [...extraCats, created];
      form.category = created.name;
    } else {
      extraTopics = [...extraTopics, created];
      form.topics = [...form.topics, created.name];
    }
    newTerm = '';
    topicQuery = '';
    adding = null;
    void invalidate('admin:taxonomy');
  }

  let showPreview = $state(false);
  let inspectorOpen = $state(false);
  let dragOver = $state(false);
  let titleEl: HTMLTextAreaElement | undefined = $state();
  let deckEl: HTMLTextAreaElement | undefined = $state();
  // svelte-ignore state_referenced_locally
  let slugTouched = $state(mode === 'edit');
  let autosaveTimer = 0;

  const dirty = $derived(JSON.stringify(form) !== savedSnapshot);
  const isPublished = $derived(form.status === 'published');
  const saving = $derived(saveState === 'saving');

  /* ---------- helpers ---------- */

  function slugify(text: string) {
    return text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9ก-๙]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  function cleanList(items: string[]): string[] {
    return items.map((s) => s.trim()).filter(Boolean);
  }

  function cleanFigure(f: ArticleFigure | undefined): ArticleFigure | undefined {
    if (!f?.src?.trim()) return undefined;
    return {
      src: f.src.trim(),
      alt: f.alt.trim(),
      ...(f.caption?.trim() ? { caption: f.caption.trim() } : {}),
      ...(f.showOnHome ? { showOnHome: true } : {})
    };
  }

  function cleanSections(list: ArticleSection[], fallbackHeading = ''): ArticleSection[] {
    return list.map((section) => {
      const cleaned: ArticleSection = {
        heading: section.heading.trim() || fallbackHeading,
        paragraphs: cleanList(section.paragraphs)
      };
      const callout = section.callout?.trim();
      if (callout) cleaned.callout = callout;
      const figure = cleanFigure(section.figure);
      if (figure) cleaned.figure = figure;
      return cleaned;
    });
  }

  function moveItem<T>(list: T[], index: number, delta: number): T[] {
    const next = index + delta;
    if (next < 0 || next >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    return copy;
  }

  function autosize(el: HTMLTextAreaElement | undefined) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }

  function autosizeAction(el: HTMLTextAreaElement) {
    const run = () => autosize(el);
    queueMicrotask(run);
    el.addEventListener('input', run);
    return { destroy: () => el.removeEventListener('input', run) };
  }

  const timeFmt = new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' });

  /* ---------- derived info ---------- */

  const bodyChars = $derived(
    form.sections.reduce(
      (n, s) =>
        n + s.heading.length + s.paragraphs.reduce((m, p) => m + p.length, 0) + (s.callout?.length ?? 0),
      0
    )
  );
  // Thai has no word spaces; ~900 chars/min is a comfortable reading pace.
  const estimatedMinutes = $derived(Math.max(1, Math.round(bodyChars / 900)));

  const checks = $derived.by(() => {
    const sections = cleanSections(form.sections);
    return [
      { ok: form.title.trim() !== '', label: 'มีชื่อเรื่อง' },
      { ok: form.slug.trim() !== '', label: 'มี slug (ที่อยู่หน้า)' },
      { ok: form.coverImage.trim() !== '', label: 'มีภาพปก' },
      {
        ok: sections.length >= 2 && sections.every((s) => s.heading && s.paragraphs.length > 0),
        label: 'อย่างน้อย 2 หัวข้อ และทุกหัวข้อมีเนื้อหา'
      },
      { ok: cleanList(form.takeaways).length >= 1, label: 'มีประเด็นสำคัญอย่างน้อย 1 ข้อ' },
      { ok: form.infographics.some((f) => f.src.trim()), label: 'มีอินโฟกราฟิกอย่างน้อย 1 ภาพ' },
      { ok: form.summary.trim() !== '', label: 'มีคำอธิบายสั้น (SEO)', optional: true }
    ];
  });
  const blockers = $derived(checks.filter((c) => !c.ok && !c.optional));
  const readyToPublish = $derived(blockers.length === 0);

  const previewArticle = $derived.by((): Article => {
    const sections = cleanSections(form.sections, 'หัวข้อ');
    return {
      id: form.id ?? 'preview',
      slug: form.slug || 'preview',
      title: form.title || 'ชื่อบทความ',
      subtitle: form.subtitle,
      topic: form.topic,
      category: form.category,
      topics: [...form.topics],
      publishedAt: form.publishedAt,
      readTime: form.readTime,
      authorIds: form.authorIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      coverImage: form.coverImage.trim(),
      coverAlt: form.coverAlt.trim(),
      cardImage: form.cardImage.trim(),
      cardAlt: form.cardAlt.trim(),
      summary: form.summary.trim(),
      takeaways: cleanList(form.takeaways),
      sources: cleanList(form.sources),
      infographics: form.infographics.map(cleanFigure).filter((f): f is ArticleFigure => !!f),
      sections: sections.length ? sections : [{ heading: 'หัวข้อ', paragraphs: ['เริ่มเขียนเนื้อหา…'] }]
    };
  });

  const saveLabel = $derived.by(() => {
    if (saveState === 'saving') return 'กำลังบันทึก…';
    if (saveState === 'error') return 'บันทึกไม่สำเร็จ';
    if (dirty) return mode === 'create' && !form.id ? 'ยังไม่ได้บันทึก' : 'มีการแก้ไขที่ยังไม่บันทึก';
    if (savedAt) return `บันทึกแล้ว ${timeFmt.format(savedAt)} น.`;
    return mode === 'edit' ? 'บันทึกล่าสุดแล้ว' : 'ร่างใหม่';
  });

  /* ---------- upload ---------- */

  async function uploadFile(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) throw new Error(data.error || 'อัปโหลดไม่สำเร็จ');
    return data.url;
  }

  async function handleUpload(key: string, file: File | undefined, apply: (url: string) => void) {
    if (!file) return;
    uploadingKey = key;
    message = '';
    try {
      apply(await uploadFile(file));
    } catch (err) {
      message = err instanceof Error ? err.message : 'อัปโหลดไม่สำเร็จ';
    } finally {
      uploadingKey = null;
    }
  }

  function onCoverDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void handleUpload('cover', file, (url) => (form.coverImage = url));
    }
  }

  /* ---------- save ---------- */

  function buildPayload(nextStatus: Status) {
    return {
      id: form.id,
      slug: form.slug.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      topic: form.topic,
      category: form.category,
      topics: [...form.topics],
      publishedAt: form.publishedAt.trim(),
      readTime: form.readTime.trim(),
      authorIds: form.authorIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      coverImage: form.coverImage.trim(),
      coverAlt: form.coverAlt.trim(),
      cardImage: form.cardImage.trim(),
      cardAlt: form.cardAlt.trim(),
      summary: form.summary.trim(),
      takeaways: cleanList(form.takeaways),
      sources: cleanList(form.sources),
      infographics: form.infographics.map(cleanFigure).filter((f): f is ArticleFigure => !!f),
      sections: cleanSections(form.sections),
      status: nextStatus
    };
  }

  async function save(nextStatus: Status, opts: { auto?: boolean } = {}) {
    if (saving) return;
    window.clearTimeout(autosaveTimer);
    message = '';

    if (!form.slug.trim() && form.title.trim()) form.slug = slugify(form.title);

    if (!form.title.trim() || !form.slug.trim()) {
      if (!opts.auto) {
        message = 'ใส่ชื่อเรื่องก่อน แล้วค่อยบันทึก';
        titleEl?.focus();
      }
      return;
    }

    if (nextStatus === 'published' && !readyToPublish) {
      message = `ยังเผยแพร่ไม่ได้: ${blockers.map((b) => b.label).join(', ')}`;
      inspectorOpen = true;
      return;
    }

    const snapshotAtSave = JSON.stringify({ ...form, status: nextStatus });
    saveState = 'saving';
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(isEdit ? `/api/admin/articles/${form.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(buildPayload(nextStatus))
      });
      const data = (await res.json()) as { article?: Article & { status?: Status }; error?: string };
      if (!res.ok) throw new Error(data.error || 'บันทึกไม่สำเร็จ');

      const wasPublished = form.status === 'published';
      form.status = nextStatus;
      savedSnapshot = snapshotAtSave;
      savedAt = new Date();
      saveState = 'saved';

      if (!opts.auto) {
        if (nextStatus === 'published') message = wasPublished ? 'อัปเดตบทความแล้ว' : 'เผยแพร่แล้ว 🎉';
        else if (wasPublished) message = 'ย้ายกลับเป็นฉบับร่างแล้ว';
      }

      if (!isEdit && data.article?.id) {
        form.id = data.article.id;
        savedSnapshot = JSON.stringify(form);
        await goto(`/admin/articles/${data.article.id}`, { replaceState: true });
      }
    } catch (err) {
      saveState = 'error';
      message = err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ';
    }
  }

  // Quiet autosave for drafts that already exist. Published articles never autosave,
  // so half-finished edits don't go live.
  $effect(() => {
    if (!dirty || !form.id || form.status !== 'draft' || saving) return;
    window.clearTimeout(autosaveTimer);
    autosaveTimer = window.setTimeout(() => void save('draft', { auto: true }), AUTOSAVE_MS);
    return () => window.clearTimeout(autosaveTimer);
  });

  async function remove() {
    if (!form.id) return;
    if (!confirm('ลบบทความนี้ถาวร? ย้อนกลับไม่ได้')) return;
    const res = await fetch(`/api/admin/articles/${form.id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      message = data.error || 'ลบไม่สำเร็จ';
      return;
    }
    savedSnapshot = JSON.stringify(form);
    await goto('/admin');
  }

  function primaryAction() {
    void save('published');
  }

  /* ---------- guards & shortcuts ---------- */

  beforeNavigate((nav) => {
    if (!dirty || saving) return;
    if (nav.type === 'leave') {
      nav.cancel();
      return;
    }
    if (!confirm('มีการแก้ไขที่ยังไม่บันทึก ออกจากหน้านี้เลยไหม?')) nav.cancel();
  });

  onMount(() => {
    if (mode === 'create') titleEl?.focus();

    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void save(form.status);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        showPreview = !showPreview;
      } else if (mod && e.key === '.') {
        e.preventDefault();
        inspectorOpen = !inspectorOpen;
      } else if (e.key === 'Escape') {
        if (inspectorOpen && window.matchMedia('(max-width: 1100px)').matches) inspectorOpen = false;
        else if (showPreview) showPreview = false;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(autosaveTimer);
    };
  });

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';
</script>

<svelte:window
  onbeforeunload={(e) => {
    if (dirty) e.preventDefault();
  }}
/>

<div class="editor" class:inspector-open={inspectorOpen} class:previewing={showPreview}>
  <!-- ===== Top bar ===== -->
  <header class="bar">
    <div class="bar-left">
      <a class="a-btn is-quiet is-sm back" href="/admin" title="กลับไปรายการบทความ">
        <span aria-hidden="true">←</span><span class="back-text">บทความ</span>
      </a>
      <span class="a-status" data-status={form.status}>
        {isPublished ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
      </span>
      <span class="save-state" data-state={dirty && saveState !== 'saving' ? 'dirty' : saveState} aria-live="polite">
        {saveLabel}
      </span>
    </div>

    <div class="bar-right">
      <button
        type="button"
        class="a-btn is-sm"
        class:is-on={showPreview}
        aria-pressed={showPreview}
        onclick={() => (showPreview = !showPreview)}
        title="พรีวิว ({modKey}⇧P)"
      >
        {showPreview ? 'กลับไปแก้ไข' : 'พรีวิว'}
      </button>
      <button
        type="button"
        class="a-btn is-sm inspector-toggle"
        aria-pressed={inspectorOpen}
        aria-controls="inspector"
        onclick={() => (inspectorOpen = !inspectorOpen)}
        title="รายละเอียดบทความ ({modKey}.)"
      >
        รายละเอียด
        {#if blockers.length}<span class="dot" aria-label="ยังมีข้อที่ต้องกรอก"></span>{/if}
      </button>
      {#if !isPublished}
        <button
          type="button"
          class="a-btn is-sm"
          disabled={saving || (!dirty && !!form.id)}
          onclick={() => save('draft')}
          title="บันทึกร่าง ({modKey}S)"
        >
          บันทึกร่าง
        </button>
      {/if}
      <button
        type="button"
        class="a-btn is-primary is-sm"
        disabled={saving || (isPublished && !dirty)}
        onclick={primaryAction}
        title={isPublished ? `อัปเดตบทความ (${modKey}S)` : 'เผยแพร่บทความ'}
      >
        {isPublished ? 'อัปเดต' : 'เผยแพร่'}
      </button>
    </div>
  </header>

  {#if message}
    <div class="toast" class:is-error={saveState === 'error' || message.startsWith('ยัง') || message.startsWith('ใส่')} role="status">
      <span>{message}</span>
      <button type="button" class="a-btn is-quiet is-sm is-icon" aria-label="ปิดข้อความ" onclick={() => (message = '')}>×</button>
    </div>
  {/if}

  <div class="workspace">
    <!-- ===== Canvas ===== -->
    <div class="canvas">
      {#if showPreview}
        <div class="preview" data-surface="paper">
          <ArticleView article={previewArticle} preview />
        </div>
      {:else}
        <article class="paper">
          <!-- Cover -->
          <div
            class="cover"
            class:has-image={!!form.coverImage}
            class:is-drag={dragOver}
            role="group"
            aria-label="ภาพปก"
            ondragover={(e) => {
              e.preventDefault();
              dragOver = true;
            }}
            ondragleave={() => (dragOver = false)}
            ondrop={onCoverDrop}
          >
            {#if form.coverImage}
              <img src={form.coverImage} alt={form.coverAlt} />
            {/if}
            <div class="cover-actions">
              {#if uploadingKey === 'cover'}
                <span class="cover-hint">กำลังอัปโหลดภาพปก…</span>
              {:else}
                {#if !form.coverImage}
                  <span class="cover-hint">ลากรูปมาวาง หรือ</span>
                {/if}
                <label class="a-btn is-sm a-file">
                  {form.coverImage ? 'เปลี่ยนภาพปก' : 'อัปโหลดภาพปก'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
                    disabled={uploadingKey !== null}
                    onchange={(e) => {
                      const input = e.currentTarget;
                      void handleUpload('cover', input.files?.[0], (url) => (form.coverImage = url)).finally(
                        () => (input.value = '')
                      );
                    }}
                  />
                </label>
                <button type="button" class="a-btn is-sm" onclick={() => (coverPickerOpen = true)}>
                  เลือกจากคลัง
                </button>
                {#if form.coverImage}
                  <button type="button" class="a-btn is-sm is-danger" onclick={() => (form.coverImage = '')}>
                    เอาออก
                  </button>
                {/if}
              {/if}
            </div>
          </div>
          {#if form.coverImage}
            <input
              class="cover-alt"
              bind:value={form.coverAlt}
              placeholder="คำอธิบายภาพปก (สำหรับผู้ใช้โปรแกรมอ่านหน้าจอ)"
              aria-label="คำอธิบายภาพปก"
            />
          {/if}

          <!-- Meta line -->
          <p class="kicker">
            <span>{form.category}</span>
            <span aria-hidden="true">·</span>
            <span>{form.readTime || `${estimatedMinutes} min read`}</span>
          </p>

          <!-- Title & deck -->
          <textarea
            class="title"
            rows="1"
            placeholder="ชื่อบทความ"
            aria-label="ชื่อบทความ"
            bind:this={titleEl}
            bind:value={form.title}
            use:autosizeAction
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                deckEl?.focus();
              }
            }}
            oninput={() => {
              if (!slugTouched) form.slug = slugify(form.title);
            }}
          ></textarea>
          <textarea
            class="deck"
            rows="1"
            placeholder="คำโปรย สรุปเรื่องในประโยคเดียว"
            aria-label="คำโปรย"
            bind:this={deckEl}
            bind:value={form.subtitle}
            use:autosizeAction
            onkeydown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
          ></textarea>

          <hr class="rule" />

          <!-- Body -->
          <BlockBodyEditor bind:sections={form.sections} {uploadingKey} onUpload={handleUpload} />

          <!-- Takeaways -->
          <section class="extra" aria-labelledby="takeaways-h">
            <div class="extra-head">
              <h2 id="takeaways-h">ประเด็นสำคัญ</h2>
              <span class="a-help">แสดงเป็นกล่องสรุปท้ายบทความ</span>
            </div>
            <ol class="items">
              {#each form.takeaways as _, i (i)}
                <li class="item">
                  <span class="num">{i + 1}</span>
                  <textarea
                    class="item-input"
                    rows="1"
                    bind:value={form.takeaways[i]}
                    use:autosizeAction
                    placeholder="ประเด็นที่ผู้อ่านควรจำ"
                    aria-label={`ประเด็นที่ ${i + 1}`}
                    onkeydown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        form.takeaways = [...form.takeaways.slice(0, i + 1), '', ...form.takeaways.slice(i + 1)];
                        queueMicrotask(() =>
                          (e.currentTarget.closest('ol')?.querySelectorAll('textarea')[i + 1] as HTMLTextAreaElement | undefined)?.focus()
                        );
                      }
                    }}
                  ></textarea>
                  <div class="item-tools">
                    <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === 0} aria-label="เลื่อนขึ้น" onclick={() => (form.takeaways = moveItem(form.takeaways, i, -1))}>↑</button>
                    <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === form.takeaways.length - 1} aria-label="เลื่อนลง" onclick={() => (form.takeaways = moveItem(form.takeaways, i, 1))}>↓</button>
                    <button type="button" class="a-btn is-quiet is-sm is-icon is-danger" disabled={form.takeaways.length <= 1} aria-label="ลบประเด็นนี้" onclick={() => (form.takeaways = form.takeaways.filter((__, idx) => idx !== i))}>×</button>
                  </div>
                </li>
              {/each}
            </ol>
            <button type="button" class="a-btn is-quiet is-sm add" onclick={() => (form.takeaways = [...form.takeaways, ''])}>
              ＋ เพิ่มประเด็น
            </button>
          </section>

          <!-- Sources -->
          <section class="extra" aria-labelledby="sources-h">
            <div class="extra-head">
              <h2 id="sources-h">แหล่งอ้างอิง</h2>
              <span class="a-help">อ้างในเนื้อหาด้วย [1], [2] ตามลำดับนี้</span>
            </div>
            <ol class="items">
              {#each form.sources as _, i (i)}
                <li class="item">
                  <span class="num">[{i + 1}]</span>
                  <textarea
                    class="item-input small"
                    rows="1"
                    bind:value={form.sources[i]}
                    use:autosizeAction
                    placeholder="ชื่อแหล่ง ผู้เขียน ปี หรือลิงก์"
                    aria-label={`แหล่งอ้างอิงที่ ${i + 1}`}
                  ></textarea>
                  <div class="item-tools">
                    <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === 0} aria-label="เลื่อนขึ้น" onclick={() => (form.sources = moveItem(form.sources, i, -1))}>↑</button>
                    <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === form.sources.length - 1} aria-label="เลื่อนลง" onclick={() => (form.sources = moveItem(form.sources, i, 1))}>↓</button>
                    <button type="button" class="a-btn is-quiet is-sm is-icon is-danger" disabled={form.sources.length <= 1} aria-label="ลบแหล่งนี้" onclick={() => (form.sources = form.sources.filter((__, idx) => idx !== i))}>×</button>
                  </div>
                </li>
              {/each}
            </ol>
            <button type="button" class="a-btn is-quiet is-sm add" onclick={() => (form.sources = [...form.sources, ''])}>
              ＋ เพิ่มแหล่งอ้างอิง
            </button>
          </section>

          <p class="foot a-help">
            ประมาณ {bodyChars.toLocaleString('th-TH')} ตัวอักษร · อ่านราว {estimatedMinutes} นาที ·
            <kbd class="a-kbd">{modKey}</kbd><kbd class="a-kbd">S</kbd> บันทึก
          </p>
        </article>
      {/if}
    </div>

    <!-- ===== Inspector ===== -->
    {#if inspectorOpen}
      <button type="button" class="scrim" aria-label="ปิดแผงรายละเอียด" onclick={() => (inspectorOpen = false)}></button>
    {/if}
    <aside id="inspector" class="inspector" aria-label="รายละเอียดบทความ">
      <div class="insp-head">
        <h2>รายละเอียด</h2>
        <button type="button" class="a-btn is-quiet is-sm is-icon close-insp" aria-label="ปิด" onclick={() => (inspectorOpen = false)}>×</button>
      </div>

      <!-- Readiness -->
      <section class="group">
        <h3>{readyToPublish ? 'พร้อมเผยแพร่' : 'ก่อนเผยแพร่'}</h3>
        <ul class="checks">
          {#each checks as c}
            <li class:ok={c.ok} class:optional={c.optional}>
              <span class="tick" aria-hidden="true">{c.ok ? '✓' : c.optional ? '–' : '○'}</span>
              <span>{c.label}{c.optional && !c.ok ? ' (แนะนำ)' : ''}</span>
            </li>
          {/each}
        </ul>
      </section>

      <!-- Publishing -->
      <section class="group">
        <h3>การเผยแพร่</h3>
        <div class="a-field">
          <label class="a-label" for="f-date">วันที่เผยแพร่</label>
          <input id="f-date" class="a-input" type="date" bind:value={form.publishedAt} />
        </div>
        <label class="switch">
          <input type="checkbox" bind:checked={form.featured} />
          <span class="track" aria-hidden="true"></span>
          <span>ปักเป็นบทความแนะนำบนหน้าแรก</span>
        </label>
        <div class="row-btns">
          {#if form.id && isPublished}
            <a class="a-btn is-sm" href="/articles/{form.slug}" target="_blank" rel="noopener">ดูบนเว็บ ↗</a>
            <button type="button" class="a-btn is-sm" disabled={saving} onclick={() => save('draft')}>
              ย้ายกลับเป็นร่าง
            </button>
          {/if}
        </div>
      </section>

      <!-- URL & SEO -->
      <section class="group">
        <h3>ที่อยู่และการค้นหา</h3>
        <div class="a-field">
          <label class="a-label" for="f-slug">
            Slug
            {#if form.title}
              <button
                type="button"
                class="mini-link"
                onclick={() => {
                  form.slug = slugify(form.title);
                  slugTouched = false;
                }}>สร้างจากชื่อเรื่อง</button
              >
            {/if}
          </label>
          <div class="prefixed">
            <span>/articles/</span>
            <input
              id="f-slug"
              class="a-input"
              bind:value={form.slug}
              oninput={() => (slugTouched = true)}
              placeholder="ชื่อ-บทความ"
              spellcheck="false"
            />
          </div>
        </div>
        <div class="a-field">
          <label class="a-label" for="f-summary">
            คำอธิบายสั้น
            <span class="a-count" class:is-over={form.summary.length > SEO_DESC_MAX}>
              {form.summary.length}/{SEO_DESC_MAX}
            </span>
          </label>
          <textarea
            id="f-summary"
            class="a-input"
            rows="4"
            bind:value={form.summary}
            placeholder="ใช้ในรายการบทความ ผลการค้นหา และตอนแชร์ลิงก์"
          ></textarea>
        </div>
        <div class="serp" aria-label="ตัวอย่างในผลการค้นหา">
          <span class="serp-url">khli.studio › articles › {form.slug || '…'}</span>
          <span class="serp-title">{form.title || 'ชื่อบทความ'}{form.title.length > SEO_TITLE_MAX ? '' : ''}</span>
          <span class="serp-desc">{form.summary || form.subtitle || 'คำอธิบายสั้นจะแสดงตรงนี้'}</span>
        </div>
        {#if form.title.length > SEO_TITLE_MAX}
          <p class="a-help warn">ชื่อเรื่องยาว {form.title.length} ตัวอักษร ผลการค้นหาอาจตัดท้าย (แนะนำไม่เกิน {SEO_TITLE_MAX})</p>
        {/if}
      </section>

      <!-- Classification -->
      <section class="group">
        <h3>หมวด</h3>

        <div class="a-field">
          <label class="a-label" for="f-cat">
            เลือกหมวด <span class="a-help">หนึ่งบทความต่อหนึ่งหมวด</span>
            {#if form.category}<span class="chip" style={chipStyle(categoryColor)}>{form.category}</span>{/if}
          </label>
          <select id="f-cat" class="a-input" bind:value={form.category}>
            {#each categoryOptions as cat}
              <option value={cat}>{cat}</option>
            {/each}
          </select>
          {#if adding === 'category'}
            <form
              class="add-cat"
              onsubmit={(e) => {
                e.preventDefault();
                void addTerm('category', newTerm);
              }}
            >
              <input
                class="a-input"
                bind:value={newTerm}
                placeholder="ชื่อหมวดใหม่"
                aria-label="ชื่อหมวดใหม่"
                maxlength="60"
                onkeydown={(e) => {
                  if (e.key === 'Escape') {
                    e.stopPropagation();
                    adding = null;
                  }
                }}
              />
              <button type="submit" class="a-btn is-sm is-primary" disabled={!newTerm.trim()}>เพิ่ม</button>
              <button type="button" class="a-btn is-sm is-quiet" onclick={() => (adding = null)}>ยกเลิก</button>
            </form>
          {:else}
            <div class="row-btns">
              <button
                type="button"
                class="mini-link"
                onclick={() => {
                  adding = 'category';
                  newTerm = '';
                  termError = '';
                  queueMicrotask(() => (document.querySelector('.add-cat input') as HTMLInputElement | null)?.focus());
                }}>＋ เพิ่มหมวดใหม่</button
              >
              <a class="mini-link" href="/admin/topics">จัดการหมวด</a>
            </div>
          {/if}
        </div>

        {#if SHOW_TAGS}
        <div class="a-field">
          <label class="a-label" for="f-topics">แท็ก <span class="a-help">เลือกได้หลายอัน</span></label>
          {#if form.topics.length}
            <ul class="chosen" aria-label="แท็กที่เลือก">
              {#each form.topics as name}
                <li>
                  <span class="chip" style={chipStyle(topicColor(name))}>
                    {name}
                    <button type="button" class="chip-x" aria-label="เอาแท็ก {name} ออก" onclick={() => toggleTopic(name)}>×</button>
                  </span>
                </li>
              {/each}
            </ul>
          {/if}
          <input
            id="f-topics"
            class="a-input"
            bind:value={topicQuery}
            placeholder={topicTerms.length ? 'พิมพ์เพื่อค้นหรือสร้างแท็กใหม่' : 'พิมพ์ชื่อแท็กแรก แล้วกด Enter'}
            maxlength="60"
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const exact = topicSuggestions.find((t) => t.name === topicQuery.trim());
                void addTerm('topic', exact?.name ?? topicQuery);
              } else if (e.key === 'Backspace' && !topicQuery && form.topics.length) {
                form.topics = form.topics.slice(0, -1);
              }
            }}
          />
          {#if topicSuggestions.length || topicQuery.trim()}
            <div class="suggest" aria-label="แท็กที่มีอยู่">
              {#each topicSuggestions.slice(0, 12) as t}
                <button type="button" class="chip is-option" style={chipStyle(t.color)} onclick={() => toggleTopic(t.name)}>＋ {t.name}</button>
              {/each}
              {#if topicQuery.trim() && !topicTerms.some((t) => t.name === topicQuery.trim())}
                <button type="button" class="a-btn is-sm" onclick={() => addTerm('topic', topicQuery)}>
                  สร้างแท็ก "{topicQuery.trim()}"
                </button>
              {/if}
            </div>
          {/if}
          <a class="mini-link" href="/admin/tags">จัดการแท็ก</a>
        </div>
        {/if}
        {#if termError}<p class="a-help warn">{termError}</p>{/if}
      </section>

      <!-- Author & reading time -->
      <section class="group">
        <h3>ผู้เขียนและเวลาอ่าน</h3>
        <div class="a-field">
          <label class="a-label" for="f-authors">รหัสผู้เขียน</label>
          <input id="f-authors" class="a-input" bind:value={form.authorIds} placeholder="khli-editorial" />
          <span class="a-help">หลายคนให้คั่นด้วยจุลภาค</span>
        </div>
        <div class="a-field">
          <label class="a-label" for="f-read">
            เวลาอ่าน
            <button type="button" class="mini-link" onclick={() => (form.readTime = `${estimatedMinutes} min read`)}>
              ใช้ค่าประมาณ ({estimatedMinutes} นาที)
            </button>
          </label>
          <input id="f-read" class="a-input" bind:value={form.readTime} placeholder="5 min read" />
        </div>
      </section>

      <!-- Home card image -->
      <section class="group">
        <h3>ภาพการ์ดหน้าแรก</h3>
        <p class="a-help">ใช้ตอนบทความนี้ถูกปักเป็นบทความแนะนำบนหน้าแรก ถ้าไม่เลือก จะใช้ภาพปกแทน</p>
        <div class="card-pick">
          <div class="card-thumb">
            {#if form.cardImage || form.coverImage}
              <img src={form.cardImage || form.coverImage} alt="" />
            {:else}
              <span>ยังไม่มีภาพ</span>
            {/if}
          </div>
          <div class="card-side">
            <span class="card-source">{form.cardImage ? 'ใช้ภาพที่เลือกเอง' : 'ใช้ภาพปกอยู่'}</span>
            <div class="row-btns">
              <label class="a-btn is-sm a-file">
                {uploadingKey === 'card' ? 'กำลังอัปโหลด…' : 'อัปโหลด'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
                  disabled={uploadingKey !== null}
                  onchange={(e) => {
                    const input = e.currentTarget;
                    void handleUpload('card', input.files?.[0], (url) => (form.cardImage = url)).finally(
                      () => (input.value = '')
                    );
                  }}
                />
              </label>
              <button type="button" class="a-btn is-sm" onclick={() => (cardPickerOpen = true)}>เลือกจากคลัง</button>
              {#if form.cardImage}
                <button type="button" class="a-btn is-sm is-quiet" onclick={() => { form.cardImage = ''; form.cardAlt = ''; }}>
                  กลับไปใช้ภาพปก
                </button>
              {/if}
            </div>
          </div>
        </div>
        {#if form.cardImage}
          <input class="a-input" bind:value={form.cardAlt} placeholder="คำอธิบายภาพการ์ด (alt)" aria-label="คำอธิบายภาพการ์ด" />
        {/if}
        {#if !form.featured}
          <p class="a-help warn">บทความนี้ยังไม่ได้ปักเป็นบทความแนะนำ การ์ดจึงยังไม่ขึ้นหน้าแรก</p>
        {/if}
      </section>

      <!-- Infographics -->
      <section class="group">
        <h3>อินโฟกราฟิก</h3>
        <p class="a-help">ภาพหลักแสดงใหญ่ข้างบทความ ภาพอื่นเป็นรูปย่อที่กดดูได้ ติ๊ก "แสดงในหน้าแรก" เพื่อให้ภาพขึ้นในส่วน Visual Notes</p>
        {#each form.infographics as _, i (i)}
          <div class="figure-card" class:is-main={i === 0}>
            <div class="figure-head">
              <span>
                {#if i === 0}<span class="main-badge">ภาพหลัก</span>{:else}ภาพ {i + 1}{/if}
              </span>
              <div>
                {#if i > 0}
                  <button type="button" class="a-btn is-quiet is-sm" onclick={() => (form.infographics = moveItem(form.infographics, i, -i))}>ตั้งเป็นภาพหลัก</button>
                {/if}
                <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === 0} aria-label="เลื่อนขึ้น" onclick={() => (form.infographics = moveItem(form.infographics, i, -1))}>↑</button>
                <button type="button" class="a-btn is-quiet is-sm is-icon" disabled={i === form.infographics.length - 1} aria-label="เลื่อนลง" onclick={() => (form.infographics = moveItem(form.infographics, i, 1))}>↓</button>
                <button type="button" class="a-btn is-quiet is-sm is-icon is-danger" disabled={form.infographics.length <= 1} aria-label="ลบภาพนี้" onclick={() => (form.infographics = form.infographics.filter((__, idx) => idx !== i))}>×</button>
              </div>
            </div>
            <FigureField
              bind:figure={form.infographics[i]}
              uploadKey={`infographic-${i}`}
              {uploadingKey}
              onUpload={handleUpload}
              compact
              stacked
            />
            <label class="check-home">
              <input type="checkbox" bind:checked={form.infographics[i].showOnHome} disabled={!form.infographics[i].src} />
              <span>แสดงในหน้าแรก (Visual Notes)</span>
            </label>
          </div>
        {/each}
        <button type="button" class="a-btn is-sm" onclick={() => (form.infographics = [...form.infographics, emptyFigure()])}>
          ＋ เพิ่มภาพ
        </button>
      </section>

      {#if form.id}
        <section class="group danger-zone">
          <button type="button" class="a-btn is-sm is-danger" onclick={remove}>ลบบทความนี้</button>
        </section>
      {/if}

      <p class="a-help keys">
        <kbd class="a-kbd">{modKey}</kbd><kbd class="a-kbd">S</kbd> บันทึก ·
        <kbd class="a-kbd">{modKey}</kbd><kbd class="a-kbd">⇧</kbd><kbd class="a-kbd">P</kbd> พรีวิว ·
        <kbd class="a-kbd">{modKey}</kbd><kbd class="a-kbd">.</kbd> แผงนี้
      </p>
    </aside>
  </div>
</div>

<MediaPicker bind:open={coverPickerOpen} onSelect={(url) => (form.coverImage = url)} />
<MediaPicker bind:open={cardPickerOpen} onSelect={(url) => (form.cardImage = url)} />

<style>
  .editor {
    --bar-h: 56px;
    --insp-w: 340px;
    min-height: 100vh;
  }

  /* ---------- bar ---------- */
  .bar {
    position: sticky;
    top: 0;
    z-index: 20;
    height: var(--bar-h);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 16px;
    background: color-mix(in srgb, var(--a-bg) 92%, transparent);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--a-line);
  }

  .bar-left,
  .bar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .back {
    gap: 6px;
  }

  .save-state {
    font-size: 0.8125rem;
    color: var(--a-faint);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .save-state[data-state='dirty'] {
    color: var(--a-draft);
  }

  .save-state[data-state='error'] {
    color: var(--a-danger);
  }

  .save-state[data-state='saved'] {
    color: var(--a-ok);
  }

  .a-btn.is-on {
    background: var(--a-accent-soft);
    border-color: var(--a-accent);
    color: var(--a-accent-text);
  }

  .inspector-toggle {
    position: relative;
  }

  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--a-draft);
  }

  .toast {
    position: sticky;
    top: calc(var(--bar-h) + 8px);
    z-index: 19;
    display: flex;
    align-items: center;
    gap: 8px;
    width: fit-content;
    max-width: calc(100% - 32px);
    margin: 8px auto -44px;
    padding: 6px 6px 6px 14px;
    background: var(--a-surface);
    border: 1px solid var(--a-line-strong);
    border-left: 3px solid var(--a-ok);
    box-shadow: var(--a-shadow);
    font-size: 0.875rem;
  }

  .toast.is-error {
    border-left-color: var(--a-danger);
  }

  /* ---------- layout ---------- */
  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--insp-w);
    align-items: start;
  }

  .canvas {
    min-width: 0;
    padding: 40px clamp(16px, 4vw, 56px) 120px;
  }

  .paper {
    max-width: 760px;
    margin: 0 auto;
  }

  .preview {
    max-width: 1100px;
    margin: 0 auto;
    border: 1px solid var(--a-line);
    background: var(--bg);
    overflow: hidden;
  }

  /* ---------- cover ---------- */
  .cover {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 7;
    margin-left: 76px;
    border: 1.5px dashed var(--a-line-strong);
    background: var(--a-sunken);
    overflow: hidden;
    transition: border-color 0.12s ease, background-color 0.12s ease;
  }

  .cover.is-drag {
    border-color: var(--a-accent);
    background: var(--a-accent-soft);
  }

  .cover.has-image {
    border-style: solid;
    border-color: var(--a-line);
  }

  .cover img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-actions {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px;
  }

  .cover.has-image .cover-actions {
    position: absolute;
    right: 10px;
    bottom: 10px;
    padding: 0;
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  .cover.has-image:hover .cover-actions,
  .cover.has-image:focus-within .cover-actions {
    opacity: 1;
  }

  .cover-hint {
    font-size: 0.875rem;
    color: var(--a-muted);
  }

  .cover-alt {
    display: block;
    width: calc(100% - 76px);
    margin: 6px 0 0 76px;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: var(--a-muted);
    font: inherit;
    font-size: 0.8125rem;
  }

  .cover-alt:focus {
    outline: none;
    color: var(--a-fg);
  }

  /* ---------- title block ---------- */
  .kicker,
  .title,
  .deck,
  .rule {
    margin-left: 76px;
  }

  .kicker {
    display: flex;
    gap: 6px;
    margin-top: 32px;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--a-accent-text);
  }

  .title,
  .deck {
    display: block;
    width: calc(100% - 76px);
    border: 0;
    padding: 0;
    background: transparent;
    color: var(--a-fg);
    font: inherit;
    resize: none;
    overflow: hidden;
  }

  .title:focus,
  .deck:focus {
    outline: none;
  }

  .title {
    margin-top: 8px;
    font-size: clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem);
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.01em;
  }

  .deck {
    margin-top: 10px;
    font-size: 1.1875rem;
    line-height: 1.7;
    color: var(--a-muted);
  }

  .title::placeholder,
  .deck::placeholder {
    color: var(--a-faint);
  }

  .rule {
    border: 0;
    border-top: 1px solid var(--a-line);
    margin-top: 28px;
    margin-bottom: 20px;
  }

  /* ---------- takeaways & sources ---------- */
  .extra {
    margin: 48px 0 0 76px;
    padding-top: 24px;
    border-top: 1px solid var(--a-line);
  }

  .extra-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    margin-bottom: 12px;
  }

  .extra h2 {
    font-size: 1.0625rem;
    font-weight: 600;
  }

  .items {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
  }

  .item {
    display: grid;
    grid-template-columns: 32px minmax(0, 1fr) auto;
    gap: 6px;
    align-items: start;
    padding: 4px 0;
  }

  .num {
    padding-top: 7px;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--a-accent-text);
    font-variant-numeric: tabular-nums;
  }

  .item-input {
    width: 100%;
    padding: 5px 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--a-fg);
    font: inherit;
    font-size: 1rem;
    line-height: 1.7;
    resize: none;
    overflow: hidden;
  }

  .item-input.small {
    font-size: 0.9375rem;
  }

  .item-input:hover {
    background: var(--a-hover);
  }

  .item-input:focus {
    outline: none;
    border-color: var(--a-line-strong);
    background: var(--a-surface);
  }

  .item-input::placeholder {
    color: var(--a-faint);
  }

  .item-tools {
    display: flex;
    opacity: 0;
    transition: opacity 0.12s ease;
  }

  .item:hover .item-tools,
  .item:focus-within .item-tools {
    opacity: 1;
  }

  .add {
    margin: 6px 0 0 30px;
  }

  .foot {
    margin: 48px 0 0 76px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  /* ---------- inspector ---------- */
  .inspector {
    position: sticky;
    top: var(--bar-h);
    height: calc(100vh - var(--bar-h));
    height: calc(100dvh - var(--bar-h));
    overflow-y: auto;
    overscroll-behavior: contain;
    border-left: 1px solid var(--a-line);
    background: var(--a-surface);
    padding: 8px 20px 40px;
  }

  .insp-head {
    display: none;
  }

  .insp-head h2 {
    font-size: 1rem;
    font-weight: 600;
  }

  .group {
    display: grid;
    gap: 12px;
    padding: 18px 0;
    border-bottom: 1px solid var(--a-line);
  }

  .group h3 {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--a-muted);
  }

  .checks {
    display: grid;
    gap: 6px;
    font-size: 0.875rem;
  }

  .checks li {
    display: flex;
    gap: 8px;
    color: var(--a-fg);
  }

  .checks li.ok {
    color: var(--a-muted);
  }

  .checks li.optional:not(.ok) {
    color: var(--a-faint);
  }

  .tick {
    width: 16px;
    flex-shrink: 0;
    text-align: center;
    font-weight: 600;
    color: var(--a-draft);
  }

  .checks li.ok .tick {
    color: var(--a-ok);
  }

  .switch {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.875rem;
    cursor: pointer;
  }

  .switch input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .track {
    position: relative;
    flex-shrink: 0;
    width: 34px;
    height: 20px;
    background: var(--a-line-strong);
    transition: background-color 0.15s ease;
  }

  .track::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 14px;
    height: 14px;
    background: var(--a-surface);
    transition: transform 0.15s ease;
  }

  .switch input:checked + .track {
    background: var(--a-accent);
  }

  .switch input:checked + .track::after {
    transform: translateX(14px);
  }

  .switch input:focus-visible + .track {
    outline: 2px solid var(--a-focus);
    outline-offset: 2px;
  }

  .row-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .row-btns:empty {
    display: none;
  }

  .mini-link {
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--a-accent-text);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .prefixed {
    display: flex;
    align-items: stretch;
  }

  .prefixed span {
    display: flex;
    align-items: center;
    padding: 0 8px;
    border: 1px solid var(--a-line-strong);
    border-right: 0;
    background: var(--a-sunken);
    color: var(--a-faint);
    font-size: 0.8125rem;
    white-space: nowrap;
  }

  .prefixed .a-input {
    min-width: 0;
  }

  .serp {
    display: grid;
    gap: 2px;
    padding: 12px;
    background: var(--a-sunken);
    border: 1px solid var(--a-line);
  }

  .serp-url {
    font-size: 0.75rem;
    color: var(--a-faint);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .serp-title {
    font-size: 1rem;
    line-height: 1.4;
    color: var(--a-accent-text);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .serp-desc {
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--a-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .warn {
    color: var(--a-draft);
  }


  .figure-card {
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--a-line);
    background: var(--a-bg);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: fit-content;
    padding: 2px 8px;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.5;
    background: var(--chip-bg);
    color: var(--chip-fg);
  }

  .chip.is-option {
    opacity: 0.8;
  }

  .chip.is-option:hover {
    opacity: 1;
  }

  .chip-x {
    margin-right: -4px;
    padding: 0 4px;
    font-size: 0.9375rem;
    line-height: 1;
    color: inherit;
  }

  .chosen {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .suggest {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .add-cat {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .add-cat .a-input {
    min-height: 32px;
    padding: 4px 10px;
    font-size: 0.875rem;
  }

  .figure-card.is-main {
    border-color: var(--a-accent);
  }

  .main-badge {
    display: inline-block;
    padding: 2px 8px;
    background: var(--a-accent-soft);
    color: var(--a-accent-text);
    font-size: 0.75rem;
    font-weight: 600;
  }

  .check-home {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8125rem;
    cursor: pointer;
  }

  .check-home input {
    width: 16px;
    height: 16px;
    accent-color: var(--a-accent);
  }

  .card-pick {
    display: grid;
    grid-template-columns: 120px minmax(0, 1fr);
    gap: 12px;
    align-items: start;
  }

  .card-thumb {
    aspect-ratio: 4 / 3;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--a-sunken);
    border: 1px solid var(--a-line);
    font-size: 0.75rem;
    color: var(--a-faint);
  }

  .card-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .card-side {
    display: grid;
    gap: 8px;
  }

  .card-source {
    font-size: 0.8125rem;
    color: var(--a-muted);
  }

  .figure-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.8125rem;
    font-weight: 500;
  }

  .danger-zone {
    border-bottom: 0;
  }

  .keys {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 3px;
    padding-top: 12px;
  }

  .scrim {
    display: none;
  }

  .editor.previewing .workspace {
    grid-template-columns: minmax(0, 1fr);
  }

  .editor.previewing .inspector,
  .editor.previewing .inspector-toggle,
  .editor.previewing .scrim {
    display: none;
  }

  /* ---------- responsive ---------- */
  @media (min-width: 1101px) {
    .inspector-toggle {
      display: none;
    }
  }

  @media (max-width: 1100px) {
    .workspace {
      grid-template-columns: minmax(0, 1fr);
    }

    .inspector {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 50;
      width: min(400px, 92vw);
      height: auto;
      transform: translateX(100%);
      transition: transform 0.22s ease;
      box-shadow: var(--a-shadow);
      visibility: hidden;
    }

    .editor.inspector-open .inspector {
      transform: none;
      visibility: visible;
    }

    .insp-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      position: sticky;
      top: -8px;
      background: var(--a-surface);
      z-index: 1;
    }

    .scrim {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 49;
      background: color-mix(in srgb, var(--ink) 40%, transparent);
    }
  }

  @media (max-width: 720px) {
    .bar {
      padding: 0 10px;
      gap: 6px;
    }

    .back-text,
    .save-state {
      display: none;
    }

    .canvas {
      padding: 20px 14px 100px;
    }

    .cover,
    .kicker,
    .title,
    .deck,
    .rule,
    .extra,
    .foot,
    .cover-alt {
      margin-left: 0;
      width: 100%;
    }

    .cover {
      aspect-ratio: 16 / 9;
    }

    .cover.has-image .cover-actions {
      opacity: 1;
    }

    .item-tools {
      opacity: 1;
    }

    .item {
      grid-template-columns: 26px minmax(0, 1fr);
    }

    .item-tools {
      grid-column: 2;
      justify-content: flex-end;
    }

    .add {
      margin-left: 20px;
    }
  }

  @media (max-width: 420px) {
    .bar-right .a-btn:not(.is-primary):not(.inspector-toggle) {
      display: none;
    }
  }
</style>
