<script lang="ts">
  import { page } from '$app/state';
  import {
    NOINDEX,
    OG_IMAGE_ALT,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_PATH,
    OG_IMAGE_WIDTH,
    SITE_NAME,
    absoluteUrl
  } from '$lib/seo';

  interface Props {
    title: string;
    description: string;
    type?: 'website' | 'article';
    image?: string;
    imageAlt?: string;
    /** Override the canonical path. Defaults to the current pathname. */
    path?: string;
    /** Force noindex on this page (404s). Combined with PUBLIC_NOINDEX. */
    noindex?: boolean;
  }

  let {
    title,
    description,
    type = 'website',
    image = OG_IMAGE_PATH,
    imageAlt = OG_IMAGE_ALT,
    path,
    noindex = false
  }: Props = $props();

  const canonical = $derived(absoluteUrl(path ?? page.url.pathname));
  const imageUrl = $derived(absoluteUrl(image));
  const blockIndex = $derived(NOINDEX || noindex);
  // Size/type are only known for the default OG image.
  const isDefaultImage = $derived(image === OG_IMAGE_PATH);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  {#if blockIndex}
    <meta name="robots" content="noindex, nofollow" />
  {/if}
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content="th_TH" />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={imageUrl} />
  <meta property="og:image:secure_url" content={imageUrl} />
  {#if isDefaultImage}
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content={OG_IMAGE_WIDTH} />
    <meta property="og:image:height" content={OG_IMAGE_HEIGHT} />
  {/if}
  <meta property="og:image:alt" content={imageAlt} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={imageUrl} />
  <meta name="twitter:image:alt" content={imageAlt} />
</svelte:head>
