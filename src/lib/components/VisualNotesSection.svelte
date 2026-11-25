<script lang="ts">
  import { tick } from 'svelte';
  import { VISUAL_NOTES, type VisualNote } from '$lib/data/visualNotes';

  let activeNote = $state<VisualNote | null>(null);
  let dialogEl: HTMLDialogElement | undefined = $state();
  let closeBtn: HTMLButtonElement | undefined = $state();
  let lastTrigger: HTMLButtonElement | null = null;

  const leftNotes = VISUAL_NOTES.filter((_, i) => i % 2 === 0);
  const rightNotes = VISUAL_NOTES.filter((_, i) => i % 2 === 1);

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
        <img class="vn-poster-img" src={note.image} alt="" loading="lazy" decoding="async" />
      </button>
    {:else}
      <div class="vn-poster-btn vn-poster-slot">
        <div class="vn-poster-slot-frame">
          <p class="vn-poster-slot-title">Infographic Image Slot</p>
          <p class="vn-poster-slot-path">public/infographics/</p>
          <p class="vn-poster-slot-note">(รองรับทุกสัดส่วนภาพ เช่น 4:5, 3:4, 1:1)</p>
        </div>
      </div>
    {/if}
    <figcaption class="vn-poster-meta">
      <div>
        <span class="t-micro tnum">{note.code}</span>
        <span class="track-chip vn-category-chip" style="margin-left:8px;">{note.category}</span>
        <p class="t-lead" style="margin-top:8px;">{note.title}</p>
      </div>
      <a class="btn-text t-micro u-anim" href={note.href}>{note.linkLabel}</a>
    </figcaption>
  </figure>
{/snippet}

<section class="sec" id="visual-notes" data-surface="sodium" data-pager="Infographics">
  <div class="grid">
    <p class="col-1-3 t-micro">(Visual Notes)</p>
    <div class="col-5-12">
      <h2 class="t-h2 reveal-text">
        สรุปหนึ่งประเด็นในภาพเดียว ผ่าน Infographic
      </h2>
      <p class="t-micro" style="margin-top:12px;opacity:0.78;">(กดที่ภาพเพื่อขยายดูขนาดเต็ม)</p>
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
        {#if activeNote.articleUrl}
          <a class="visual-note-lightbox-more" href={activeNote.articleUrl}>อ่านบทความต่อ →</a>
        {/if}
      </div>
    {/if}
  </dialog>
</section>
