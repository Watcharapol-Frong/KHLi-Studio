import { env } from '$env/dynamic/public';

/**
 * Analytics stays inert until these public env vars are set at build time.
 * See `.env.example`.
 *
 * - PUBLIC_CF_WEB_ANALYTICS_TOKEN — Cloudflare Web Analytics beacon
 * - PUBLIC_GA_MEASUREMENT_ID — Google Analytics 4 (G-XXXXXXXX)
 */
export const cfWebAnalyticsToken = (env.PUBLIC_CF_WEB_ANALYTICS_TOKEN ?? '').trim();
export const gaMeasurementId = (env.PUBLIC_GA_MEASUREMENT_ID ?? '').trim();

export type AnalyticsValue = string | number | boolean;
export type AnalyticsParams = Record<string, AnalyticsValue | null | undefined>;

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let started = false;

/**
 * Install provider scripts once. Safe to call when both env vars are empty:
 * nothing is injected and nothing is logged.
 */
export function ensureAnalytics(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  if (gaMeasurementId) installGoogleAnalytics(gaMeasurementId);
  if (cfWebAnalyticsToken) installCloudflareAnalytics(cfWebAnalyticsToken);
}

/**
 * Record a page view after a client-side navigation (and the first load).
 * GA4 receives an explicit `page_view` because automatic hits are disabled.
 * Cloudflare's beacon records page views itself, including history changes,
 * so this function does not send a second Cloudflare hit.
 */
export function trackPageView(url: URL): void {
  if (typeof window === 'undefined') return;
  ensureAnalytics();
  if (!gaMeasurementId || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: url.href,
    page_path: `${url.pathname}${url.search}`,
    send_to: gaMeasurementId
  });
}

/**
 * Forward a named event to GA4 when it is configured.
 * Ready for later story scroll-depth, article-read, and CTA / outbound tracking.
 * No-ops (without logging) when GA4 is unset. Cloudflare Web Analytics does not
 * accept custom events on the beacon, so those stay page-view only.
 */
export function trackEvent(name: string, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;
  const eventName = name.trim();
  if (!eventName) return;
  ensureAnalytics();
  if (!gaMeasurementId || typeof window.gtag !== 'function') return;

  const payload: Record<string, AnalyticsValue> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) payload[key] = value;
  }
  window.gtag('event', eventName, payload);
}

function installGoogleAnalytics(measurementId: string): void {
  window.dataLayer = window.dataLayer ?? [];
  // Match the official snippet: push the Arguments object, not a rest array.
  window.gtag = function gtag() {
    window.dataLayer?.push(arguments as unknown as unknown[]);
  } as Gtag;
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  script.dataset.khliAnalytics = 'ga4';
  document.head.appendChild(script);
}

function installCloudflareAnalytics(token: string): void {
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.dataset.cfBeacon = JSON.stringify({ token });
  script.dataset.khliAnalytics = 'cloudflare';
  document.head.appendChild(script);
}
