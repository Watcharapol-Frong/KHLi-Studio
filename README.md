# KHLi

KHLi (คลี่) is the site for [khli.studio](https://khli.studio), a Bangkok studio for data scrollytelling and visual journalism. The line on the studio is **เรื่องใกล้ตัว คลี่ด้วยข้อมูล**.

The published work is a static site: interactive scrollytelling stories, editorial articles, and visual notes. The stories, articles, and categories in the repo are intentional demo placeholders. Keep them working until real pieces replace them.

## Stack

- [SvelteKit 2](https://kit.svelte.dev/) and [Svelte 5](https://svelte.dev/)
- TypeScript
- [D3](https://d3js.org/) for the story charts
- [`@sveltejs/adapter-static`](https://svelte.dev/docs/kit/adapter-static) — `npm run build` writes the site to `build/`

## Local development

```bash
npm install
npm run dev
```

The dev server listens on `http://localhost:3000`.

```bash
npm run check    # svelte-check
npm run build    # static output in build/
npm run preview  # serve build/ on port 3000
```

Copy `.env.example` to `.env` when you need a canonical URL, a pre-launch noindex switch, or analytics. Every variable there is optional. With them unset, the site still builds and analytics stays off.

## Content

| Path | What it is |
| --- | --- |
| `src/lib/data/site.ts` | Name, navigation, KHLi pillars, team, about copy, brand colors |
| `src/lib/data/stories.ts` | Scrollytelling stories (`/stories`, `/stories/[slug]`) |
| `src/lib/data/articles.ts` | Editorial articles (`/articles`, `/articles/[slug]`). Required shape: cover, takeaways, infographics, sources, ≥2 sections. Cite with `[n]`. See `.cursor/rules/articles-structure.mdc`. |
| `src/lib/data/visualNotes.ts` | Infographic notes on the home page |
| `public/infographics/` | Visual-note SVG artwork |
| `public/team/` | Team photos |

Routes are prerendered (`prerender = true` on the root layout). Story and article slugs come from `entries` in each `[slug]/+page.ts`.

## SEO

`PUBLIC_SITE_URL` is the canonical origin (default `https://khli.studio`, no trailing slash). It is used for canonical links, Open Graph URLs, `robots.txt`, and `sitemap.xml`.

| File | Role |
| --- | --- |
| `build/robots.txt` | Allows crawling and points at `{PUBLIC_SITE_URL}/sitemap.xml`. With `PUBLIC_NOINDEX=true`, it sends `Disallow: /` instead. |
| `build/sitemap.xml` | `/`, `/about`, `/articles`, `/articles/[slug]`, `/stories`, `/stories/[slug]` |
| `src/lib/components/Seo.svelte` | Per-page title, description, canonical, Open Graph, and Twitter card tags |
| `public/og/og-default.png` | Default 1200×630 raster share image |
| `public/favicon.svg` | Crisp KHLi mark, plus PNG and apple-touch fallbacks linked from `src/app.html` |

`PUBLIC_NOINDEX=true` also adds `<meta name="robots" content="noindex, nofollow">` on every page. Set it for a pre-launch deploy, then remove it (or set it to anything other than `true`) when the site should be indexed. The document language is `th`.

Regenerate the mark and the share image with:

```bash
pip install pillow
python3 scripts/generate-brand-assets.py
```

The build does not run that script. Commit the files it writes.

## Analytics

`src/lib/analytics.ts` loads a provider only when its env var is present. Unset vars add no script tag and do not log.

| Variable | Provider |
| --- | --- |
| `PUBLIC_CF_WEB_ANALYTICS_TOKEN` | [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) beacon. The beacon records page views, including client-side navigations. |
| `PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4. Automatic page views are off. `trackPageView` sends them. |

`src/routes/+layout.svelte` calls `trackPageView` from `afterNavigate`, so the first load and later SvelteKit navigations both report to GA4 once `PUBLIC_GA_MEASUREMENT_ID` is set.

`trackEvent(name, params)` is the hook for later story scroll-depth, article-read, and CTA or outbound events. It forwards to GA4 when that id is set, and does nothing otherwise. Cloudflare Web Analytics does not take custom events on the beacon.

Both values are public build-time configuration (`$env/dynamic/public`). Changing them means rebuilding the static output.
