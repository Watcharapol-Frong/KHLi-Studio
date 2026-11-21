<script lang="ts">
  import { onMount } from 'svelte';
  import { ABOUT_CONTENT, FAQ, HERO_COPY, SITE_META, TEAM } from '$lib/data/site';
  import { svgPixelIcon } from '$lib/utils/bitmap';
  import FourPillarsSection from '$lib/components/FourPillarsSection.svelte';
  import PortraitCanvas from '$lib/components/PortraitCanvas.svelte';

  const plusSvg = svgPixelIcon('plus', 16);
  const minusSvg = svgPixelIcon('minus', 16);

  const visibleTeam = TEAM.filter((m) => !m.hiddenFromTeam);
  let readyPhotos = $state<Record<string, string>>({});
  let revealedId = $state<string | null>(null);

  onMount(() => {
    for (const member of visibleTeam) {
      if (!member.photo) continue;
      const photoUrl = member.photo;
      const probe = new Image();
      probe.onload = () => {
        readyPhotos[member.id] = photoUrl;
      };
      probe.src = photoUrl;
    }
  });
</script>

<svelte:head>
  <title>About{SITE_META.siteTitleSuffix}</title>
  <meta name="description" content={HERO_COPY.aboutLead} />
</svelte:head>

<section class="sub-sec" data-surface="sodium" data-pager="Who are we">
  <div class="grid">
    <p class="col-1-3 t-micro">(About · Who are we)</p>
    <div class="col-5-12">
      <h1 class="t-h1" tabindex="-1">{ABOUT_CONTENT.whoWeAre.heading}</h1>
      <p class="t-lead" style="margin-top:20px;">{ABOUT_CONTENT.whoWeAre.lead}</p>
    </div>
  </div>

  <div class="grid venue-info-cols">
    <div class="col-1-5">
      <p class="t-micro">(Data + Design + Story)</p>
      <p class="t-body" style="margin-top:16px;">{ABOUT_CONTENT.whoWeAre.paragraphs[0]}</p>
      <p class="t-body" style="margin-top:12px;">{ABOUT_CONTENT.whoWeAre.paragraphs[1]}</p>
    </div>
    <div class="col-7-12">
      <p class="t-micro">(What we publish)</p>
      <p class="t-body" style="margin-top:16px;">{HERO_COPY.aboutP1}</p>
      <p class="t-body" style="margin-top:12px;">{HERO_COPY.aboutP2}</p>
      <p style="margin-top:24px;">
        <a class="btn-text t-micro u-always" href="#work-with-us">
          {ABOUT_CONTENT.whoWeAre.jumpLabel}
        </a>
      </p>
    </div>
  </div>
</section>

