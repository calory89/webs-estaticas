
const SITES = new Set(["52startupsin52weeks.com", "bestsalesclosers.com", "biohackingisland.com", "collectivecolab.com", "createats.com", "equinoxinvestmentgroup.com", "felicityisland.com", "founderspassport.com", "gayrail.com", "jobersity.com", "jurimatch.com", "kindaoclub.com", "kingofstreets.com", "klipstay.com", "kolaboro.com", "landbanky.com", "landstockmarket.com", "leadpoolclub.com", "luxurybeachresidence.com", "monkeyranking.com", "nomadsseasons.com", "persohna.com", "publicscores.com", "reelrole.com", "sevenfounders.com", "sovereign195.com", "thecoreisland.com", "transparently.us", "usersland.com", "voyanoble.com", "yogaecocity.com", "realhunt.co", "lacliniqueswiss.com", "thecigaretteindex.com", "theglampings.com", "sportpassportclub.com", "surfranking.com", "longevityisland.org", "walkwar.com", "voxera.app", "grownomads.com", "thesumbatimes.com"]);
let top3 = null;
const NOSPA = new Set(['grownomads.com', 'thesumbatimes.com']);
async function viaTop3(req, env, ctx) {
  const u = new URL(req.url);
  const cacheable = req.method === 'GET' && !u.pathname.startsWith('/api/geo') && !u.pathname.startsWith('/api/alerts');
  const cache = caches.default;
  if (cacheable) { const hit = await cache.match(req); if (hit) return hit; }
  if (!top3) top3 = (await import('./top3/index.js')).default;
  const r = await top3.fetch(req, env, ctx);
  if (cacheable && r.status === 200) { const c = r.clone(); const h = new Headers(c.headers); h.set('cache-control', 'public, max-age=3600'); ctx.waitUntil(cache.put(req, new Response(c.body, { status: 200, headers: h }))); }
  return r;
}
/* 30-nov-2026 (seguridad): cabeceras minimas en todas las webs de este worker si la web no las trae.
   No limitan scripts, imagenes ni conexiones (GA, Clarity y pixel siguen igual): solo anti-iframe ajeno,
   anti-sniffing, HTTPS forzado y sin plugins/base-uri inyectados. */
const BASE_CSP = "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests";
function harden(r, path) {
  /* /embed/* (JuriMatch, RealHunt) se pone dentro de iframes en webs de terceros: ahi no se limita el iframe. */
  const embed = /^\/embed(\/|$)/.test(path || '');
  if (!r || r.status === 101 || r.status === 204 || (r.status >= 300 && r.status < 400)) return r;
  const h = new Headers(r.headers);
  if (!embed && !h.has('x-frame-options')) h.set('X-Frame-Options', 'SAMEORIGIN');
  if (!h.has('x-content-type-options')) h.set('X-Content-Type-Options', 'nosniff');
  if (!h.has('referrer-policy')) h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!h.has('strict-transport-security')) h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (!h.has('content-security-policy') && /text\/html/i.test(h.get('content-type') || '')) h.set('Content-Security-Policy', embed ? BASE_CSP.replace("frame-ancestors 'self'; ", '') : BASE_CSP);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
export default {
  async fetch(req, env, ctx) {
    // 4-dic-2026 (Carlos): Eco Beach City is the only brand. Every luxurybeachresidence.com URL -> ecobeachcity.com (301).
    { let h = ''; try { h = new URL(req.url).hostname; } catch (e) {}
      if (/(^|\.)luxurybeachresidence\.com$/.test(h)) { const u = new URL(req.url); return new Response(null, { status: 301, headers: { location: /^\/dossier/i.test(u.pathname) ? 'https://ecobeachcity.com/dossier/EcoBeachCity-Phase2-Dossier.pdf?v=16' : 'https://ecobeachcity.com/' + u.search, 'cache-control': 'public, max-age=3600' } }); } }
    return harden(await handle(req, env, ctx), new URL(req.url).pathname); }
};
async function handle(req, env, ctx) {
  {
    const u = new URL(req.url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'top3hotels.com') return viaTop3(req, env, ctx);
    if (!SITES.has(host)) return new Response('Not found', { status: 404 });
    const pre = '/_s/' + host;
    if (u.pathname.startsWith('/_s/')) return new Response('Not found', { status: 404 });
    if (u.pathname === '/api/geo') { const c = req.cf || {}; return Response.json({ country: c.country || null, city: c.city || null, lat: c.latitude ? +c.latitude : null, lon: c.longitude ? +c.longitude : null }); }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 204 });
    if (u.search) { for (const k of ['p', 'page_id', 'paged', 'cat', 'tag']) { const v = u.searchParams.get(k); if (v && /^[\w-]+$/.test(v)) { const q = await env.ASSETS.fetch(new Request(new URL(pre + '/__q/' + k + '=' + v + '/', u), req)); if (q.status === 200) return q; } } }
    let r = await env.ASSETS.fetch(new Request(new URL(pre + u.pathname + u.search, u), req));
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get('location') || '';
      const l = new URL(loc, u);
      if (l.pathname.startsWith(pre)) { const h = new Headers(r.headers); h.set('location', l.pathname.slice(pre.length) + l.search); return new Response(null, { status: r.status, headers: h }); }
      return r;
    }
    if (r.status === 404 && NOSPA.has(host)) { const nf = await env.ASSETS.fetch(new Request(new URL(pre + '/404', u), req)); return new Response(nf.status === 200 ? nf.body : 'Not found', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } }); }
    if (r.status === 404 && !/\.[a-z0-9]{2,5}$/i.test(u.pathname)) {
      const s = await env.ASSETS.fetch(new Request(new URL(pre + '/', u), req));
      return new Response(s.body, { status: 200, headers: s.headers });
    }
    return r;
  }
}
