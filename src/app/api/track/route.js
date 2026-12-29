import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

/**
 * Records one visit.
 *
 * Country and region come from Vercel's edge headers, which are derived
 * from the IP before the request reaches this function. The IP itself is
 * never read and never stored, so the table holds no identifier that
 * could single out a visitor.
 *
 * Three filters keep the numbers honest, which matters because these
 * figures get reported:
 *   1. Obvious crawlers are dropped by user agent.
 *   2. Requests without a Vercel geo header are dropped. In production
 *      every real request has one, so this rejects scripted posts that
 *      bypass the edge.
 *   3. The client only calls this once per browser session, so a visitor
 *      refreshing a page twenty times counts as one session.
 */

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|headless|lighthouse|preview|monitor|curl|wget|python-requests|axios|okhttp|phantom|puppeteer|playwright/i;

const TRACKED = new Set([
  '/', '/about', '/dataset', '/scan', '/library', '/upload',
  '/team', '/contact', '/terms', '/privacy', '/data-license', '/model-card',
]);

function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function POST(request) {
  try {
    const ua = request.headers.get('user-agent') || '';
    if (BOT.test(ua)) return ok('bot');

    const country = request.headers.get('x-vercel-ip-country');
    const region = request.headers.get('x-vercel-ip-country-region');

    // No edge header means this did not come through Vercel's network.
    // Locally that is normal, so allow it only outside production.
    if (!country && process.env.VERCEL_ENV === 'production') return ok('no-geo');

    let body = {};
    try { body = await request.json(); } catch { /* empty body is fine */ }

    let path = typeof body.path === 'string' ? body.path : '/';
    path = path.split('?')[0].split('#')[0];
    if (!TRACKED.has(path)) path = 'other';

    // Referrer host only. The full URL can carry search terms and private
    // paths, and we have no use for it.
    let referrerHost = null;
    if (typeof body.referrer === 'string' && body.referrer) {
      try {
        const h = new URL(body.referrer).hostname;
        if (h && !h.endsWith('mycoscan-beryl.vercel.app')) referrerHost = h.slice(0, 120);
      } catch { /* unparseable referrer is ignored */ }
    }

    const db = supabase();
    if (!db) return ok('no-db');

    const { error } = await db.from('page_views').insert({
      path,
      country: country || null,
      region: region || null,
      referrer_host: referrerHost,
      is_new_session: body.newSession !== false,
    });
    if (error) return ok('insert-failed');

    return ok('recorded');
  } catch {
    // Analytics must never break a page load.
    return ok('error');
  }
}

function ok(status) {
  return new Response(JSON.stringify({ status }), {
    status: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}
