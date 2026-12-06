<script lang="ts">
  import { tick } from 'svelte';
  import { VISUAL_NOTES } from '$lib/data/visualNotes';
  import type { Article } from '$lib/data/articles';

  let { articles = [] }: { articles?: Article[] } = $props();

  interface VisualNote {
    id: string;
    code: string;
    category: string;
    title: string;
    image?: string;
    alt: string;
    article: string;
  }

  // Infographics marked "show on home" in the CMS win; the static list is the fallback.
  const cmsNotes = $derived(
    articles.flatMap((a) =>
      a.infographics
        .filter((f) => f.showOnHome && f.src)
        .map((f) => ({
          title: f.caption || a.title,
          image: f.src,
          alt: f.alt || a.title,
          category: a.category,
          article: a.slug
        }))
    )
  );

  const notes = $derived<VisualNote[]>(
    cmsNotes.length
      ? cmsNotes.map((n, i) => ({
          ...n,
          id: `cms-vn-${i}`,
          code: `VN-${String(i + 1).padStart(2, '0')}`
        }))
      : VISUAL_NOTES
  );

  let activeNote = $state<VisualNote | null>(null);
  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeBtn: HTMLButtonElement | undefined = $state();
  let lastTrigger: HTMLButtonElement | null = null;

  const leftNotes = $derived(notes.filter((_, i) => i % 2 === 0));
  const rightNotes = $derived(notes.filter((_, i) => i % 2 === 1));

  async function openLightbox(note: VisualNote, trigger: HTMLButtonElement) {
    if (!note.image) return;
    lastTrigger = trigger;
    activeNote = note;
    await tick();
    if (dialogEl && typeof dialogEl.showModal === 'function' && !dialogEl.open) {
      dialogEl.showModal();
    }
    closeBtn?.focus();
  }

  function closeLightbox() {
    if (dialogEl && typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
      return;
    }
    releaseLightbox();
  }

  function releaseLightbox() {
    activeNote = null;
    const trigger = lastTrigger;
    lastTrigger = null;
    trigger?.focus();
  }

  function onDialogClick(event: MouseEvent) {
    if (!dialogEl) return;
    const rect = dialogEl.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) closeLightbox();
  }

  function onDialogKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !dialogEl?.open) return;
    const focusable = [
      ...dialogEl.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ];
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = active instanceof Node && dialogEl.contains(active);
    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || active === last) {
      event.preventDefault();
      first.focus();
    }
  }
</script>

{#snippet posterItem(note: VisualNote)}
  <figure class="vn-poster-item">
    {#if note.image}
      <button
        type="button"
        class="vn-poster-btn"
        aria-haspopup="dialog"
        aria-expanded={activeNote?.id === note.id}
        aria-label="ขยายรูปภาพ {note.title}"
        onclick={(event) => {
          const trigger = event.currentTarget;
          if (trigger instanceof HTMLButtonElement) openLightbox(note, trigger);
        }}
      >
        <span class="vn-poster-bar">{note.code} · {note.category}</span>
        <img class="vn-poster-img" src={note.image} alt="" loading="lazy" decoding="async" />
      </button>
    {:else}
      <div class="vn-poster-btn vn-poster-slot">
        <span class="vn-poster-bar">{note.code} · {note.category}</span>
        <div class="vn-poster-slot-frame">
          <p class="vn-poster-slot-title">Infographic Image Slot</p>
          <p class="vn-poster-slot-path">public/infographics/</p>
          <p class="vn-poster-slot-note">(รองรับทุกสัดส่วนภาพ เช่น 4:5, 3:4, 1:1)</p>
        </div>
      </div>
    {/if}
    <figcaption class="vn-poster-meta">
      <p class="t-lead">{note.title}</p>
      <a class="btn-text t-micro u-anim" href="/articles/{note.article}">(คลี่ต่อ →)</a>
    </figcaption>
  </figure>
{/snippet}

<section class="sec" id="visual-notes" data-surface="sodium" data-pager="Infographics">
  <div class="grid">
    <p class="col-1-3 t-micro">(Visual Notes)</p>
    <div class="col-5-12">
      <h2 class="t-h2 reveal-text">
        หนึ่งประเด็น สรุปไว้ในภาพเดียว
      </h2>
      <p class="t-micro" style="margin-top:12px;opacity:0.78;">(กดที่ภาพเพื่อดูขนาดเต็ม)</p>
    </div>
  </div>

  <div class="grid">
    <div class="col-full note-wall vn-poster-wall">
      {#if leftNotes.length}
        <div class="note-stack vn-poster-stack-left" class:is-staggered={rightNotes.length > 0}>
          {#each leftNotes as note (note.id)}
            {@render posterItem(note)}
          {/each}
        </div>
      {/if}
      {#if rightNotes.length}
        <div class="note-stack vn-poster-stack-right">
          {#each rightNotes as note (note.id)}
            {@render posterItem(note)}
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <dialog
    class="studio-dialog visual-note-lightbox"
    bind:this={dialogEl}
    aria-label={activeNote ? activeNote.alt : 'ขยายรูปภาพ'}
    onclick={onDialogClick}
    onkeydown={onDialogKeydown}
    onclose={releaseLightbox}
  >
    {#if activeNote?.image}
      <div class="visual-note-lightbox-bar">
        <p class="visual-note-lightbox-kicker">{activeNote.code} · {activeNote.category}</p>
        <button
          type="button"
          class="visual-note-lightbox-close t-micro"
          bind:this={closeBtn}
          onclick={closeLightbox}
        >
          (Close)
        </button>
      </div>
      <img class="visual-note-lightbox-img" src={activeNote.image} alt={activeNote.alt} />
      <div class="visual-note-lightbox-foot">
        <p class="visual-note-lightbox-credit">คลี่ · KHLi Visual Note</p>
        <a class="visual-note-lightbox-more" href="/articles/{activeNote.article}">อ่านบทความต่อ →</a>
      </div>
    {/if}
  </dialog>
</section>
