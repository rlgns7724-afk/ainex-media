/**
 * Cloudflare Workers entry point.
 *
 * - `/api/*` is handled by the same Web-Standard app used by the Node server.
 * - Everything else is served from the static `public/` assets binding (wrangler.toml).
 *
 * Production note: the in-memory demo store keeps counters per isolate.
 * For production, back limits/lockouts with Durable Objects or Postgres RPCs,
 * and persist sessions/messages/usage in Supabase.
 */

import { createApp } from './app.mjs';

const appCache = new WeakMap();

async function getApp(env) {
  if (!appCache.has(env)) {
    appCache.set(env, await createApp({ env }));
  }
  return appCache.get(env);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
        return env.ASSETS.fetch(request);
      }
      return new Response('AI Coach Backend Starter API. Try /api/health', {
        status: 200,
        headers: { 'content-type': 'text/plain; charset=utf-8' }
      });
    }
    const app = await getApp(env ?? {});
    return app.fetch(request);
  }
};
