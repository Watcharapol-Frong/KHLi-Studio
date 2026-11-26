// See https://svelte.dev/docs/kit/types#app.d.ts
declare module '*.csv?raw' {
  const content: string;
  export default content;
}

declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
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
