export type AppBindings = {
  DB: D1Database;
  MEDIA: R2Bucket;
};

export type AppPlatform = {
  env: AppBindings;
};

export function getBindings(platform: App.Platform | undefined): AppBindings | null {
  const env = platform?.env as AppBindings | undefined;
  if (env?.DB) return env;
  return null;
}

export function requireBindings(platform: App.Platform | undefined): AppBindings {
  const env = getBindings(platform);
  if (!env?.DB) {
    throw new Error(
      'Cloudflare D1 binding (DB) is unavailable. Deploy with wrangler or run a Cloudflare preview that loads bindings.'
    );
  }
  return env;
}
