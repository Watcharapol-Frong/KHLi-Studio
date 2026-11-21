<script lang="ts">
  import { topicById } from '$lib/data/site';
  import { VISUAL_NOTES, type VisualNote } from '$lib/data/visualNotes';

  let activeNote = $state<VisualNote | null>(null);
  let dialogEl: HTMLDialogElement | undefined = $state();

  const leftNotes = VISUAL_NOTES.filter((_, i) => i % 2 === 0);
  const rightNotes = VISUAL_NOTES.filter((_, i) => i % 2 === 1);

  function openLightbox(note: VisualNote) {
    activeNote = note;
    if (dialogEl && typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    }
  }

  function closeLightbox() {
    if (dialogEl && typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
    }
    activeNote = null;
  }
</script>

{#snippet posterItem(note: VisualNote)}
  {@const topic = topicById(note.topic)}
  <figure class="vn-poster-item">
    <button
      type="button"
      class="vn-poster-btn"
      aria-label="ขยายรูปภาพ {note.title}"
      onclick={() => openLightbox(note)}
    >
      <img class="vn-poster-img" src={note.image} alt={note.alt} loading="lazy" />
    </button>
    <figcaption class="vn-poster-meta">
      <div>
        <span class="t-micro tnum">{note.code}</span>
        <span class="track-chip track-chip-{note.topic}" style="margin-left:8px;">{topic.label}</span>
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
    <div class="col-full poster-wall-wrap vn-poster-wall">
      <div class="poster-stack vn-poster-stack-left">
        {#each leftNotes as note (note.id)}
          {@render posterItem(note)}
        {/each}
      </div>
      <div class="poster-stack vn-poster-stack-right">
        {#each rightNotes as note (note.id)}
          {@render posterItem(note)}
        {/each}
      </div>
    </div>
  </div>

  <dialog
    class="raster-dialog visual-note-lightbox"
    bind:this={dialogEl}
    aria-label={activeNote ? activeNote.title : 'Infographic preview'}
    onclick={(e) => {
      if (e.target === dialogEl) closeLightbox();
    }}
    onclose={() => (activeNote = null)}
  >
    {#if activeNote}
      <div class="visual-note-lightbox-head">
        <div>
          <p class="t-micro tnum">{activeNote.code} · {activeNote.sourceNote}</p>
          <h3 class="t-lead" style="margin-top:4px;">{activeNote.title}</h3>
        </div>
        <button type="button" class="btn-text t-micro u-anim" onclick={closeLightbox}>
          (Close)
        </button>
      </div>
      <img class="visual-note-lightbox-img" src={activeNote.image} alt={activeNote.alt} />
    {/if}
  </dialog>
</section>
