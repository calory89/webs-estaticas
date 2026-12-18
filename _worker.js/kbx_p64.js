// p64 (18 Dec 2026): technical round. This module is read on every kolaboro.com request before anything else, so it stays small and
// imports nothing. Measured before (Columbus, 18 Dec): /api/open/summary 0.6-2.1 s on every page view, /llms.txt 4.8 s, /llms-full.txt
// 6.9 s, /es/llms.txt 5.6 s, /api/v1/map 0.2-2.8 s, /api/kb/lookup/points 1.0-2.6 s, /changes/feed.atom 1.2-1.6 s, and
// /rankings/transparency.csv sent as 1,007,494 bytes with no compression (Cloudflare does not compress text/csv, atom or calendar).
//
// 1. Kept answers (edge cache, per data centre): public GET answers that are the same for every visitor are stored once and served
//    from the copy. A copy is fresh for the answer's own max-age (60 s to 1 h) while the deployment is the same; after that it is still
//    served at once and rebuilt in the background (x-kb-ot), for at most 24 hours. An answer is never kept when it carries rate-limit
//    headers, a cookie, no "public" in Cache-Control, or when the request carries a key. /api/open/ says "cached 10 minutes at the
//    edge" in its own description since November; until today nothing kept it.
// 2. If-None-Match on a kept answer gets a 304 without a body; HEAD gets the headers of the kept answer. Answers without an ETag get one.
// 3. CSV, Atom and iCalendar answers are sent with gzip when the client accepts it.
// 4. A missing script, style, image, font or data file asked for as a subresource gets a 404 of a few bytes (JSON for .json), not the
//    7 KB HTML page; a person who opens such an address in a tab still gets the 404 page.
// 5. Server-Timing says how old the isolate is and how many requests it has answered (iso), and what the kept copy was (kept).
const FAM = /^\/(?:api\/open\/(?:stats|summary|markets(?:\.csv)?|projects(?:\.csv)?|projects\/[A-Za-z0-9-]{2,40}|freshness)|(?:(?:es|de|fr|nl|ru|zh|ar)\/)?llms\.txt|changes\/feed\.atom|llms-full\.txt|llms-projects\.txt|llms(?:-full)?\/[a-z0-9-]{2,60}\.txt|feed\.xml|feed\.json|feed\/alerts\.xml|api\/v1\/map|api\/kb\/lookup\/points|k\/u27\.js)$/;
const TRACK = /^(utm_[a-z_]+|gclid|gbraid|wbraid|fbclid|msclkid|mc_[a-z]+|igshid|ref|_ga|i|_|t)$/i;
const ASSET = /\.(?:m?js|css|json|map|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|wasm|webmanifest|mp4|webm)$/i;
const GZ = /^(?:text\/csv|application\/atom\+xml|text\/calendar)/i;
const BUSY = new Map(); let N = 0, T0 = 0;   // T0 is set at the first request: outside a request the clock of a worker stands at 0
const busy = k => BUSY.has(k) && Date.now() - BUSY.get(k) < 60000;
export const famTest = p => FAM.test(p);
export function key(u) {
  const q = []; for (const [k, v] of u.searchParams) if (!TRACK.test(k)) q.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  const qs = q.sort().join('&'); if (qs.length > 300) return null;
  return new Request('https://kolaboro.com/__edge/p64' + u.pathname + (qs ? '?' + qs : ''));
}
const keyed = req => req.headers.has('authorization') || req.headers.has('x-api-key') || req.headers.has('range');
const iso = () => 'iso;dur=' + (T0 ? Date.now() - T0 : 0) + ';desc="isolate age, request ' + N + (globalThis.__kbNs ? ', ' + globalThis.__kbNs + ' files before the tables' : '') + '"';
const timing = (h, more) => { const st = h.get('server-timing'); h.set('server-timing', (st ? st + ', ' : '') + (more ? more + ', ' : '') + iso()); };
const tags = s => String(s || '').split(',').map(x => x.trim().replace(/^W\//, ''));

export async function early(req, u, env, ctx, self, ot) {
  N++; if (!T0) T0 = Date.now();
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !FAM.test(u.pathname) || req.headers.get('x-kb-ot') === ot || keyed(req) || typeof caches === 'undefined') return null;
  const k = key(u); if (!k) return null;
  const t0 = Date.now(), hit = await caches.default.match(k); if (!hit) return null;
  const h = new Headers(hit.headers), sha = String((env && env.CF_PAGES_COMMIT_SHA) || ''), age = Date.now() - (+h.get('x-built') || 0), ttl = (+h.get('x-ttl') || 600) * 1000;
  const stale = age > ttl || (!!sha && h.get('x-sha') !== sha), bk = k.url;
  if (stale && ctx && ctx.waitUntil && !busy(bk)) {
    BUSY.set(bk, Date.now()); const h0 = new Headers(req.headers); h0.set('x-kb-ot', ot); h0.delete('if-none-match'); h0.delete('if-modified-since');
    ctx.waitUntil(new Promise(r => setTimeout(r, 40)).then(() => self.fetch(new Request(req.url, { headers: h0 }), env, ctx)).then(r => r && r.body && r.body.cancel && r.body.cancel()).catch(() => {}).then(() => { BUSY.delete(bk); }));
  }
  h.set('cache-control', h.get('x-cc') || 'public, max-age=600'); ['x-built', 'x-sha', 'x-cc', 'x-ttl'].forEach(x => h.delete(x)); h.set('age', String(Math.max(0, Math.round(age / 1000))));
  timing(h, 'kept;dur=' + (Date.now() - t0) + ';desc="' + (stale ? 'stale' : 'hit') + '"');
  const et = h.get('etag'), inm = req.headers.get('if-none-match');
  if (et && inm && (inm.trim() === '*' || tags(inm).indexOf(et.replace(/^W\//, '')) >= 0)) { try { hit.body && hit.body.cancel(); } catch (e) {} ['content-length', 'content-type', 'content-encoding'].forEach(x => h.delete(x)); return new Response(null, { status: 304, headers: h }); }
  if (req.method === 'HEAD') { try { hit.body && hit.body.cancel(); } catch (e) {} return new Response(null, { status: 200, headers: h }); }
  return new Response(hit.body, { status: 200, headers: h });
}

// gzip for the text types Cloudflare leaves alone (text/csv, application/atom+xml, text/calendar). Called by the outermost fetch, after
// every other wrapper: a body sent with encodeBody 'manual' must never be wrapped again (1 Dec 2026: br inside br on the style sheets).
export function gz(req, r) {
  try {
    if (!r || r.status !== 200 || req.method !== 'GET' || !r.body || r.headers.has('content-encoding') || !GZ.test(r.headers.get('content-type') || '') || !/\bgzip\b/i.test(req.headers.get('accept-encoding') || '') || typeof CompressionStream === 'undefined') return r;
    if (/no-transform/i.test(r.headers.get('cache-control') || '')) return r;
    const h = new Headers(r.headers); h.set('content-encoding', 'gzip'); h.delete('content-length'); h.delete('accept-ranges');
    const v = h.get('vary') || ''; if (!/accept-encoding/i.test(v)) h.set('vary', v ? v + ', accept-encoding' : 'accept-encoding');
    const et = h.get('etag'); if (et && !/^W\//.test(et)) h.set('etag', 'W/' + et);   // the bytes on the wire differ from the stored ones
    return new Response(r.body.pipeThrough(new CompressionStream('gzip')), { status: 200, headers: h, encodeBody: 'manual' });
  } catch (e) { return r; }
}

export async function late(req, u, env, ctx, r, ot) {
  if (!r) return r;
  const p = u.pathname, get = req.method === 'GET';
  // 4. a missing file asked for as a subresource: a few bytes, not the HTML page
  if (r.status === 404 && (get || req.method === 'HEAD') && ASSET.test(p) && !/text\/html/i.test(req.headers.get('accept') || '') && /text\/html/i.test(r.headers.get('content-type') || '')) {
    try { r.body && r.body.cancel(); } catch (e) {}
    const js = /\.json$/i.test(p), body = js ? '{"error":"not_found","status":404}' : 'Not found\n';
    return new Response(req.method === 'HEAD' ? null : body, { status: 404, headers: { 'content-type': js ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex', 'access-control-allow-origin': '*' } });
  }
  // 1. keep a public answer of the listed families
  if (get && r.status === 200 && FAM.test(p) && !keyed(req) && typeof caches !== 'undefined' && r.body) {
    const cc = r.headers.get('cache-control') || '', ma = +(/max-age=(\d+)/.exec(cc) || [0, 0])[1];
    let bad = !/public/i.test(cc) || /no-store|private/i.test(cc) || ma < 60 || r.headers.has('set-cookie') || r.headers.has('content-encoding') || +(r.headers.get('content-length') || 0) > 6e6;
    for (const [hk] of r.headers) if (/ratelimit/i.test(hk) && !/^access-control/i.test(hk)) bad = true;
    const k = bad ? null : key(u);
    if (k) {
      try {
        const [a, b] = r.body.tee(), hc = new Headers(r.headers);
        hc.set('x-built', String(Date.now())); hc.set('x-sha', String((env && env.CF_PAGES_COMMIT_SHA) || '')); hc.set('x-cc', cc); hc.set('x-ttl', String(Math.min(3600, Math.max(60, ma)))); hc.set('cache-control', 'public, max-age=86400');
        hc.delete('server-timing'); hc.delete('content-length'); hc.delete('age');
        // an answer that carries no ETag (llms files, map data, lookup points, the Atom feed, u27.js) gets one from its bytes when it is kept,
        // so the next visit can ask with If-None-Match and get a 304
        const put = (async () => { let body = b; if (!hc.has('etag')) { body = await new Response(b).arrayBuffer(); const d = new Uint8Array(await crypto.subtle.digest('SHA-1', body)); hc.set('etag', 'W/"p64-' + [...d.slice(0, 10)].map(x => x.toString(16).padStart(2, '0')).join('') + '"'); } await caches.default.put(k, new Response(body, { status: 200, headers: hc })); })().catch(() => {});
        if (ctx && ctx.waitUntil) ctx.waitUntil(put);
        r = new Response(a, { status: 200, statusText: r.statusText, headers: r.headers });
      } catch (e) {}
    }
  }
  // 5. isolate age on answers that already report timing, and on kept families (an answer that is already encoded is left as it is)
  try { if (r.status === 200 && !r.webSocket && !r.headers.has('content-encoding') && (r.headers.has('server-timing') || FAM.test(p))) { const h = new Headers(r.headers); timing(h, FAM.test(p) && !/kept;/.test(h.get('server-timing') || '') ? 'kept;desc="miss"' : ''); r = new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); } } catch (e) {}
  return r;
}
