<script lang="ts">
  import { SITE_META } from '$lib/data/site';
  import Seo from '$lib/components/Seo.svelte';
  import { svgBitmapText } from '$lib/utils/bitmap';

  const glyph404 = svgBitmapText('404', 12, 'currentColor', {
    className: 'notfound-bitmap',
    ariaHidden: true,
    bold: true
  });
</script>

<Seo
  title="ไม่พบหน้านี้{SITE_META.siteTitleSuffix}"
  description="ไม่พบหน้านี้บน khli.studio"
  noindex
/>

<section class="sub-sec" data-surface="sodium" data-pager="Not found">
  <div class="grid">
    <div class="col-full">
      {@html glyph404}
      <h1 class="t-h1" tabindex="-1">ไม่พบหน้านี้ ลิงก์อาจเปลี่ยนหรือถูกลบไปแล้ว</h1>
      <div style="margin-top:32px;">
        <a class="btn-text t-lead u-anim" href="/">(กลับไปหน้าแรก)</a>
      </div>
    </div>
  </div>
</section>