<section class="sec" id="how-we-work" data-surface="paper" data-pager="How we work">
  <div class="grid">
    <p class="col-1-3 t-micro">(How we work)</p>
    <div class="col-5-12 about-vision-block">
      <p class="t-micro" style="margin-bottom:10px;">({ABOUT_CONTENT.howWeWork.visionHeading})</p>
      <h2 class="t-h2 reveal-text">{ABOUT_CONTENT.howWeWork.visionStatement}</h2>
      <p class="t-lead" style="margin-top:16px;">{ABOUT_CONTENT.howWeWork.visionThai}</p>
    </div>
  </div>

  <div class="grid venue-info-cols about-constitution-block">
    <div class="col-1-5">
      <p class="t-micro">(Editorial Constitution)</p>
      <h3 class="t-lead" style="margin-top:12px;">{ABOUT_CONTENT.howWeWork.constitutionHeading}</h3>
      <p class="t-body" style="margin-top:12px;">{ABOUT_CONTENT.howWeWork.constitutionIntro}</p>
    </div>
    <div class="col-7-12">
      <ul class="access-list t-body">
        {#each ABOUT_CONTENT.howWeWork.constitution as rule (rule.title)}
          <li><strong>{rule.title}</strong>: {rule.description}</li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<FourPillarsSection />

<section class="sec" id="team" data-surface="paper" data-pager="Team">
  <div class="grid">
    <p class="col-1-3 t-micro">(Team · ทีมงาน)</p>
    <div class="col-5-12">
      <h2 class="t-h2">ผู้คนเบื้องหลัง khli.studio</h2>
      <p class="t-body" style="margin-top:16px;">
        ทีมทำงานที่ร่วมกันค้นคว้าข้อมูล ออกแบบภาพ และพัฒนาเรื่องเล่าของคลี่
      </p>
    </div>
    <div class="col-full speakers-preview-grid">
      {#each visibleTeam as member (member.id)}
        {@const photoSrc = readyPhotos[member.id]}
        {@const hasPhoto = Boolean(photoSrc)}
        <figure class="speaker-card">
          <div class="speaker-card-link">
            <div
              class="team-portrait-wrap"
              class:has-photo={hasPhoto}
              class:is-revealed={revealedId === member.id}
            >
              <PortraitCanvas {member} />
              {#if photoSrc}
                <img
                  class="team-portrait-photo is-loaded"
                  src={photoSrc}
                  alt={member.name}
                />
                <button
                  type="button"
                  class="team-portrait-hit"
                  aria-label="สลับดูรูปจริงของ {member.name}"
                  onclick={() => (revealedId = revealedId === member.id ? null : member.id)}
                ></button>
              {/if}
            </div>
            <div class="speaker-card-figcap">
              <h3 class="t-lead speaker-card-name">{member.name}</h3>
              <p class="t-micro speaker-card-role">{member.role} · {member.city}</p>
              <p class="t-small" style="margin-top:8px;">{member.bio}</p>
            </div>
          </div>
        </figure>
      {/each}
    </div>
  </div>
</section>

<section class="sec" id="work-with-us" data-surface="sodium" data-pager="Work with us">
  <div class="grid">
    <p class="col-1-3 t-micro">(How to work with us)</p>
    <div class="col-5-12">
      <h2 class="t-h2 reveal-text">{ABOUT_CONTENT.workWithUs.heading}</h2>
    </div>
  </div>

  <div class="grid home-dual-cols">
    <div class="home-dual-col about-collab-col">
      <div>
        <p class="t-micro">{ABOUT_CONTENT.workWithUs.project.eyebrow}</p>
        <h3 class="t-lead" style="margin-top:8px;">{ABOUT_CONTENT.workWithUs.project.title}</h3>
        <p class="t-body" style="margin-top:16px;">
          {ABOUT_CONTENT.workWithUs.project.description}
        </p>
      </div>
      <div class="about-collab-cta">
        <a
          class="btn-primary t-micro"
          href={ABOUT_CONTENT.workWithUs.project.href}
          target={ABOUT_CONTENT.workWithUs.project.external ? '_blank' : undefined}
          rel={ABOUT_CONTENT.workWithUs.project.external ? 'noopener noreferrer' : undefined}
        >
          <span>{ABOUT_CONTENT.workWithUs.project.ctaLabel}</span>
        </a>
      </div>
    </div>

    <div class="home-dual-col about-collab-col">
      <div>
        <p class="t-micro">{ABOUT_CONTENT.workWithUs.workshop.eyebrow}</p>
        <h3 class="t-lead" style="margin-top:8px;">{ABOUT_CONTENT.workWithUs.workshop.title}</h3>
        <p class="t-body" style="margin-top:16px;">
          {ABOUT_CONTENT.workWithUs.workshop.description}
          <a
            class="btn-text u-always"
            href="mailto:{ABOUT_CONTENT.workWithUs.workshop.email}?subject=Workshop%20Inquiry%20%E2%80%94%20KHLi%20Studio"
          >
            {ABOUT_CONTENT.workWithUs.workshop.email}
          </a>
        </p>
        <p class="t-small" style="margin-top:16px;font-weight:600;">
          {ABOUT_CONTENT.workWithUs.workshop.checklistLead}
        </p>
        <ul class="access-list t-small">
          {#each ABOUT_CONTENT.workWithUs.workshop.requirements as req (req)}
            <li>{req}</li>
          {/each}
        </ul>
      </div>
      <p class="t-small about-collab-cta" style="opacity:0.85;">
        {ABOUT_CONTENT.workWithUs.workshop.closingNote}
      </p>
    </div>
  </div>

  <div class="grid about-faq-divider" id="faq">
    <p class="col-1-3 t-micro">(FAQ)</p>
    <div class="col-5-12">
      <h2 class="t-h2">คำถามที่พบบ่อย</h2>
      <div class="faq-list">
        {#each FAQ as item (item.q)}
          <details class="faq-item">
            <summary class="faq-summary t-lead">
              <span>{item.q}</span>
              <span class="faq-icon-plus">{@html plusSvg}</span>
              <span class="faq-icon-minus">{@html minusSvg}</span>
            </summary>
            <p class="faq-answer t-body">{item.a}</p>
          </details>
        {/each}
      </div>
      <div id="contact" style="margin-top:48px;padding-top:24px;border-top:var(--rule-strong);">
        <p class="t-micro">(Contact)</p>
        <p class="t-lead" style="margin-top:8px;">
          <a class="btn-text u-always" href="mailto:{SITE_META.location.email}">
            {SITE_META.location.email}
          </a>
        </p>
        <p class="t-small" style="margin-top:8px;">
          {SITE_META.location.studio} · {SITE_META.location.city}, {SITE_META.location.country}
        </p>
      </div>
    </div>
  </div>
</section>
