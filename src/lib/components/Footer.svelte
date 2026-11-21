<script lang="ts">
  import { NAV_ITEMS, SITE_META, TOKENS, TRACK_COLORS } from '$lib/data/site';
  import { svgBitmapText } from '$lib/utils/bitmap';

  const footerLogoSvg = svgBitmapText(SITE_META.footerLogo, 10, TOKENS.sodium, {
    fluid: true,
    className: 'footer-logo-svg',
    ariaHidden: true
  });

  const stairCells = 96;
  const stairItems = Array.from({ length: stairCells }, (_, i) => ({
    x: i,
    fill: TRACK_COLORS[Math.floor(i / 4) % 4]
  }));
</script>

<footer class="site-footer" data-surface="ink" id="site-footer">
  <div class="grid">
    <div class="col-full">
      {@html footerLogoSvg}
    </div>
  </div>
  <div class="grid footer-minimal-bar">
    <nav class="footer-minimal-links" aria-label="Footer navigation">
      <a class="btn-text t-micro u-anim" href="/">(Home)</a>
      {#each NAV_ITEMS as item (item.href)}
        <a class="btn-text t-micro u-anim" href={item.href}>({item.label})</a>
      {/each}
      <a class="btn-text t-micro u-anim" href="mailto:{SITE_META.location.email}">
        ({SITE_META.location.email})
      </a>
    </nav>
    <p class="footer-ver t-micro">คลี่ · © 2026 khli.studio</p>
  </div>
  <svg
    class="footer-staircase"
    viewBox="0 0 {stairCells} 1"
    preserveAspectRatio="none"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    {#each stairItems as cell (cell.x)}
      <rect x={cell.x} y="0" width="1" height="1" fill={cell.fill} />
    {/each}
  </svg>
</footer>
