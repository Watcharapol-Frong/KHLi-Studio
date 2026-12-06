// See https://svelte.dev/docs/kit/types#app.d.ts

type ArticleBindings = {
  DB: D1Database;
  MEDIA: R2Bucket;
};

declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      /** Verified Cloudflare Access email; set only on /admin and /api/admin. */
      adminEmail?: string;
    }
    // interface PageData {}
    // interface PageState {}
    interface Platform {
      env: ArticleBindings;
      context: {
        waitUntil(promise: Promise<unknown>): void;
      };
      caches: CacheStorage;
      cf?: IncomingRequestCfProperties;
    }
  }

  /**
   * Optional public build configuration. All keys may be unset.
   * See `.env.example`. Read them from `$env/dynamic/public`.
   */
  interface ImportMetaEnv {
    readonly PUBLIC_SITE_URL?: string;
    readonly PUBLIC_NOINDEX?: string;
    readonly PUBLIC_CF_WEB_ANALYTICS_TOKEN?: string;
    readonly PUBLIC_GA_MEASUREMENT_ID?: string;
  }
}

export {};
