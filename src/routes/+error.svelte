<script lang="ts">
  import { SITE_META } from '$lib/data/site';
  import { svgBitmapText } from '$lib/utils/bitmap';

  const glyph404 = svgBitmapText('404', 12, 'currentColor', {
    className: 'notfound-bitmap',
    ariaHidden: true,
    bold: true
  });
</script>

<svelte:head>
  <title>Not found{SITE_META.siteTitleSuffix}</title>
</svelte:head>

<section class="sub-sec" data-surface="sodium" data-pager="Not found">
  <div class="grid">
    <div class="col-full">
      {@html glyph404}
      <h1 class="t-h1" tabindex="-1">Nothing at this address.</h1>
      <div style="margin-top:32px;">
        <a class="btn-text t-lead u-anim" href="/">(Back to the front page)</a>
      </div>
    </div>
  </div>
</section>
