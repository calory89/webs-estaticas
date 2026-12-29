// jurimatch.com: per-URL HTML at the edge.
// The site is a single-page app, so every URL is served the same index.html. Here we put each
// page's own title, description, canonical URL, robots rule, Open Graph tags, JSON-LD, hreflang,
// language and a short crawlable summary (with real firms from the database) into that HTML
// before it leaves Cloudflare. Source of the static values: _s/jurimatch.com/seo-manifest.json,
// written by the build in calory89/case-clarity-path (scripts/build-seo-manifest.mjs).
// Crawlers and link previews that do not run JavaScript then see the right page; the app
// replaces the summary inside #root as soon as it loads.

const ORIGIN = 'https://jurimatch.com';
const SB = 'https://oykcsmextclpdnugixqz.supabase.co/rest/v1/';
// Public anon key (already shipped in the site's JavaScript). Row-level security applies.
const ANON = 'sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X';
const CURATED = 'curated_2026_10';
const RESEARCH = 'research_2026_11';
const WIKIDATA = 'wikidata_2026_12';
const OSM = 'osm_2026_12';
// F2 (2-dic): public bodies and associations that the automatic research picked up are not firms: their
// pages stay out of search results and the sitemap.
const NON_FIRM = /\b(court|courts|poder judicial|tribunal|ministry|ministerio|government|gobierno|university|universidad|ombudsman|bar association|lawyers'? association|colegio de abogados|law society|association|federation|council|asociaci[oó]n|agrupaci[oó]n|federaci[oó]n|associa[cç][aã]o|sindicato|ayuntamiento|juzgado|stowarzyszenie|verband|verein)\b/i; // mejora 024: Spanish, Portuguese, Polish and German names of associations and public bodies
const isNonFirm = (n) => NON_FIRM.test(n) && !/\b(chambers|partners|funding|llp)\b/i.test(n);
const OG_IMAGE = ORIGIN + '/og-image.png';
const MANIFEST_TTL = 24 * 3600e3; // 27-dic-2026: the 8 MB manifest is part of the deployment (a new one starts new isolates), so it is parsed once per isolate
let manifest = null;
let manifestAt = 0;

async function loadManifest(env, u) {
  if (manifest && Date.now() - manifestAt < MANIFEST_TTL) return manifest;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL('/_s/jurimatch.com/seo-manifest.json', u)));
    if (r.status === 200) { manifest = await r.json(); manifestAt = Date.now(); }
  } catch (e) { /* keep the previous copy */ }
  return manifest;
}

// 29-dic-2026 (coste CPU): a new isolate used to parse the whole 8 MB manifest and to build the index of all 18,000
// firms (300-1,000 ms of CPU) to answer one page. Both are now also kept in KV cut in small pieces (binding
// KB_BUDGET, keys jm:*), and a page reads only its piece. When a piece is missing or anything fails, the old way is
// used and the pieces are written again in the background. Manifest pieces are keyed by the file's own ETag, so a
// publish never shows old texts. Firm pieces are rebuilt once a day; a firm that is not in them yet is still found by
// the name search in dynamicPage.
const KV_V = '1', M_SHARDS = 64, F_SHARDS = 128, F_FRESH = 24 * 3600e3;
const shardOf = (x, n) => { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % n; };
const kvGet = async (env, k) => { try { return env && env.KB_BUDGET ? await env.KB_BUDGET.get(k, { type: 'json', cacheTtl: 3600 }) : null; } catch (e) { return null; } };
const kvLock = async (env, k, ttl) => { try { if (await env.KB_BUDGET.get(k)) return false; await env.KB_BUDGET.put(k, '1', { expirationTtl: ttl }); return true; } catch (e) { return false; } };
let lite = null;
let liteInflight = null;
async function loadLite(env, u, ctx) {
  if (manifest) return manifest;
  if (lite) return lite;
  return liteInflight || (liteInflight = (async () => {
    try {
      if (!env.KB_BUDGET) return loadManifest(env, u);
      const hd = await env.ASSETS.fetch(new Request(new URL('/_s/jurimatch.com/seo-manifest.json', u), { method: 'HEAD' }));
      const tag = hd.status === 200 ? (hd.headers.get('etag') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 64) : '';
      if (!tag) return loadManifest(env, u);
      const pre = 'jm:m' + KV_V + ':' + tag + ':';
      const l = await kvGet(env, pre + 'lite');
      if (l && l.pages && l.generatedAt) { l.pre = pre; lite = l; return l; }
      const m = await loadManifest(env, u);
      if (m && ctx) ctx.waitUntil((async () => {
        if (!(await kvLock(env, pre + 'lock', 3600))) return;
        const sh = Array.from({ length: M_SHARDS }, () => ({}));
        const lp = {};
        for (const [p, x] of Object.entries(m.pages)) {
          sh[shardOf(p, M_SHARDS)][p] = x;
          const es = (x.alt || []).find((a) => a.hreflang === 'es');
          lp[p] = { h1: x.h1, ...(es ? { alt: [{ hreflang: 'es', href: es.href }] } : {}) };
        }
        const o = { expirationTtl: 60 * 86400 };
        await Promise.all(sh.map((x, i) => env.KB_BUDGET.put(pre + 'p' + i, JSON.stringify(x), o)));
        // Written last: its presence means that every piece is there.
        await env.KB_BUDGET.put(pre + 'lite', JSON.stringify({ ...m, pages: lp }), o);
      })().catch(() => {}));
      return m;
    } catch (e) { return loadManifest(env, u); }
  })().finally(() => { liteInflight = null; }));
}
// The whole entry of a page of the manifest (the light copy only has its title and its Spanish pair).
async function fullPage(m, path, env, u) {
  const p = Object.prototype.hasOwnProperty.call(m.pages, path) ? m.pages[path] : null;
  if (!p || !m.pre) return p;
  const s = await kvGet(env, m.pre + 'p' + shardOf(path, M_SHARDS));
  if (s && s[path]) return s[path];
  const f = await loadManifest(env, u);
  return (f && f.pages[path]) || null;
}
// One firm: { i: id, n: name, b: [[slug, id, name, website] of the firms with the same name], g: country, s: [[name, slug] x 6] }.
let firmPut = false;
async function firmPiece(slug, env, ctx) {
  const s = await kvGet(env, 'jm:f' + KV_V + ':' + shardOf(slug, F_SHARDS));
  if (env && env.KB_BUDGET && (!s || Date.now() - s.at > F_FRESH) && !firmPut) {
    firmPut = true;
    ctx.waitUntil(writeFirmPieces(env, ctx).catch(() => {}).then(() => { firmPut = false; }));
  }
  return s;
}
async function writeFirmPieces(env, ctx) {
  if (!(await kvLock(env, 'jm:f' + KV_V + ':lock', 21600))) return;
  const ix = await firmIndex(ctx);
  if (!ix || ix.bySlug.size < 1000) return;
  const at = Date.now();
  const sh = Array.from({ length: F_SHARDS }, () => ({ at, f: {} }));
  const pos = new Map();
  for (const [k, g] of ix.byCountry) { const m = new Map(); g.firms.forEach(([, sl], i) => { if (!m.has(sl)) m.set(sl, i); }); pos.set(k, m); }
  for (const [slug, f] of ix.bySlug) {
    const same = (ix.byBase.get(slugify(f.firm_name)) || []).filter(([r]) => r.id !== f.id).map(([r, sl]) => [sl, r.id, r.firm_name, r.website]);
    const c = (f.countries_norm || []).find((x) => x && isCountry(x));
    const ck = c ? slugify(String(c).trim().toLowerCase()) : '';
    const g = c ? ix.byCountry.get(ck) : null;
    const sib = neighbours(g, slug, g ? pos.get(ck).get(slug) : undefined);
    sh[shardOf(slug, F_SHARDS)].f[slug] = { i: f.id, n: f.firm_name, ...(same.length ? { b: same } : {}), c: ck, g: sib.name, s: sib.list.map(([r, sl]) => [r.firm_name, sl]) };
  }
  await Promise.all(sh.map((x, i) => env.KB_BUDGET.put('jm:f' + KV_V + ':' + i, JSON.stringify(x), { expirationTtl: 14 * 86400 })));
  await env.KB_BUDGET.put('jm:i' + KV_V, JSON.stringify([...ix.byId]), { expirationTtl: 14 * 86400 });
}
// Six neighbours of a firm in the directory of its country (name order).
function neighbours(g, slug, known) {
  if (!g || g.firms.length < 2) return { name: '', list: [] };
  const at = known !== undefined ? known : g.firms.findIndex(([, sl]) => sl === slug);
  const out = [];
  for (let d = 1; out.length < 6 && d < g.firms.length; d++) {
    for (const i of [at - d, at + d]) {
      if (out.length < 6 && at >= 0 && i >= 0 && i < g.firms.length) out.push(g.firms[i]);
    }
    if (at < 0 && out.length < 6) out.push(g.firms[d - 1]);
  }
  return { name: g.name, list: out };
}
// id -> slug, for the lists of firms in the case type and country pages.
let idMap = null;
let idMapAt = 0;
async function slugById(env, ctx) {
  if (firmIx) return firmIx.byId;
  if (idMap && Date.now() - idMapAt < 6 * 3600e3) return idMap;
  const a = await kvGet(env, 'jm:i' + KV_V);
  if (Array.isArray(a) && a.length) { idMap = new Map(a); idMapAt = Date.now(); return idMap; }
  const ix = await firmIndex(ctx).catch(() => null);
  return ix ? ix.byId : null;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const clean = (s) => String(s || '').replace(/\s+—\s+/g, ': ').replace(/—/g, ', ');
const titleCaseLabel = (s) => clean(s).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
// Same canonical fee labels as src/lib/labels.ts in the app.
const FEE_RULES = [
  [/no[\s-]*win[\s,-]*no[\s-]*fee|pay only if you win|only pay if you win|no recovery,?\s*no fee|no cure,?\s*no pay|no success,?\s*no fee|no collection,?\s*no (fee|cost|commission)/i, 'No win, no fee'],
  [/conditional fee/i, 'Conditional fee agreement (CFA)'],
  [/damages[\s-]*based/i, 'Damages-based agreement (DBA)'],
  [/cuota\s*litis/i, 'Cuota litis (success fee)'],
  [/quota\s*litis/i, 'Quota litis (success fee)'],
  [/erfolgshonorar/i, 'Erfolgshonorar (success fee)'],
  [/contingen/i, 'Contingency fee'],
  [/hybrid/i, 'Hybrid (fixed fee plus success fee)'],
  [/success[\s_-]*fee|honorarios?\s+de\s+[ée]xito|result[\s-]*based|results[\s-]*only/i, 'Success fee'],
  [/third[\s_-]*party|litigation[\s_-]*fund|non[\s-]*recourse|claim purchase|buys?\/?funds? claims/i, 'Litigation funding'],
  [/commission/i, 'Commission on recovery'],
];
const feeLabel = (raw) => { const s = titleCaseLabel(raw); if (!s) return ''; for (const [re, l] of FEE_RULES) if (re.test(s)) return l; return s.length <= 40 ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : ''; };
const INDEXED_SHORT = 'Fee terms not confirmed by JuriMatch; reviews come only from verified clients.';
const INDEXED_NOTE = "Indexed from public research. Our team has not confirmed this firm's fee terms; check them with the firm.";

export function normPath(p) {
  let x = p || '/';
  try { x = decodeURIComponent(x); } catch (e) { /* keep raw */ }
  if (x.length > 1) x = x.replace(/\/+$/, '');
  return x || '/';
}

// What happened while one request was answered (for the Server-Timing header and for the page cache):
// `stale` when a database read failed and an older copy was used, `page` = hit | miss for the page cache.
const REQ_NOTES = new WeakMap();
const note = (ctx, k, v) => { try { const n = REQ_NOTES.get(ctx) || {}; n[k] = v; REQ_NOTES.set(ctx, n); } catch (e) { /* ctx is not an object in some tests */ } };
const notes = (ctx) => { try { return REQ_NOTES.get(ctx) || {}; } catch (e) { return {}; } };

// Database reads, cached at the edge for an hour (the app always loads fresh data itself).
// Mejora 301 (19-dic): each read is kept for a day, not an hour, with the time it was made. For the first hour
// it is used as before. After that the database is asked again, and if it does not answer (down, slow, an
// error) the older copy is used instead of nothing: a listing then keeps its firms and a profile its facts
// during a database outage, where they used to lose them or answer 404.
// Mejora 309 (19-dic): while the database is not answering (a read timed out, the connection failed or it
// answered 5xx), reads that have an older copy use it at once for the next 30 s, instead of each request
// waiting up to 8 s for another timeout. A read with no copy at all still tries. The pause is kept per table
// or function, so one function that keeps failing does not hold back the reads of the others.
const SB_FRESH_MS = 3600e3;
const SB_KEEP_S = 86400;
const SB_PAUSE_MS = 30e3;
const sbDown = new Map();
async function sbCached(kind, url, ctx, read) {
  const resource = url.slice(SB.length).split('?')[0];
  const cache = caches.default;
  const key = new Request('https://jurimatch-edge-cache.internal/v2/' + kind + '/' + encodeURIComponent(url));
  const hit = await cache.match(key).catch(() => null); // Mejora 002: a cache error falls back to the database
  const old = hit ? await hit.json().catch(() => null) : null;
  const usable = !!old && typeof old.at === 'number' && 'v' in old;
  if (usable && Date.now() - old.at < SB_FRESH_MS) return old.v;
  if (usable && Date.now() < (sbDown.get(resource) || 0)) { note(ctx, 'stale', true); return old.v; }
  let fresh;
  try { fresh = await read(); sbDown.delete(resource); } catch (e) { fresh = undefined; sbDown.set(resource, Date.now() + SB_PAUSE_MS); }
  if (fresh === undefined || fresh === null) {
    if (usable) { note(ctx, 'stale', true); return old.v; }
    return null;
  }
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify({ at: Date.now(), v: fresh }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + SB_KEEP_S } })).catch(() => {}));
  return fresh;
}
const SB_HEADERS = { apikey: ANON, authorization: 'Bearer ' + ANON, 'accept-profile': 'jurimatch' };
async function sb(path, ctx) {
  const url = SB + path;
  return sbCached('rows', url, ctx, async () => {
    // Mejora 023: a database read that takes over 8 s gives up (the page is then served unchanged).
    const r = await fetch(url, { headers: SB_HEADERS, signal: AbortSignal.timeout(8000) });
    if (r.status >= 500) throw new Error('database ' + r.status);
    if (!r.ok) return null;
    return r.json();
  });
}

const FIRM_COLS = 'id,firm_name,description,category,typical_model,countries_served,case_types,source,website,last_verified_at,verification_source_url';
// T3 (27-nov): the profile page gets the same public columns the app reads (useFirmProfile.ts FIRM_PROFILE_FULL_COLS),
// handed to the app in window.__JM_FIRM so the profile renders without waiting for its own database read.
const PROFILE_COLS = FIRM_COLS + ',countries_norm,jurisdictions,specialties,fee_models,verified,fee_model_verified,logo_url,min_claim_size,min_claim_threshold,domain_checked_at,domain_resolves,listing_tier,is_winwin';
// Hand-verified = fee terms confirmed by our team on the firm's own site, less than 12 months ago.
const isHand = (f) => f.source === CURATED && !!f.last_verified_at && Date.now() - Date.parse(f.last_verified_at) < 365 * 864e5;
const pgArr = (vals) => '{' + vals.map((v) => '"' + String(v).replace(/(["\\])/g, '\\$1') + '"').join(',') + '}';

// Row count for a PostgREST filter (HEAD + Prefer: count=exact), cached at the edge for an hour
// (and, like the reads above, answered from the last good copy when the database does not answer).
async function sbCount(path, ctx) {
  const url = SB + path;
  return sbCached('count', url, ctx, async () => {
    const r = await fetch(url, { method: 'HEAD', headers: { ...SB_HEADERS, prefer: 'count=exact' }, signal: AbortSignal.timeout(8000) });
    if (r.status >= 500) throw new Error('database ' + r.status);
    const m = (r.headers.get('content-range') || '').match(/\/(\d+)$/);
    return m ? Number(m[1]) : null;
  });
}

async function listFirms(list, ctx) {
  const base = 'lawyers?select=' + FIRM_COLS + '&status=eq.active&quarantine_reason=is.null&domain_resolves=is.true&is_winwin=is.true&accepting_cases=not.is.false&listing_tier=in.(partner,verified_listing)'
    + (list.types ? '&case_types=ov.' + encodeURIComponent(pgArr(list.types)) : '')
    + (list.country ? '&countries_norm=cs.' + encodeURIComponent(pgArr([list.country])) : '')
    + (list.category ? '&category=eq.' + encodeURIComponent(list.category) : '');
  const countBase = base.replace('select=' + FIRM_COLS, 'select=id');
  const [v, ix, nv, ni] = await Promise.all([
    sb(base + '&source=eq.' + CURATED + '&order=firm_name&limit=20', ctx),
    sb(base + '&or=(source.is.null,source.neq.' + CURATED + ')&limit=10', ctx),
    sbCount(countBase + '&source=eq.' + CURATED + '&limit=1', ctx).catch(() => null),
    sbCount(countBase + '&or=(source.is.null,source.neq.' + CURATED + ')&limit=1', ctx).catch(() => null),
  ]);
  return { verified: v || [], indexed: ix || [], nVerified: nv, nIndexed: ni };
}

// Mejora 073 (7-dic): every listed firm links to its page (indexed firms too, now that each has one), with the
// slug from the firm index (right for firms that share a name) and the Spanish profile on Spanish pages.
function firmItem(f, verified, es, slug) {
  const where = (f.countries_served || []).slice(0, 3).join(', ');
  const model = f.typical_model ? feeLabel(f.typical_model) : '';
  const name = slug ? '<a href="' + esc((es ? '/es/despachos/' : '/firms/') + slug) + '">' + esc(f.firm_name) + '</a>' : esc(f.firm_name);
  return '<li>' + name + ' (' + (verified ? (es ? 'verificado a mano' : 'hand-verified') : (es ? 'indexado, sin verificar' : 'indexed, not verified')) + ')'
    + (f.category === 'collection_agency' ? (es ? ', agencia de recobro (no es un despacho)' : ', debt collection agency (not a law firm)') : '')
    + (where ? ', ' + esc(where) : '') + (model ? ', ' + esc(model) : '') + '</li>';
}

function breadcrumbLd(crumbs) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + path })) };
}

// 1-nov (indexing): a firm profile links to the listing pages that exist for its case types and
// countries, so crawlers that do not run JavaScript find the related pages (only existing pages).
function firmLinks(f, m) {
  const pages = (m && m.pages) || {};
  const out = [];
  const add = (href, text) => { if (pages[href] && !out.some((x) => x.href === href) && out.length < 10) out.push({ href, text }); };
  // Mejora 091 (7-dic): case types and countries as they are written in the records ("personal injury",
  // "employment disputes", "United Kingdom") resolved with the manifest's own aliases. Before, only
  // "personal_injury"-style values matched, so most profiles linked to no listing page.
  const A = (m && m.aliases) || {};
  const typeOf = (x) => { const k = slugify(String(x).replace(/_/g, ' ')); return pages['/lawyers/' + k] ? k : (A.type || {})[k] || null; };
  const countryOf = (x) => { const k = slugify(x); return (A.country || {})[k] || k; };
  const types = [...new Set((f.case_types || []).map(typeOf).filter(Boolean))].slice(0, 6);
  const countries = [...new Set((f.countries_served || []).map(countryOf).filter(Boolean))].slice(0, 3);
  for (const t of types) for (const c of countries) add('/lawyers/' + t + '/' + c, (pages['/lawyers/' + t + '/' + c] || {}).h1 || '');
  for (const c of countries) add('/countries/' + c, (pages['/countries/' + c] || {}).h1 || '');
  for (const t of types) add('/lawyers/' + t, (pages['/lawyers/' + t] || {}).h1 || '');
  add('/firms', 'All firms and funders');
  return out.filter((x) => x.text);
}

// 1-nov (indexing): article text for crawlers that do not run JavaScript (blog posts are plain
// text with light Markdown). Escaped; headings, lists and paragraphs only.
function articleHtml(text) {
  const src = String(text || '').slice(0, 20000);
  const inline = (t) => esc(clean(t)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((?:https?:\/\/jurimatch\.com)?(\/[^)\s]*)\)/g, '<a href="$2">$1</a>').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  let html = '', list = false;
  for (const raw of src.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    const li = line.match(/^(?:[-*]|\d+\.)\s+(.*)$/);
    if (li) { if (!list) { html += '<ul>'; list = true; } html += '<li>' + inline(li[1]) + '</li>'; continue; }
    if (list) { html += '</ul>'; list = false; }
    if (h) html += (h[1].length <= 2 ? '<h2>' : '<h3>') + inline(h[2]) + (h[1].length <= 2 ? '</h2>' : '</h3>');
    else html += '<p>' + inline(line) + '</p>';
  }
  if (list) html += '</ul>';
  return html;
}

// F3 (2-dic): firms that share a name each get their own page. In each group of public firms with the same
// name slug, the one with the lowest id keeps the plain slug; the others add their website (adl-law-adl-fr).
// Same rule in the app (src/lib/firmSlug.ts).
const domSlug = (u) => slugify(String(u || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0]);
export function firmSlugs(rows) {
  const g = new Map();
  for (const r of rows) { const b = slugify(r.firm_name); if (!b) continue; if (!g.has(b)) g.set(b, []); g.get(b).push(r); }
  const out = new Map();
  for (const [b, list] of g) { list.sort((x, y) => String(x.id).localeCompare(String(y.id))); list.forEach((r, i) => out.set(r, i === 0 ? b : b + '-' + domSlug(r.website))); }
  return out;
}
const badName = (n) => !/^[\p{L}\p{N}]/u.test(String(n || '').trim());

// F19 (3-dic): About text from the record only; same wording as the app (src/lib/firmBio.ts).
const bioLabel = (x) => String(x).replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().replace(/\bchf\b/g, 'CHF');
const bioList = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
const THE = /^(United Kingdom|United States|Netherlands|United Arab Emirates|Philippines|Czech Republic|Dominican Republic|Bahamas|Gambia|Maldives)$/;
const bioCountry = (c) => (THE.test(c) ? 'the ' + c : c);
const hostOf = (u) => String(u || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0];
// Mejora 251 (14-dic): the first view of a firm page has the header the app draws (initials on the firm's colour,
// the name, one line, and a strip with four facts), so the page does not change shape when the app takes over.
// Same rules as the app: src/lib/firmMonogram.ts (initials, hue), src/lib/seo/firmCity.ts (town) and FirmProfile.tsx.
const MONO_SKIP = new Set(['the', 'and', '&', 'of', 'y', 'e', 'et', 'und', 'de', 'del', 'la', 'le', 'les', 'los', 'las', 'di', 'da', 'do', 'von', 'van', 'der', 'den', 'für', 'for']);
const MONO_SUFFIX = /^(llp|llc|ltd|limited|plc|pllc|pc|pa|inc|gmbh|ag|sa|sl|slp|slu|srl|spa|sas|sarl|bv|nv|kg|mbb|partg|ab|as|oy|sp|zoo|s\.?l\.?p?|s\.?a\.?|s\.?r\.?l\.?)$/i;
const MONO_HUES = [153, 172, 196, 212, 228, 252, 276, 318, 346, 14, 28, 42];
function firmInitials(name) {
  const words = String(name || '').replace(/[()[\]{}"'“”‘’.,]/g, ' ').split(/[\s/|-]+/).map((w) => w.trim()).filter((w) => w && /\p{L}|\p{N}/u.test(w));
  const meaningful = words.filter((w) => !MONO_SKIP.has(w.toLowerCase()) && !MONO_SUFFIX.test(w));
  const pick = meaningful.length ? meaningful : words;
  if (!pick.length) return '?';
  const first = (w) => [...w].find((ch) => /\p{L}|\p{N}/u.test(ch)) || '';
  const raw = pick.length === 1 ? [...pick[0]].filter((ch) => /\p{L}|\p{N}/u.test(ch)).slice(0, 2).join('') : first(pick[0]) + first(pick[1]);
  return raw.toLocaleUpperCase() || '?';
}
function firmHue(name) {
  const x = String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return MONO_HUES[h % MONO_HUES.length];
}
const NOT_A_CITY = /(-wide\b|\bwide\b|nationwide|countrywide|multiple|several|\boffices?\b|\bonline\b|\bremote\b|\binternational\b|\bglobal\b)/i;
function firmTown(description) {
  const d = String(description || '');
  const i = d.indexOf(' · ');
  if (i <= 0) return '';
  let pre = d.slice(0, i).trim();
  const paren = pre.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  if (paren) { if (/^\s*(\d+\s+)?offices?\b/i.test(paren[2])) return ''; pre = paren[1].trim(); }
  if (!pre || pre.length > 40 || NOT_A_CITY.test(pre) || /\d/.test(pre) || !/^\p{Lu}/u.test(pre)) return '';
  if (pre.split(',')[0].trim().split(/\s+/).length > 4) return '';
  return pre;
}
const someOf = (xs, more) => (xs.length <= 2 ? xs.join(', ') : xs.slice(0, 2).join(', ') + more(xs.length - 2));
const ES_FEE = { 'No win, no fee': 'Sin éxito no se cobra', 'Conditional fee agreement (CFA)': 'Acuerdo de honorarios condicionados (CFA)', 'Damages-based agreement (DBA)': 'Porcentaje de la indemnización (DBA)', 'Cuota litis (success fee)': 'Cuota litis', 'Quota litis (success fee)': 'Quota litis', 'Erfolgshonorar (success fee)': 'Erfolgshonorar (honorario de éxito)', 'Contingency fee': 'Honorarios contingentes', 'Hybrid (fixed fee plus success fee)': 'Mixto (fijo más éxito)', 'Success fee': 'Honorarios de éxito', 'Litigation funding': 'Financiación de litigios', 'Commission on recovery': 'Comisión sobre lo recuperado' };
const dayEn = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.getUTCDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const dayEs = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.getUTCDate() + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getUTCMonth()] + ' de ' + d.getUTCFullYear(); };
/** The header of a firm page: initials, hue, the line under the name and the four facts of the strip. */
function firmHero(f, es, hand, researched, feeOn) {
  const name = String(f.firm_name).trim();
  const town = hand ? firmTown(f.description) : '';
  const uniq = (xs) => { const seen = new Set(); return xs.filter((x) => { const k = String(x || '').trim().toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };
  const place = (j) => { const v = String(j).trim(); const cut = v.indexOf(' ('); const head = cut > 0 ? v.slice(0, cut) : v; return head.replace(/(^|[\s-])(\p{Ll})/gu, (_m, a, b) => a + b.toUpperCase()).replace(/(?!^)\b(And|Of|The)\b/g, (x) => x.toLowerCase()) + (cut > 0 ? v.slice(cut) : ''); };
  const rawCountries = uniq([...(f.countries_served || []), ...(f.jurisdictions || [])]);
  const rawTypes = uniq([...(f.specialties || []), ...(f.case_types || [])].map((x) => titleCaseLabel(x)));
  const listed = [...new Set((f.fee_models || []).map((x) => feeLabel(x)).filter(Boolean))];
  const fees = listed.length ? listed : [feeLabel(f.typical_model)].filter(Boolean);
  const hasFee = fees.length > 0 || !!clean(f.typical_model).trim();
  const checked = f.domain_checked_at ? (es ? dayEs(f.domain_checked_at) : dayEn(f.domain_checked_at)) : '';
  if (es) {
    const countries = uniq(rawCountries.map(esCountry).filter(Boolean));
    const types = uniq(rawTypes.map(esType).filter(Boolean)).map((t) => t.charAt(0).toUpperCase() + t.slice(1));
    const more = (n) => ' y ' + n + ' más';
    const status = !hasFee ? 'Pida sus condiciones por escrito' : hand ? 'Leídos en su web por nuestro equipo' : researched ? 'Leídos en su web en noviembre de 2026' : f.fee_model_verified ? 'Hallados en su web por una comprobación automática' : 'De fuentes públicas, sin confirmar';
    const feesEs = fees.map((x) => ES_FEE[x] || x);
    const bio0 = firmBioEs(f, false, false)[0].replace(name + ' es una ', '').replace(name + ' es un ', '');
    return {
      mono: firmInitials(name), hue: firmHue(name), logo: /^https:\/\//.test(String(f.logo_url || '')) ? f.logo_url : '', lead: bio0.charAt(0).toUpperCase() + bio0.slice(1),
      strip: [
        ...(town ? [['Sede', town]] : []),
        ['Trabaja en', countries.length ? someOf(countries, more) : 'No consta'],
        ['Casos', types.length ? someOf(types, more) : 'No consta'],
        ['Honorarios', feesEs.length ? someOf(feesEs, more) : hasFee ? 'Constan' : 'No constan', status],
        ...(!town ? [['Web', hostOf(f.website) || 'No consta', checked ? 'Comprobada el ' + checked : '']] : []),
      ],
    };
  }
  const more = (n) => ' and ' + n + ' more';
  const types = rawTypes.map((x) => { const t = x.toLowerCase(); return (t.charAt(0).toUpperCase() + t.slice(1)).replace(/\bchf\b/gi, 'CHF'); });
  const status = !hasFee ? 'Ask the firm for its terms in writing' : hand ? 'Read on its website by our team' : researched ? 'Read on its website in November 2026' : f.fee_model_verified ? 'Found on its website by an automatic check' : 'From public research, not confirmed';
  // The line under the name, as in the app (standfirstOf): the checked description without its "Town · " start,
  // or what the firm is and where it works.
  const desc = clean(f.description).trim();
  const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
  const lead = hand && desc ? cap(desc.includes(' · ') ? desc.slice(desc.indexOf(' · ') + 3) : desc)
    : researched && desc ? cap(desc.replace(/^Based in [^.]+\.\s*/, ''))
    : cap(firmBio(f, false, false)[0].replace(name + ' is an ', '').replace(name + ' is a ', ''));
  // A long description (a firm that wrote its own): its first sentences under the name, as the app does.
  const short = (t) => { if (t.length <= 220) return t; const cut = t.slice(0, 200); const m = cut.match(/^[\s\S]*[.!?](?=\s)/); return m && m[0].length >= 40 ? m[0] : cut.replace(/\s+\S*$/, '') + '…'; };
  return {
    mono: firmInitials(name), hue: firmHue(name), logo: /^https:\/\//.test(String(f.logo_url || '')) ? f.logo_url : '', lead: short(lead),
    strip: [
      ...(town ? [['Based in', town]] : []),
      ['Works in', rawCountries.length ? someOf(rawCountries.map(place), more) : 'Not listed'],
      ['Cases', types.length ? someOf(types, more) : 'Not listed'],
      ['Fee terms', fees.length ? someOf(fees, more) : hasFee ? 'On file' : 'None on file', status],
      ...(!town ? [['Website', f.website ? (f.domain_checked_at ? 'Online at last check' : hostOf(f.website)) : 'None on file', checked ? 'Checked ' + checked : '']] : []),
    ],
  };
}

function firmBio(f, researched, feesChecked) {
  const name = String(f.firm_name).trim();
  const kind = f.category === 'funder' ? 'a litigation funder' : f.category === 'asset_tracer' ? 'an asset tracing firm' : 'a law firm';
  const countries = (f.countries_served || []).filter(Boolean).slice(0, 4);
  // Mejora 044: the place also from hand-checked descriptions ("Murcia · ...").
  const place = (String(f.description || '').match(/^Law (?:firm|office) (?:based )?in ([^.]{2,80})\./) || String(f.description || '').match(/^([^·.]{2,60}) · /) || [])[1];
  const p = [name + ' is ' + kind + (place ? ' in ' + place : countries.length ? ' working in ' + bioList(countries.map(bioCountry)) : '') + '.'];
  const types = [...new Set([...(f.specialties || []), ...(f.case_types || [])].map(bioLabel))].filter(Boolean).slice(0, 6);
  if (types.length) p.push('The cases it lists include ' + bioList(types) + '.');
  const quote = researched ? String(f.typical_model || '').trim() : '';
  p.push(quote ? 'On its own website it says: "' + quote + '"' : feesChecked ? 'JuriMatch read its fee terms on its own website.' : 'JuriMatch has not confirmed its fees. Ask ' + name + ' for its terms in writing before you sign anything.');
  const site = hostOf(f.website);
  if (site) p.push('Its website is ' + site + '.');
  return p;
}

// Mejora 037 (7-dic): Spanish firm profile at the edge (/es/despachos/<slug>), from the same record.
// Only labels with a Spanish name are shown in Spanish; country and case-type names without one are left out
// of the Spanish lists rather than mixed in English.
const ES_CC = { 'united states': 'Estados Unidos', 'united kingdom': 'Reino Unido', spain: 'España', germany: 'Alemania', france: 'Francia', italy: 'Italia', portugal: 'Portugal', netherlands: 'Países Bajos', ireland: 'Irlanda', switzerland: 'Suiza', belgium: 'Bélgica', austria: 'Austria', mexico: 'México', brazil: 'Brasil', argentina: 'Argentina', colombia: 'Colombia', chile: 'Chile', panama: 'Panamá', canada: 'Canadá', australia: 'Australia', peru: 'Perú', poland: 'Polonia', 'south africa': 'Sudáfrica', japan: 'Japón', turkey: 'Turquía', india: 'India', slovakia: 'Eslovaquia', israel: 'Israel', romania: 'Rumanía', 'united arab emirates': 'Emiratos Árabes Unidos', norway: 'Noruega', vietnam: 'Vietnam', greece: 'Grecia', thailand: 'Tailandia', philippines: 'Filipinas', singapore: 'Singapur', 'saudi arabia': 'Arabia Saudí', nigeria: 'Nigeria', bulgaria: 'Bulgaria', finland: 'Finlandia', sweden: 'Suecia', malaysia: 'Malasia', 'czech republic': 'República Checa', estonia: 'Estonia', indonesia: 'Indonesia', kenya: 'Kenia', 'hong kong': 'Hong Kong', 'south korea': 'Corea del Sur', ecuador: 'Ecuador', serbia: 'Serbia', egypt: 'Egipto', denmark: 'Dinamarca', 'new zealand': 'Nueva Zelanda', venezuela: 'Venezuela', ghana: 'Ghana', lithuania: 'Lituania', taiwan: 'Taiwán', cyprus: 'Chipre', 'costa rica': 'Costa Rica', qatar: 'Catar', croatia: 'Croacia', hungary: 'Hungría', pakistan: 'Pakistán', paraguay: 'Paraguay', uruguay: 'Uruguay', jamaica: 'Jamaica', 'dominican republic': 'República Dominicana', lebanon: 'Líbano', senegal: 'Senegal', china: 'China', latvia: 'Letonia', ukraine: 'Ucrania', bahamas: 'Bahamas', morocco: 'Marruecos', guatemala: 'Guatemala', jordan: 'Jordania', slovenia: 'Eslovenia', bolivia: 'Bolivia', uganda: 'Uganda', honduras: 'Honduras', bangladesh: 'Bangladés', iceland: 'Islandia', 'bosnia and herzegovina': 'Bosnia y Herzegovina', 'trinidad and tobago': 'Trinidad y Tobago', russia: 'Rusia', 'puerto rico': 'Puerto Rico', cameroon: 'Camerún', malta: 'Malta', luxembourg: 'Luxemburgo', 'el salvador': 'El Salvador', nicaragua: 'Nicaragua', cuba: 'Cuba', andorra: 'Andorra', global: 'Global' };
const ES_CT = { 'commercial litigation': 'litigios mercantiles', 'employment disputes': 'conflictos laborales', 'personal injury': 'lesiones personales', 'real estate disputes': 'conflictos inmobiliarios', insolvency: 'insolvencia', 'debt recovery': 'recobro de deudas', 'insurance disputes': 'conflictos con aseguradoras', 'civil claims': 'reclamaciones civiles', arbitration: 'arbitraje', 'consumer protection': 'protección del consumidor', 'medical negligence': 'negligencias médicas', 'social security benefits': 'prestaciones de la seguridad social', fraud: 'fraude', 'contract disputes': 'incumplimiento de contrato', 'contract dispute': 'incumplimiento de contrato', 'breach of contract': 'incumplimiento de contrato', 'securities fraud': 'fraude bursátil', 'intellectual property': 'propiedad intelectual', 'intellectual property disputes': 'propiedad intelectual', 'class action': 'demandas colectivas', 'class actions': 'demandas colectivas', 'consumer class action': 'demandas colectivas de consumidores', 'product claims': 'productos defectuosos', 'banking disputes': 'conflictos bancarios', 'banking litigation': 'conflictos bancarios', 'investment fraud': 'fraude de inversión', 'partnership and shareholder disputes': 'conflictos entre socios', 'partnership disputes': 'conflictos entre socios', 'shareholder disputes': 'conflictos entre socios', 'asset recovery': 'recuperación de activos', 'commercial fraud': 'fraude mercantil', 'unpaid invoices': 'facturas impagadas', 'commercial debt collection': 'recobro de deudas comerciales', 'judgment enforcement': 'ejecución de sentencias', 'consumer claims': 'reclamaciones de consumo', antitrust: 'competencia (antimonopolio)', 'professional negligence': 'negligencia profesional', whistleblower: 'denunciantes', 'financial disputes': 'conflictos financieros', 'data protection claims': 'protección de datos', 'dispute resolution': 'resolución de conflictos', 'construction disputes': 'conflictos de construcción', construction: 'construcción', 'insurance claims': 'reclamaciones a aseguradoras', 'consumer debt recovery': 'recobro de deudas de consumo', 'commercial disputes': 'conflictos mercantiles', 'international debt collection': 'recobro internacional de deudas', litigation: 'litigios', 'real estate': 'inmobiliario', 'b2b debt recovery': 'recobro de deudas entre empresas', 'civil litigation': 'litigios civiles', 'skip tracing': 'localización de deudores', 'corporate law': 'derecho mercantil', 'group litigation': 'demandas colectivas', 'shareholder disputes ': 'conflictos entre socios', 'cartel damages': 'daños por cártel', 'aviation claims': 'reclamaciones aéreas', 'flight delay claims': 'retrasos de vuelos', 'clinical negligence': 'negligencias médicas', 'employment law': 'derecho laboral', 'family law': 'derecho de familia', 'criminal defence': 'defensa penal', immigration: 'extranjería', 'tax disputes': 'conflictos fiscales' };
// Mejora 148 (7-dic): every country gets its Spanish name. The hand-made list (ES_CC) wins; the rest come from
// the ISO region names in Spanish (Intl), matched through their English names ("Iran" -> "Irán").
let ES_INTL = null;
function esIntl(low) {
  if (!ES_INTL) {
    ES_INTL = new Map();
    try {
      const en = new Intl.DisplayNames(['en'], { type: 'region' });
      const esN = new Intl.DisplayNames(['es'], { type: 'region' });
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (const x of A) for (const y of A) {
        const code = x + y;
        let e = '', n = '';
        try { e = en.of(code) || ''; n = esN.of(code) || ''; } catch (err) { e = ''; }
        if (!e || e === code || !n || n === code) continue;
        const name = n.replace(/\s*\(.*\)$/, '').replace(/\s+RAE de China$/, '');
        for (const k of [e.toLowerCase(), e.toLowerCase().replace(/ & /g, ' and '), e.toLowerCase().replace(/\s*\(.*\)$/, ''), e.toLowerCase().replace(/\s+-\s+.*$/, '')]) if (!ES_INTL.has(k)) ES_INTL.set(k, name);
      }
    } catch (err) { /* no Intl: English names stay */ }
  }
  return ES_INTL.get(low) || null;
}
const esCountry = (c) => { const low = String(c || '').trim().toLowerCase(); if (!low || low === 'global') return ES_CC[low] || null; return ES_CC[low] || esIntl(low); };
const esType = (t) => ES_CT[String(t || '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()] || null;
const esList = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);
function firmBioEs(f, researched, feesChecked) {
  const name = String(f.firm_name).trim();
  const kind = f.category === 'funder' ? 'una financiadora de litigios' : f.category === 'asset_tracer' ? 'una empresa de localización de bienes' : 'un despacho de abogados';
  const countries = [...new Set((f.countries_served || []).map(esCountry).filter(Boolean))].slice(0, 4);
  const place = (String(f.description || '').match(/^Law (?:firm|office) (?:based )?in ([^.]{2,80})\./) || String(f.description || '').match(/^([^·.]{2,60}) · /) || [])[1];
  const art = (c) => ({ 'Reino Unido': 'el Reino Unido', 'Países Bajos': 'los Países Bajos', 'Emiratos Árabes Unidos': 'los Emiratos Árabes Unidos' }[c] || c);
  const p = [name + ' es ' + kind + (place ? ' con sede en ' + place : countries.length ? ' que trabaja en ' + esList(countries.map(art)) : '') + '.'];
  const types = [...new Set([...(f.specialties || []), ...(f.case_types || [])].map(esType).filter(Boolean))].slice(0, 6);
  if (types.length) p.push('Entre los casos que indica están: ' + esList(types) + '.');
  const quote = researched ? String(f.typical_model || '').trim() : '';
  p.push(quote ? 'En su propia web dice: «' + quote + '»' : feesChecked ? 'JuriMatch leyó sus condiciones de honorarios en su propia web.' : 'JuriMatch no ha confirmado sus honorarios. Pida a ' + name + ' sus condiciones por escrito antes de firmar nada.');
  const site = hostOf(f.website);
  if (site) p.push('Su web es ' + site + '.');
  return p;
}

// Every public firm with a working website (up to 45,000, read 1,000 at a time, each page cached 1 h).
// Used by the sitemap and by the country directory (mejora 018).
const ALL_FIRM_COLS = 'id,firm_name,website,source,verified,last_verified_at,domain_checked_at,countries_norm';
async function readAllPublicFirms(ctx) {
  const pages = await Promise.all(Array.from({ length: 45 }, (_, i) => i * 1000).map((o) => sb('lawyers?select=' + ALL_FIRM_COLS + '&status=eq.active&quarantine_reason=is.null&domain_resolves=is.true&listing_tier=in.(partner,verified_listing)&order=id&limit=1000&offset=' + o, ctx)));
  // Mejora 306 (19-dic): a list with a page missing is not a list. When one of the 45 reads fails (and there is
  // no older copy of it), the firms of that page used to vanish from the list that was then kept for six
  // hours: their pages answered 404 and they dropped out of the sitemap. Nothing is returned instead, so the
  // previous complete list stays in use and the next request tries again. (A page past the end is an empty
  // list, not a failure.)
  if (pages.some((x) => !Array.isArray(x))) return [];
  return pages.flat();
}
// Mejora 020 (7-dic): the whole list is also kept as one copy for 6 h; after 1 h it is still served at once
// and refreshed in the background, so the directory and the sitemap no longer wait ~7 s every hour.
let allFirmsInflight = null;
async function allPublicFirms(ctx) {
  const cache = caches.default;
  const key = new Request('https://jurimatch-edge-cache.internal/all-firms/v1');
  const hit = await cache.match(key).catch(() => null);
  // Mejora 097: requests that arrive while the list is being read wait for that one read instead of each
  // starting their own 45 reads.
  const refresh = () => allFirmsInflight || (allFirmsInflight = (async () => {
    try {
    const rows = await readAllPublicFirms(ctx);
    if (rows.length) await cache.put(key, new Response(JSON.stringify({ at: Date.now(), rows }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=21600' } })).catch(() => {});
    return rows;
    } finally { allFirmsInflight = null; }
  })());
  if (hit) {
    const v = await hit.json().catch(() => null);
    if (v && Array.isArray(v.rows) && v.rows.length) {
      if (Date.now() - v.at > 3600e3) ctx.waitUntil(refresh().catch(() => {}));
      return v.rows;
    }
  }
  return refresh();
}
// The firms that get a public page, each once, with its slug (same rules as the sitemap).
function listedFirms(rows) {
  const out = [];
  const seen = new Set();
  for (const [f, s] of firmSlugs(rows || [])) {
    const checked = isHand(f) || f.source === RESEARCH;
    if (seen.has(s) || badName(f.firm_name) || (!checked && isNonFirm(f.firm_name))) continue;
    seen.add(s);
    out.push([f, s]);
  }
  return out;
}
// Mejora 144 (7-dic): title case that does not break on accented letters ("Curaçao" was shown as "CuraçAo").
const countryName = (n) => String(n || '').trim().toLowerCase().replace(/(^|[\s\-(])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(And|Of|The)\b/g, (x) => x.toLowerCase());
// Mejora 145 (7-dic): only real countries and territories get a directory page. The firm records also hold
// regions and scraps of text in the country field ("Global", "International", "and Internationally",
// "Usa吹"...), which made thin pages of their own. Names come from the ISO region list (Intl), plus the
// usual English variants found in the records. A firm keeps its page and stays listed under its real countries.
const COUNTRY_ALIASES = ['usa', 'us', 'u.s.', 'united states', 'united states of america', 'uk', 'united kingdom', 'great britain', 'england', 'scotland', 'wales', 'northern ireland', 'turkey', 'czech republic', 'ivory coast', 'dr congo', 'democratic republic of congo', 'democratic republic of the congo', 'congo-brazzaville', 'republic of the congo', 'cabo verde', 'cape verde', 'macau', 'macao', 'hong kong', 'burma', 'eswatini', 'swaziland', 'north macedonia', 'macedonia', 'palestine', 'kosovo', 'vatican', 'vatican city', 'east timor', 'timor-leste', 'sao tome and principe', 'são tomé and príncipe', 'saint kitts and nevis', 'st. kitts and nevis', 'saint vincent and the grenadines', 'st. vincent and the grenadines', 'saint lucia', 'st. lucia', 'curaçao', 'curacao', 'sint maarten', 'turks and caicos', 'turks and caicos islands', 'british virgin islands', 'us virgin islands', 'south korea', 'korea', 'north korea', 'russia', 'iran', 'syria', 'laos', 'vietnam', 'taiwan', 'bolivia', 'venezuela', 'tanzania', 'moldova', 'brunei', 'micronesia', 'netherlands antilles', 'channel islands', 'hawaii', 'puerto rico', 'the netherlands', 'holland', 'the bahamas', 'the gambia', 'uae', 'emirates'];
let VALID_COUNTRIES = null;
function isCountry(c) {
  if (!VALID_COUNTRIES) {
    VALID_COUNTRIES = new Set(COUNTRY_ALIASES);
    try {
      const dn = new Intl.DisplayNames(['en'], { type: 'region' });
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (const x of A) for (const y of A) {
        const code = x + y;
        let name = '';
        try { name = dn.of(code) || ''; } catch (e) { name = ''; }
        if (!name || name === code) continue;
        const low = name.toLowerCase().replace(/’/g, "'");
        VALID_COUNTRIES.add(low);
        VALID_COUNTRIES.add(low.replace(/\s*\(.*\)$/, '').replace(/\s+sar china$/, ''));
        VALID_COUNTRIES.add(low.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
        VALID_COUNTRIES.add(low.replace(/ & /g, ' and '));
        VALID_COUNTRIES.add(low.replace(/\s+-\s+.*$/, ''));
      }
    } catch (e) { VALID_COUNTRIES = null; return true; }
  }
  return VALID_COUNTRIES.has(String(c).trim().toLowerCase().replace(/’/g, "'"));
}
const DIR_PER = 200;
// Mejora 018 (7-dic): firms grouped by country, 200 per page, so every firm page is reachable from the site
// through ordinary links (until now only the sitemap pointed to the 18,000 indexed firms).
function countryGroups(listed) {
  const g = new Map();
  for (const [f, s] of listed) for (const c of new Set((f.countries_norm || []).map((x) => String(x).trim().toLowerCase()).filter(Boolean))) {
    const k = slugify(c);
    if (!k || !isCountry(c)) continue;
    if (!g.has(k)) g.set(k, { name: countryName(c), firms: [] });
    g.get(k).firms.push([f, s]);
  }
  for (const v of g.values()) v.firms.sort((a, b) => String(a[0].firm_name).localeCompare(String(b[0].firm_name)));
  return g;
}

// Mejora 045 (7-dic): slug -> firm from the cached list of all public firms (the same slugs as the sitemap),
// kept in the isolate for 10 minutes. A profile then needs one database read by id instead of the name search
// (up to ten reads; 2-3 s when nothing was cached). The name search stays as the fallback.
let firmIx = null;
let firmIxAt = 0;
// Mejora 098: one build of the index at a time per isolate (concurrent cold requests share it).
let firmIxInflight = null;
function firmIndex(ctx) {
  if (firmIx && Date.now() - firmIxAt < 3600e3) return Promise.resolve(firmIx);
  return firmIxInflight || (firmIxInflight = buildFirmIndex(ctx).finally(() => { firmIxInflight = null; }));
}
async function buildFirmIndex(ctx) {
  const rows = await allPublicFirms(ctx);
  if (!rows.length) return firmIx;
  const bySlug = new Map();
  const byBase = new Map();
  for (const [f, s] of firmSlugs(rows)) {
    if (!bySlug.has(s)) bySlug.set(s, f);
    const b = slugify(f.firm_name);
    if (!byBase.has(b)) byBase.set(b, []);
    byBase.get(b).push([f, s]);
  }
  const byId = new Map();
  for (const [sl, f] of bySlug) if (!byId.has(f.id)) byId.set(f.id, sl);
  // Mejora 084: firms with a public page per country, in name order (the same lists as the directory).
  const byCountry = countryGroups(listedFirms(rows));
  firmIx = { bySlug, byBase, byId, byCountry };
  firmIxAt = Date.now();
  return firmIx;
}

// Mejora 001 (7-dic): the finished firm or blog page is kept at the edge for an hour, so a crawler or a
// visitor does not wait for the name lookup again (it read up to ten database pages; 2.3 s on 6-dic).
// "Database unreachable" (null) is never kept.
const PAGE_V = 'w3';
export async function cachedDynamicPage(path, m, ctx, env) {
  // Mejora 072: the key carries the build date and a version of this code, so a publish that changes the pages
  // is not hidden behind an hour of old copies.
  const key = new Request('https://jurimatch-edge-cache.internal/page/' + PAGE_V + '/' + String((m && m.generatedAt) || '').slice(0, 19) + path);
  const cache = caches.default;
  const hit = await cache.match(key).catch(() => null);
  if (hit) { note(ctx, 'page', 'hit'); return hit.json(); }
  note(ctx, 'page', 'miss');
  const page = await dynamicPage(path, m, ctx, env);
  // Mejora 301: a page built from an older copy of the data (database not answering) is served but not kept,
  // so the page is rebuilt from the database as soon as it answers again.
  if (page && !notes(ctx).stale) ctx.waitUntil(cache.put(key, new Response(JSON.stringify(page), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' } })).catch(() => {}));
  return page;
}

async function dynamicPage(path, m, ctx, env) {
  let mm;
  // Mejora 047 (7-dic): the country directory in Spanish (/es/despachos-por-pais[/<país>[/<página>]]), country
  // slugs in Spanish where we have the Spanish name, linked to the Spanish profiles; paired with /firms/in.
  if ((mm = path.match(/^\/es\/despachos-por-pais(?:\/([a-z0-9-]+)(?:\/(\d+))?)?$/))) {
    const rows = await allPublicFirms(ctx);
    if (!rows.length) return null;
    const groups = countryGroups(listedFirms(rows));
    const es = new Map();
    for (const [k, v] of groups) { const n = esCountry(v.name) || v.name; es.set(slugify(n), { k, n, firms: v.firms }); }
    const crumbs = [['Inicio', '/es'], ['Abogados a éxito', '/es/abogados-a-exito'], ['Despachos por país', '/es/despachos-por-pais']];
    if (!mm[1]) {
      const list = [...es.entries()].sort((a, b) => b[1].firms.length - a[1].firms.length || a[1].n.localeCompare(b[1].n, 'es'));
      const links = list.map(([sl, v]) => ({ href: '/es/despachos-por-pais/' + sl, text: v.n + ' (' + v.firms.length + ')' }));
      return {
        lang: 'es',
        alt: [{ hreflang: 'en', href: ORIGIN + '/firms/in' }, { hreflang: 'es', href: ORIGIN + path }, { hreflang: 'x-default', href: ORIGIN + '/firms/in' }],
        t: 'Despachos de abogados por país: ' + list.length + ' países | JuriMatch',
        d: 'Despachos de abogados, financiadoras de litigios y empresas de localización de bienes en JuriMatch, por país: ' + list.slice(0, 6).map(([, v]) => v.n).join(', ') + ' y más. Cada despacho tiene su ficha con opiniones de clientes.',
        h1: 'Despachos de abogados por país',
        lead: 'Todos los despachos con ficha en JuriMatch, agrupados por los países en los que trabajan (' + list.length + ' países). Un despacho que trabaja en varios países aparece en cada uno.',
        links, crumbs,
        dir: { path, h1: 'Despachos de abogados por país', links },
      };
    }
    let grp = es.get(mm[1]);
    if (!grp) {
      const old = [...es.entries()].find(([, v]) => v.k === mm[1]);
      if (old) return { redirect: '/es/despachos-por-pais/' + old[0] + (mm[2] ? '/' + mm[2] : '') };
    }
    const pages = grp ? Math.ceil(grp.firms.length / DIR_PER) : 0;
    const pg = mm[2] ? Number(mm[2]) : 1;
    if (!grp || pg < 1 || pg > pages || mm[2] === '1') return { t: 'Página no encontrada | JuriMatch', d: 'Esta página no está disponible.', noindex: true, status: 404, lang: 'es' };
    const slice = grp.firms.slice((pg - 1) * DIR_PER, pg * DIR_PER);
    const art = { 'Reino Unido': 'el Reino Unido', 'Países Bajos': 'los Países Bajos', 'Emiratos Árabes Unidos': 'los Emiratos Árabes Unidos' }[grp.n] || grp.n;
    const base = '/es/despachos-por-pais/' + mm[1];
    const pager = [];
    if (pg > 1) pager.push({ href: base + (pg === 2 ? '' : '/' + (pg - 1)), text: 'Página anterior' });
    if (pg < pages) pager.push({ href: base + '/' + (pg + 1), text: 'Página siguiente' });
    const here = slice.map(([f, sl]) => ({ href: '/es/despachos/' + sl, text: String(f.firm_name).trim() }));
    const h1 = 'Despachos de abogados en ' + art + (pages > 1 ? ' (página ' + pg + ' de ' + pages + ')' : '');
    const enP = '/firms/in/' + grp.k + (pg > 1 ? '/' + pg : '');
    return {
      lang: 'es',
      alt: [{ hreflang: 'en', href: ORIGIN + enP }, { hreflang: 'es', href: ORIGIN + path }, { hreflang: 'x-default', href: ORIGIN + enP }],
      t: (() => { const b = 'Despachos de abogados en ' + grp.n + (pg > 1 ? ', página ' + pg : ''); for (const t of [b + ': opiniones y fichas | JuriMatch', b + ' | JuriMatch']) if (t.length <= 62) return t; return b; })(),
      d: grp.firms.length + ' despachos y profesionales en ' + art + ' con ficha en JuriMatch: opiniones de clientes, tipos de caso y webs. ' + slice.slice(0, 3).map(([f]) => String(f.firm_name).trim()).join(', ') + ' y más.',
      h1,
      lead: grp.firms.length + ' despachos de ' + art + ' tienen ficha en JuriMatch, por orden alfabético' + (pages > 1 ? ' (' + DIR_PER + ' por página)' : '') + '. Cada ficha muestra lo que dice su registro y las opiniones de clientes que le enviaron un caso a través de JuriMatch.',
      links: [...here, ...pager, { href: '/es/despachos-por-pais', text: 'Todos los países' }],
      crumbs: [...crumbs, [grp.n + (pg > 1 ? ' (página ' + pg + ')' : ''), path]],
      dir: { path, h1, links: here, pager, back: { href: '/es/despachos-por-pais', text: 'Todos los países' } },
      extraLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: ORIGIN + path, inLanguage: 'es', mainEntity: { '@type': 'ItemList', numberOfItems: grp.firms.length, itemListElement: slice.map(([f, sl], i) => ({ '@type': 'ListItem', position: (pg - 1) * DIR_PER + i + 1, name: String(f.firm_name).trim(), url: ORIGIN + '/es/despachos/' + sl })) } }],
    };
  }
  if ((mm = path.match(/^\/firms\/in(?:\/([a-z0-9-]+)(?:\/(\d+))?)?$/))) {
    const rows = await allPublicFirms(ctx);
    if (!rows.length) return null; // database unreachable: serve the page unchanged
    const groups = countryGroups(listedFirms(rows));
    const crumbs = [['Home', '/'], ['Firms', '/firms'], ['Firms by country', '/firms/in']];
    if (!mm[1]) {
      const list = [...groups.entries()].sort((a, b) => b[1].firms.length - a[1].firms.length || a[1].name.localeCompare(b[1].name));
      const n = list.reduce((a, [, v]) => a + v.firms.length, 0);
      return {
        t: 'Law Firms by Country: ' + list.length + ' Countries | JuriMatch',
        d: 'Law firms, litigation funders and asset tracers listed on JuriMatch, by country: ' + list.slice(0, 6).map(([, v]) => v.name).join(', ') + ' and more. Each firm has its own page with client reviews.',
        h1: 'Law firms by country',
        lead: 'Every firm with a public page on JuriMatch, grouped by the countries it works in (' + list.length + ' countries). A firm that works in several countries is listed under each.',
        links: list.map(([k, v]) => ({ href: '/firms/in/' + k, text: v.name + ' (' + v.firms.length + ')' })),
        crumbs,
        dir: { path, h1: 'Law firms by country', links: list.map(([k, v]) => ({ href: '/firms/in/' + k, text: v.name + ' (' + v.firms.length + ')' })) },
        alt: [{ hreflang: 'en', href: ORIGIN + path }, { hreflang: 'es', href: ORIGIN + '/es/despachos-por-pais' }, { hreflang: 'x-default', href: ORIGIN + path }],
      };
    }
    const grp = groups.get(mm[1]);
    const pages = grp ? Math.ceil(grp.firms.length / DIR_PER) : 0;
    const pg = mm[2] ? Number(mm[2]) : 1;
    if (!grp || pg < 1 || pg > pages || mm[2] === '1') return { t: 'Page not found | JuriMatch', d: 'This page is not available.', noindex: true, status: 404 };
    const slice = grp.firms.slice((pg - 1) * DIR_PER, pg * DIR_PER);
    const where = bioCountry(grp.name);
    const pager = [];
    if (pg > 1) pager.push({ href: '/firms/in/' + mm[1] + (pg === 2 ? '' : '/' + (pg - 1)), text: 'Previous page' });
    if (pg < pages) pager.push({ href: '/firms/in/' + mm[1] + '/' + (pg + 1), text: 'Next page' });
    const firmLinksHere = slice.map(([f, s]) => ({ href: '/firms/' + s, text: String(f.firm_name).trim() }));
    const h1 = 'Law firms in ' + where + (pages > 1 ? ' (page ' + pg + ' of ' + pages + ')' : '');
    return {
      t: (() => { const b = 'Law Firms in ' + grp.name + (pg > 1 ? ', Page ' + pg : ''); for (const t of [b + ': Reviews and Profiles | JuriMatch', b + ': Reviews and Profiles', b + ' | JuriMatch']) if (t.length <= 62) return t; return b; })(),
      d: grp.firms.length + ' law firms and legal service providers in ' + where + ' with a page on JuriMatch: client reviews, case types and websites. ' + slice.slice(0, 3).map(([f]) => String(f.firm_name).trim()).join(', ') + ' and more.',
      h1,
      lead: grp.firms.length + ' firms in ' + where + ' have a page on JuriMatch, in alphabetical order' + (pages > 1 ? ' (' + DIR_PER + ' per page)' : '') + '. Each page shows what the firm\'s records say and reviews from clients who sent it a case through JuriMatch.',
      // Mejora 093: the country's hub page (case types, guides, hand-verified firms) when there is one.
      links: [...firmLinksHere, ...pager, ...(((m && m.pages) || {})['/countries/' + mm[1]] ? [{ href: '/countries/' + mm[1], text: m.pages['/countries/' + mm[1]].h1 || ('No-win-no-fee lawyers in ' + where) }] : []), { href: '/firms/in', text: 'All countries' }],
      crumbs: [...crumbs, [grp.name + (pg > 1 ? ' (page ' + pg + ')' : ''), path]],
      dir: { path, h1, links: firmLinksHere, pager, back: { href: '/firms/in', text: 'All countries' } },
      alt: (() => { const esP = '/es/despachos-por-pais/' + slugify(esCountry(grp.name) || grp.name) + (pg > 1 ? '/' + pg : ''); return [{ hreflang: 'en', href: ORIGIN + path }, { hreflang: 'es', href: ORIGIN + esP }, { hreflang: 'x-default', href: ORIGIN + path }]; })(),
      // Mejora 022: the page's list as schema.org ItemList (position, name, URL of each firm page).
      extraLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: ORIGIN + path, mainEntity: { '@type': 'ItemList', numberOfItems: grp.firms.length, itemListElement: slice.map(([f, sl], i) => ({ '@type': 'ListItem', position: (pg - 1) * DIR_PER + i + 1, name: String(f.firm_name).trim(), url: ORIGIN + '/firms/' + sl })) } }],
    };
  }
  if ((mm = path.match(/^\/(firms|es\/despachos)\/([a-z0-9-]+)$/))) {
    const slug = mm[2];
    const isEs = mm[1] !== 'firms';
    const enPath = '/firms/' + slug; const esPath = '/es/despachos/' + slug;
    // Mejora 037: the English and Spanish pages of a firm point to each other (hreflang).
    const alt = [{ hreflang: 'en', href: ORIGIN + enPath }, { hreflang: 'es', href: ORIGIN + esPath }, { hreflang: 'x-default', href: ORIGIN + enPath }];
    const all = slug.split('-').filter(Boolean);
    const findRows = async (words) => {
      // Up to 5,000 matches, read 1,000 at a time (a short name with the wide pattern can match thousands).
      const look = async (re) => {
        const q = 'lawyers?select=' + PROFILE_COLS + '&status=eq.active&domain_resolves=is.true&quarantine_reason=is.null&firm_name=ilike.' + encodeURIComponent('*' + words.map((w) => w.replace(re, '_')).join('*') + '*') + '&order=id&limit=1000';
        let out = [];
        for (let o = 0; o < 5000; o += 1000) { const page = await sb(q + '&offset=' + o, ctx); if (!page) return o ? out : null; out = out.concat(page); if (page.length < 1000) break; }
        return out;
      };
      const base = words.join('-');
      // Narrow pattern (only vowels may be accented) and wide one (Polish, Czech, Turkish... ś, ł, ř, č, ş):
      // both, so every firm of a same-name group is found (Gecic Law and Gečić Law).
      const [n1, n2] = await Promise.all([look(/[aeiou]/g), look(/[aeiouyncszlrtdgk]/g)]);
      let rows = n1 && n2 ? [...new Map([...n1, ...n2].map((r) => [r.id, r])).values()] : (n1 || n2);
      // The wide pattern can match more than 200 names: fall back to the hand-verified firms with the same initial.
      if (rows && !rows.some((r) => slugify(r.firm_name) === base)) rows = await sb('lawyers?select=' + PROFILE_COLS + '&status=eq.active&verified=is.true&source=eq.' + CURATED + '&firm_name=ilike.' + encodeURIComponent(words[0][0] + '*') + '&limit=1000', ctx);
      return rows;
    };
    const pick = (rows) => { if (!rows) return null; const map = firmSlugs(rows); for (const [r, s] of map) if (s === slug) return { f: r, map }; return null; };
    let hit = null;
    const shard = firmIx ? null : await firmPiece(slug, env, ctx);
    const piece = shard && Object.prototype.hasOwnProperty.call(shard.f, slug) ? shard.f[slug] : null;
    const ix = shard ? null : await firmIndex(ctx).catch(() => null);
    if (piece) {
      const one = await sb('lawyers?select=' + PROFILE_COLS + '&id=eq.' + encodeURIComponent(piece.i) + '&status=eq.active&limit=1', ctx);
      if (one && one[0]) hit = { f: one[0], map: new Map((piece.b || []).map(([sl, id, n, w]) => [{ id, firm_name: n, website: w }, sl])) };
    }
    const known = ix && ix.bySlug.get(slug);
    if (known) {
      const one = await sb('lawyers?select=' + PROFILE_COLS + '&id=eq.' + encodeURIComponent(known.id) + '&status=eq.active&limit=1', ctx);
      if (one && one[0]) hit = { f: one[0], map: new Map(ix.byBase.get(slugify(known.firm_name)) || []) };
    }
    if (!hit) {
      const rows = await findRows(all);
      if (!rows) return null; // database unreachable: serve the page unchanged
      hit = pick(rows);
      // A page of a firm that shares its name: the slug ends with its website (two to five words).
      for (let k = 2; !hit && k <= 5 && all.length - k >= 1; k++) hit = pick(await findRows(all.slice(0, all.length - k)));
    }
    if (!hit || badName(hit.f.firm_name)) return isEs ? { t: 'Despacho no encontrado | JuriMatch', d: 'Esta ficha de despacho no está disponible.', noindex: true, status: 404, lang: 'es' } : { t: 'Firm not found | JuriMatch', d: 'This firm profile is not available.', noindex: true, status: 404 };
    const f = hit.f;
    // Other firms with the same name, linked from each other's page.
    const twins = [...hit.map].filter(([r, s]) => r !== f && r.id !== f.id && slugify(r.firm_name) === slugify(f.firm_name)).map(([r, s]) => ({ href: (isEs ? '/es/despachos/' : '/firms/') + s, text: r.firm_name + ' (' + domSlug(r.website).replace(/-/g, '.') + ')' }));
    const hand = isHand(f);
    // Mejora 084 (7-dic): six other firms of the same country, the neighbours of this one in the directory's
    // name order, so each profile links to others (and is linked from them) beyond the sitemap.
    const siblings = piece ? { name: piece.g, list: piece.s.map(([n, sl]) => [{ firm_name: n }, sl]) } : (() => {
      const c = (f.countries_norm || []).find((x) => x && isCountry(x));
      return neighbours(c && ix && ix.byCountry ? ix.byCountry.get(slugify(String(c).trim().toLowerCase())) : null, slug);
    })();
    const sibLinks = (es) => siblings.list.filter(([r]) => slugify(r.firm_name) !== slugify(f.firm_name)).map(([r, sl]) => ({ href: (es ? '/es/despachos/' : '/firms/') + sl, text: String(r.firm_name).trim() }));
    // Firms researched in Nov 2026: their own site says they charge only on a win (quote and page kept).
    const researched = !hand && f.source === RESEARCH;
    const wiki = !hand && f.source === WIKIDATA;
    const osm = !hand && f.source === OSM;
    // F2 (2-dic): reviews from verified clients only (the firm_rating_summary RPC); never written or copied by us.
    const rating = f.id ? await sb('rpc/firm_rating_summary?p_lawyer_id=' + encodeURIComponent(f.id), ctx) : null;
    const nRev = rating && Number(rating.count) > 0 ? Number(rating.count) : 0;
    const avg = nRev && rating.average != null ? Math.round(Number(rating.average) * 10) / 10 : null;
    const quote = researched ? clean(f.typical_model) : '';
    // Mejora 240 (14-dic): "no win, no fee" in a title only where success terms are on file: a success-based model
    // among the listed ones, or the sentence read on the firm's own site (hand-verified and researched firms). Most
    // hand-verified firms have their details checked but no fee terms on file; their title said "No-Win-No-Fee".
    const feeOn = f.is_winwin === true || /(no.?win|contingen|conditional|\bcfa\b|success|damages.based|\bdba\b|litigation.fund|third.party|funded|no.?cure)/i.test([...(f.fee_models || []), f.typical_model || ''].join(' ')) || ((hand || researched) && !!clean(f.typical_model));
    // Item 056: per-firm link preview image, only where the build made one.
    const ogImg = hand && Array.isArray(m && m.ogFirms) && m.ogFirms.includes(slug) ? ORIGIN + '/og/firms/' + slug + '.png' : null;
    const where = (f.countries_served || []).slice(0, 3).map((c) => String(c).replace(/\b[a-z]/g, (x) => x.toUpperCase())).join(', ');
    // Only descriptions our team checked are shown; indexed firms get a factual note.
    const d = hand ? (clean(f.description) || (f.firm_name + (where ? ', ' + where : '') + '.'))
      : researched && clean(f.description) ? clean(f.description).replace(/^Based in [^.]+\.\s*/, '') + (quote ? ' Its website says: "' + quote + '"' : '')
      // Mejora 043 (7-dic): indexed firms get a description from their own record (what it is, where, which
      // cases) instead of the same note on 18,000 pages; the note on unconfirmed fees stays, shorter.
      : (() => { const b = firmBio(f, false, false); return b[0] + (b[1] && /^The cases/.test(b[1]) ? ' ' + b[1] : '') + ' ' + INDEXED_SHORT; })();
    // F2: "No-Win-No-Fee" only where the fee terms were checked; "Reviews" only where there are reviews.
    const kind = f.category === 'funder' ? 'Litigation Funder Profile' : f.category === 'asset_tracer' ? 'Asset Tracing Firm Profile' : 'Law Firm Profile';
    const nonFirm = !hand && !researched && isNonFirm(f.firm_name);
    const label = nRev ? 'Client Reviews and Profile' : ((hand && feeOn) || (researched && quote)) ? 'No-Win-No-Fee Firm Profile' : nonFirm ? 'Profile' : kind;
    if (isEs) {
      const name = String(f.firm_name).trim();
      const whereEs = [...new Set((f.countries_served || []).map(esCountry).filter(Boolean))].slice(0, 3).join(', ');
      const statusEs = hand ? 'Verificado a mano por JuriMatch' + (f.last_verified_at ? ' el ' + String(f.last_verified_at).slice(0, 10) : '') + (feeOn ? '' : ': datos leídos en su propia web; honorarios sin confirmar')
        : researched ? 'Condiciones de honorarios leídas en su propia web en noviembre de 2026, sin confirmar con el despacho'
        : wiki ? 'Incluido a partir de Wikidata (datos abiertos); web comprobada por JuriMatch en diciembre de 2026; honorarios sin confirmar'
        : osm ? 'Incluido a partir de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL: openstreetmap.org/copyright); web comprobada por JuriMatch en diciembre de 2026; honorarios sin confirmar'
        : 'Indexado a partir de investigación pública, sin verificar por nuestro equipo';
      const revEs = nRev ? (avg != null ? avg + ' sobre 5 de ' : '') + nRev + ' cliente' + (nRev === 1 ? ' verificado' : 's verificados') : 'Todavía no hay opiniones de clientes verificados';
      const bEs = firmBioEs(f, false, false);
      // Mejora 043: the Spanish summary from the record too (what it is, where, which cases), then its status.
      const dEs = bEs[0] + (bEs[1] && /^Entre/.test(bEs[1]) ? ' ' + bEs[1] : '') + (hand ? ' Verificado a mano por JuriMatch.' : researched ? ' Condiciones de honorarios leídas en su propia web, sin confirmar con el despacho.' : ' Honorarios sin confirmar por JuriMatch.') + (nRev ? ' Opiniones de ' + nRev + ' cliente' + (nRev === 1 ? ' verificado.' : 's verificados.') : ' Las opiniones solo vienen de clientes verificados.');
      const labelEs = nRev ? 'opiniones y ficha' : ((hand && feeOn) || (researched && quote)) ? 'ficha del despacho a éxito' : 'ficha del despacho';
      const typesEs = [...new Set((f.case_types || []).map(esType).filter(Boolean))].slice(0, 6).join(', ');
      const firstCountry = (f.countries_norm || []).find((c) => c && isCountry(c));
      return {
        lang: 'es',
        alt,
        t: (() => { const t = name + ': ' + labelEs; return (t + ' | JuriMatch').length <= 62 ? t + ' | JuriMatch' : t.length <= 62 ? t : name + ' | JuriMatch'; })(),
        d: dEs.length > 300 ? dEs.slice(0, 297) + '...' : dEs,
        ...(nonFirm ? { noindex: true } : {}),
        h1: name,
        lead: dEs,
        ...(ogImg ? { image: ogImg } : {}),
        facts: [
          ['Estado', statusEs],
          ['Opiniones de clientes', revEs],
          ['Lo que dice su web sobre honorarios', quote ? '«' + quote + '»' : ''],
          [feeOn ? 'Condiciones leídas en' : 'Datos leídos en', (hand || researched) && f.verification_source_url ? f.verification_source_url : ''],
          ['Países', whereEs],
          ['Tipos de caso', typesEs ? typesEs.charAt(0).toUpperCase() + typesEs.slice(1) : ''],
        ].filter((x) => x[1]),
        text: '## Sobre ' + name + '\n' + firmBioEs(f, researched, hand && f.fee_model_verified).join('\n') + '\n## Opiniones de clientes sobre ' + name + '\n' + (nRev ? 'Los clientes que enviaron un caso a ' + name + ' a través de JuriMatch le dan ' + (avg != null ? avg + ' sobre 5' : '') + ' (' + nRev + ' opinión' + (nRev === 1 ? '' : 'es') + ').' : 'Ningún cliente ha valorado todavía a ' + name + ' en JuriMatch.') + '\nLas opiniones solo vienen de personas que enviaron un caso al despacho a través de JuriMatch. No escribimos, compramos ni copiamos opiniones.',
        faq: nonFirm ? [] : [
          { q: '¿Qué opinan los clientes de ' + name + '?', a: nRev ? 'Los clientes que enviaron un caso a ' + name + ' a través de JuriMatch le dan ' + (avg != null ? avg + ' sobre 5' : '') + ' en ' + nRev + ' opinión' + (nRev === 1 ? '' : 'es') + '. Las opiniones solo vienen de clientes verificados; no las escribimos, compramos ni copiamos.' : 'Todavía no hay opiniones de ' + name + ' de clientes verificados de JuriMatch. Las opiniones solo vienen de personas que enviaron un caso al despacho a través de JuriMatch; no las escribimos, compramos ni copiamos.' },
          { q: '¿' + name + ' trabaja a éxito (sin cobrar si no gana)?', a: quote ? 'En su propia web ' + name + ' dice: «' + quote + '» Pida las condiciones por escrito antes de firmar.' : 'JuriMatch no ha confirmado las condiciones de honorarios de ' + name + '. Pregunte al despacho por escrito si acepta su caso a éxito.' },
          ...(hostOf(f.website) ? [{ q: '¿Cómo contacto con ' + name + '?', a: 'A través de su web, ' + hostOf(f.website) + ', o describa su caso en JuriMatch y lo enviamos a despachos que llevan ese tipo de caso.' }] : []),
        ],
        // Mejora 090: the Spanish listing pages for the firm's case types and countries (the Spanish pair of each
        // English listing the English profile links to, when it exists).
        links: [{ href: '/es/despachos/' + slug + '#write-review', text: 'Escribir una opinión sobre ' + name }, { href: '/es/abogados-a-exito', text: 'Abogados a éxito por tipo de caso y país' }, ...firmLinks(f, m).map((l) => { const pg = ((m && m.pages) || {})[l.href]; const es = pg && (pg.alt || []).find((a) => a.hreflang === 'es'); const ep = es && es.href.replace(ORIGIN, ''); const ePg = ep && m.pages[ep]; return ePg && ePg.h1 ? { href: ep, text: ePg.h1 } : null; }).filter(Boolean), ...twins, ...sibLinks(true), ...(firstCountry ? [{ href: '/es/despachos-por-pais/' + slugify(esCountry(firstCountry) || countryName(firstCountry)), text: 'Todos los despachos en ' + (esCountry(firstCountry) || countryName(firstCountry)) }] : [])],
        crumbs: [['Inicio', '/es'], ['Abogados a éxito', '/es/abogados-a-exito'], [name, path]],
        boot: { slug, firm: f },
        hero: firmHero(f, true, hand, researched, feeOn),
        extraLd: [{ '@context': 'https://schema.org', '@type': 'LegalService', '@id': ORIGIN + enPath + '#firm', mainEntityOfPage: ORIGIN + path, ...(f.logo_url ? { logo: f.logo_url, image: f.logo_url } : {}), ...(hand && f.fee_model_verified ? { priceRange: 'Sin éxito no se cobra' } : {}), name, url: ORIGIN + path, inLanguage: 'es', ...(f.website ? { sameAs: [f.website] } : {}), ...(where ? { areaServed: (f.countries_served || []).slice(0, 5) } : {}), description: dEs.slice(0, 300), ...(nRev && avg != null ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: nRev, bestRating: 5, worstRating: 1 } } : {}) }],
      };
    }
    return {
      alt,
      t: (() => { const t = f.firm_name + ': ' + label; return (t + ' | JuriMatch').length <= 62 ? t + ' | JuriMatch' : t.length <= 62 ? t : f.firm_name + ' | JuriMatch'; })(),
      d: d.length > 300 ? d.slice(0, 297) + '...' : d,
      ...(nonFirm ? { noindex: true } : {}),
      h1: f.firm_name,
      lead: d,
      ...(ogImg ? { image: ogImg } : {}),
      facts: [
        ['Status', hand ? 'Hand-verified by JuriMatch' + (f.last_verified_at ? ' on ' + String(f.last_verified_at).slice(0, 10) : '') + (feeOn ? '' : ': details read on its own website; fee terms not confirmed') : researched ? 'Fee terms read on its own website in November 2026, not yet confirmed with the firm' : wiki ? 'Listed from Wikidata (open data); website checked by JuriMatch in December 2026; fee terms not confirmed'
          : osm ? 'Listed from OpenStreetMap (© OpenStreetMap contributors, ODbL: openstreetmap.org/copyright); website checked by JuriMatch in December 2026; fee terms not confirmed' : 'Indexed from public research, not verified by our team'],
        ['Client reviews', nRev ? (avg != null ? avg + ' out of 5 from ' : '') + nRev + ' verified client' + (nRev === 1 ? '' : 's') : 'No reviews from verified clients yet'],
        ['What its website says about fees', quote ? '"' + quote + '"' : ''],
        [feeOn ? 'Fee terms read on' : 'Details read on', (hand || researched) && f.verification_source_url ? f.verification_source_url : ''],
        ['Countries', where],
        ['Fee model', hand && f.typical_model ? feeLabel(f.typical_model) : ''],
        ['Case types', (f.case_types || []).slice(0, 6).map((x) => { const t = titleCaseLabel(x).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); }).join(', ').replace(/\bchf\b/gi, 'CHF')],
      ].filter((x) => x[1]),
      // F19: About text and the questions people search for ("X reviews", "X opiniones"), answered from the record.
      text: '## About ' + f.firm_name + '\n' + firmBio(f, researched, hand && f.fee_model_verified).join('\n') + '\n## Client reviews of ' + f.firm_name + '\n' + (nRev ? 'Clients who sent a case to ' + f.firm_name + ' through JuriMatch rate it ' + (avg != null ? avg + ' out of 5' : '') + ' (' + nRev + ' review' + (nRev === 1 ? '' : 's') + ').' : 'No client has reviewed ' + f.firm_name + ' on JuriMatch yet.') + '\nReviews come only from people who sent a case to the firm through JuriMatch. We do not write, buy or copy reviews.',
      faq: nonFirm ? [] : [
        { q: 'What do clients say about ' + f.firm_name + '?', a: nRev ? 'Clients who sent a case to ' + f.firm_name + ' through JuriMatch rate it ' + (avg != null ? avg + ' out of 5' : '') + ' from ' + nRev + ' review' + (nRev === 1 ? '' : 's') + '. Reviews come only from verified clients; we do not write, buy or copy them.' : 'There are no reviews of ' + f.firm_name + ' from verified JuriMatch clients yet. Reviews come only from people who sent a case to the firm through JuriMatch; we do not write, buy or copy them.' },
        { q: 'Does ' + f.firm_name + ' work on a no win, no fee basis?', a: quote ? 'On its own website ' + f.firm_name + ' says: "' + quote + '" Get the terms in writing before you sign.' : 'JuriMatch has not confirmed the fee terms of ' + f.firm_name + '. Ask the firm in writing whether it offers no win, no fee terms for your case.' },
        ...(hostOf(f.website) ? [{ q: 'How do I contact ' + f.firm_name + '?', a: 'Through its website, ' + hostOf(f.website) + ', or describe your case on JuriMatch and we send it to firms that take that kind of case.' }] : []),
      ],
      // Mejora 018: up to two links to the country directory, where this firm is listed.
      // Mejora 146 (7-dic): the review form, as the first link of the profile (opens it straight away).
      links: [{ href: '/firms/' + slug + '#write-review', text: 'Write a review of ' + f.firm_name }, ...firmLinks(f, m), ...twins, ...sibLinks(false), ...[...new Set((f.countries_norm || []).map((c) => String(c).trim().toLowerCase()).filter((c) => c && isCountry(c)))].slice(0, 2).map((c) => ({ href: '/firms/in/' + slugify(c), text: 'Law firms in ' + bioCountry(countryName(c)) }))],
      crumbs: (() => { const c = (f.countries_norm || []).map((x) => String(x).trim()).find((x) => x && isCountry(x)); return c ? [['Home', '/'], ['Firms', '/firms'], ['Law firms in ' + bioCountry(countryName(c)), '/firms/in/' + slugify(c.toLowerCase())], [f.firm_name, path]] : [['Home', '/'], ['Firms', '/firms'], [f.firm_name, path]]; })(),
      boot: { slug, firm: f },
      hero: firmHero(f, false, hand, researched, feeOn),
      // Mejoras 064-066: same @id and page link as the app, the logo when there is one, and "No win, no fee" only
      // where our team checked the fee terms.
      extraLd: [{ '@context': 'https://schema.org', '@type': 'LegalService', '@id': ORIGIN + enPath + '#firm', mainEntityOfPage: ORIGIN + path, ...(f.logo_url ? { logo: f.logo_url, image: f.logo_url } : {}), ...(hand && f.fee_model_verified ? { priceRange: 'No win, no fee' } : {}), name: f.firm_name, url: ORIGIN + path, ...(f.website ? { sameAs: [f.website] } : {}), ...(where ? { areaServed: (f.countries_served || []).slice(0, 5) } : {}), ...((f.case_types || []).length ? { knowsAbout: (f.case_types || []).slice(0, 8).map((x) => titleCaseLabel(x).toLowerCase()) } : {}), description: d.slice(0, 300), ...(nRev && avg != null ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: nRev, bestRating: 5, worstRating: 1 } } : {}) }],
    };
  }
  if ((mm = path.match(/^\/blog\/([a-z0-9-]+)$/))) {
    const rows = await sb('blog_posts?select=slug,title,excerpt,content,published_at,created_at,image_url,status&slug=eq.' + encodeURIComponent(mm[1]) + '&limit=1', ctx);
    if (!rows) return null; // database unreachable: serve the page unchanged
    const p = rows[0];
    if (!p) return { t: 'Article not found | JuriMatch', d: 'This article is not available.', noindex: true, status: 404 };
    return {
      noindex: (m.blogNoindex || []).includes(p.slug),
      t: clean(p.title) + ' | JuriMatch', d: clean(p.excerpt || p.title), h1: clean(p.title), lead: clean(p.excerpt), article: true,
      image: p.image_url || null, published: p.published_at || p.created_at, text: p.content || '',
      crumbs: [['Home', '/'], ['Blog', '/blog'], [clean(p.title), path]],
    };
  }
  return null;
}

// /sitemap.xml built from the manifest (indexable pages only) plus hand-verified firm profiles
// and blog posts from the database. Cached 1 h at the edge.
// One URL per screen: old or duplicate paths answer with a permanent redirect.
const REDIRECTS = { '/login': '/auth', '/signin': '/auth', '/sign-in': '/auth', '/firm-listing': '/for-lawyers', '/fees': '/how-it-works', '/for-lawyers/founding': '/founding-firms', '/founding': '/founding-firms' };

export async function route(req, u, env, ctx) {
  const to = REDIRECTS[normPath(u.pathname)];
  if (to) return Response.redirect(ORIGIN + to + u.search, 301);
  // Mejora 003 (7-dic): /sitemap.xml is an index of smaller files (pages, blog, firms in files of 10,000),
  // so Search Console reports each part on its own and the firm list can keep growing past 50,000.
  // 'firm-list-N': the first name (firms-N) got a 404 cached at the edge before the router knew it.
  const sm = u.pathname.match(/^\/sitemap(?:-(pages|blog|firm-list-(\d+)|firm-list-es-(\d+)))?\.xml$/);
  if (!sm) return null;
  const m = await loadManifest(env, u);
  if (!m) return null;
  const day = (m.generatedAt || new Date().toISOString()).slice(0, 10);
  const pages = Object.entries(m.pages).filter(([, p]) => !p.noindex).map(([path, p]) => [ORIGIN + path, String(p.modified || day).slice(0, 10)]);
  const [firms, posts] = await Promise.all([
    // F3 (2-dic): every public firm with a working website, each under its own slug (see firmSlugs).
    // Up to 45,000 firms; was capped at 12,000 until 3-dic.
    allPublicFirms(ctx),
    sb('blog_posts?select=slug,published_at,created_at&order=published_at.desc&limit=2000', ctx),
  ]);
  const listed = listedFirms(firms);
  const firmUrls = listed.map(([f, s]) => [ORIGIN + '/firms/' + s, String(f.last_verified_at || f.domain_checked_at || day).slice(0, 10)]);
  // Mejora 018: the country directory (/firms/in and its pages) goes with the other pages.
  const dirPairs = new Map();
  if (listed.length) {
    pages.push([ORIGIN + '/firms/in', day]);
    dirPairs.set(ORIGIN + '/firms/in', [ORIGIN + '/firms/in', ORIGIN + '/es/despachos-por-pais']);
    dirPairs.set(ORIGIN + '/es/despachos-por-pais', [ORIGIN + '/firms/in', ORIGIN + '/es/despachos-por-pais']);
    for (const [k, v] of countryGroups(listed)) { const ek = slugify(esCountry(v.name) || v.name); for (let p = 1; p <= Math.ceil(v.firms.length / DIR_PER); p++) { const sfx = p > 1 ? '/' + p : ''; const pair = [ORIGIN + '/firms/in/' + k + sfx, ORIGIN + '/es/despachos-por-pais/' + ek + sfx]; dirPairs.set(pair[0], pair); dirPairs.set(pair[1], pair); } }
    for (const [k, v] of countryGroups(listed)) for (let p = 1; p <= Math.ceil(v.firms.length / DIR_PER); p++) pages.push([ORIGIN + '/firms/in/' + k + (p > 1 ? '/' + p : ''), day]);
    // Mejora 047: and its Spanish version.
    pages.push([ORIGIN + '/es/despachos-por-pais', day]);
    for (const [, v] of countryGroups(listed)) { const k = slugify(esCountry(v.name) || v.name); for (let p = 1; p <= Math.ceil(v.firms.length / DIR_PER); p++) pages.push([ORIGIN + '/es/despachos-por-pais/' + k + (p > 1 ? '/' + p : ''), day]); }
  }
  const blogUrls = [];
  const dupes = m.blogRedirects || {}; const offTopic = new Set(m.blogNoindex || []);
  for (const p of posts || []) if (p.slug && !dupes[p.slug] && !offTopic.has(p.slug)) blogUrls.push([ORIGIN + '/blog/' + p.slug, String(p.published_at || p.created_at || day).slice(0, 10)]);
  // Mejora 037: the Spanish profile of each firm (same list, same order).
  const esUrls = firmUrls.map(([loc, mod]) => [loc.replace(ORIGIN + '/firms/', ORIGIN + '/es/despachos/'), mod]);
  const PER = 10000;
  const nFirm = Math.max(1, Math.ceil(firmUrls.length / PER));
  const xmlHead = { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } };
  // Mejora 050 (7-dic): firm pages carry their English/Spanish pair in the sitemap too (xhtml:link hreflang),
  // so search engines pair the two versions even before they crawl both.
  const pairOf = (loc) => {
    // Mejora 077: directory pages too (/firms/in... <-> /es/despachos-por-pais...).
    const dir = dirPairs.get(loc);
    if (dir) return '<xhtml:link rel="alternate" hreflang="en" href="' + esc(dir[0]) + '"/><xhtml:link rel="alternate" hreflang="es" href="' + esc(dir[1]) + '"/><xhtml:link rel="alternate" hreflang="x-default" href="' + esc(dir[0]) + '"/>';
    const en = /^https:\/\/jurimatch\.com\/firms\/[a-z0-9-]+$/.test(loc) && loc !== ORIGIN + '/firms/in' ? loc : loc.startsWith(ORIGIN + '/es/despachos/') ? loc.replace(ORIGIN + '/es/despachos/', ORIGIN + '/firms/') : null;
    if (!en) return '';
    const es = en.replace(ORIGIN + '/firms/', ORIGIN + '/es/despachos/');
    return '<xhtml:link rel="alternate" hreflang="en" href="' + esc(en) + '"/><xhtml:link rel="alternate" hreflang="es" href="' + esc(es) + '"/><xhtml:link rel="alternate" hreflang="x-default" href="' + esc(en) + '"/>';
  };
  const urlset = (list) => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + list.map(([loc, mod]) => '  <url><loc>' + esc(loc) + '</loc><lastmod>' + mod + '</lastmod>' + pairOf(loc) + '</url>').join('\n') + '\n</urlset>\n';
  const newest = (list) => list.reduce((a, [, d]) => (d > a ? d : a), day);
  if (!sm[1]) {
    const parts = [['pages', pages], ['blog', blogUrls], ...Array.from({ length: nFirm }, (_, i) => ['firm-list-' + (i + 1), firmUrls.slice(i * PER, (i + 1) * PER)]), ...Array.from({ length: nFirm }, (_, i) => ['firm-list-es-' + (i + 1), esUrls.slice(i * PER, (i + 1) * PER)])];
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + parts.map(([name, list]) => '  <sitemap><loc>' + ORIGIN + '/sitemap-' + name + '.xml</loc><lastmod>' + newest(list) + '</lastmod></sitemap>').join('\n') + '\n</sitemapindex>\n';
    return new Response(xml, xmlHead);
  }
  if (sm[1] === 'pages') return new Response(urlset(pages), xmlHead);
  if (sm[1] === 'blog') return new Response(urlset(blogUrls), xmlHead);
  const i = Number(sm[2] || sm[3]);
  if (!(i >= 1 && i <= nFirm)) return new Response('Not found', { status: 404 });
  return new Response(urlset((sm[3] ? esUrls : firmUrls).slice((i - 1) * PER, i * PER)), xmlHead);
}

// /lawyers/<alias>[/<alias>] and /claims/<alias> -> canonical URL (same alias tables as the app).
function aliasTarget(path, m) {
  const A = m.aliases || {};
  const norm = (x) => String(x || '').trim().toLowerCase().replace(/_/g, '-');
  let mm;
  if ((mm = path.match(/^\/lawyers\/([^/]+)(?:\/([^/]+))?$/i))) {
    const t0 = norm(mm[1]); const c0 = mm[2] ? norm(mm[2]) : null;
    const t = m.pages['/lawyers/' + t0] ? t0 : (A.type || {})[t0];
    const c = c0 === null ? null : (m.pages['/lawyers/' + (t || t0) + '/' + c0] ? c0 : (A.country || {})[c0]);
    if (!t || (c0 !== null && !c)) return null;
    const to = '/lawyers/' + t + (c ? '/' + c : '');
    return to !== path && m.pages[to] ? to : null;
  }
  if ((mm = path.match(/^\/claims\/([^/]+)$/i))) {
    const g0 = norm(mm[1]); const g = m.pages['/claims/' + g0] ? g0 : (A.claim || {})[g0];
    const to = g ? '/claims/' + g : null;
    return to && to !== path && m.pages[to] ? to : null;
  }
  if ((mm = path.match(/^\/guides\/([^/]+)$/i))) {
    const c0 = norm(mm[1]); const c = m.pages['/guides/' + c0] ? c0 : (A.country || {})[c0];
    const to = c ? '/guides/' + c : null;
    return to && to !== path && m.pages[to] ? to : null;
  }
  return null;
}

// Chrome of the crawlable summary and the Open Graph locale, per page language (manifest "lang").
const OG_LOCALE = { en: 'en_US', es: 'es_ES', de: 'de_DE', 'pt-BR': 'pt_BR', fr: 'fr_FR', it: 'it_IT', pl: 'pl_PL' };
const CHROME = {
  en: { faq: 'Frequently asked questions', lawyers: 'Lawyers', pricing: 'Pricing', about: 'About', cta: 'Check my case', home: 'JuriMatch home' },
  es: { faq: 'Preguntas frecuentes', lawyers: 'Abogados', pricing: 'Precios', about: 'Quiénes somos', cta: 'Valorar mi caso', home: 'Inicio de JuriMatch' },
  de: { faq: 'Häufige Fragen', lawyers: 'Anwälte', pricing: 'Preise', about: 'Über uns', cta: 'Fall prüfen', home: 'JuriMatch Startseite' },
  'pt-BR': { faq: 'Perguntas frequentes', lawyers: 'Advogados', pricing: 'Preços', about: 'Quem somos', cta: 'Avaliar meu caso', home: 'Página inicial do JuriMatch' },
};

// Mejoras 117-130 (7-dic): the page the edge builds is what visitors see until the app starts (first
// interaction or 6 s on profiles and directories), so it gets the site's look: a top bar like the app's
// (logo and the main action, same height, so nothing jumps when the app takes over), the brand type and
// colours from the app's own CSS variables (dark mode included), facts as a two-column table, link lists in
// columns, breadcrumbs with separators. Pure CSS scoped to #seo-summary; no script, nothing fetched.
const SUMMARY_CSS = '<style id="jm-summary-css">'
  + '.jm-bar{position:fixed;inset:0 0 auto 0;height:64px;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 max(20px,calc((100vw - 1280px)/2));background:hsl(var(--background,0 0% 100%)/.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid hsl(var(--border,216 23% 89%));font-family:"Public Sans Variable","Public Sans",system-ui,sans-serif}'
  + '.jm-logo{display:inline-flex;align-items:center;gap:8px;font:700 20px/1 "Bricolage Grotesque Variable","Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.02em;color:hsl(var(--foreground,215 50% 12%));text-decoration:none}'
  + '.jm-logo b{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:hsl(var(--primary,229 74% 47%));color:#fff;font-size:17px}'
  + '.jm-cta{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:8px;background:hsl(var(--primary,229 74% 47%));color:#fff!important;font-weight:600;font-size:15px;text-decoration:none;white-space:nowrap}'
  + '.dark .jm-cta,.dark .jm-logo b{color:hsl(var(--background))!important}'
  + '#seo-summary{color:hsl(var(--foreground,215 50% 12%));font-family:"Public Sans Variable","Public Sans",system-ui,sans-serif!important;font-size:16px;line-height:1.65}'
  + '#seo-summary a{color:hsl(var(--primary,229 74% 47%));text-underline-offset:3px}'
  + '#seo-summary nav ol{color:hsl(var(--muted-foreground,218 17% 35%));margin:0 0 20px!important}'
  + '#seo-summary nav li+li:before{content:"/";margin-right:8px;opacity:.6}'
  + '#seo-summary nav a{color:inherit;text-decoration:none}'
  + '#seo-summary nav li{border:0;padding:0}'
  + '#seo-summary h1{font:600 clamp(30px,5.2vw,46px)/1.08 "Bricolage Grotesque Variable","Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.025em;margin:0 0 14px;text-wrap:balance}'
  + '#seo-summary h1+p{font-size:clamp(17px,2.2vw,19px);color:hsl(var(--muted-foreground,218 17% 35%));max-width:68ch}'
  + '#seo-summary h2{font:600 22px/1.25 "Bricolage Grotesque Variable","Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.01em;margin:40px 0 10px;padding-top:24px;border-top:1px solid hsl(var(--border,216 23% 89%))}'
  + '#seo-summary h3{font-size:16px;font-weight:600;margin:20px 0 4px}'
  + '#seo-summary p{margin:0 0 12px;max-width:72ch}'
  + '#seo-summary article p{color:hsl(var(--muted-foreground,218 17% 35%))}'
  + '#seo-summary dl{display:grid;grid-template-columns:minmax(110px,32%) 1fr;margin:28px 0;border:1px solid hsl(var(--border,216 23% 89%));border-radius:14px;overflow:hidden;background:hsl(var(--card,0 0% 100%))}'
  + '#seo-summary dt,#seo-summary dd{margin:0;padding:12px 16px;border-top:1px solid hsl(var(--border,216 23% 89%))}'
  + '#seo-summary dt{font-size:13px;font-weight:600;color:hsl(var(--muted-foreground,218 17% 35%));background:hsl(var(--muted,216 33% 97%)/.6)}'
  + '#seo-summary dt:first-of-type,#seo-summary dt:first-of-type+dd{border-top:0}'
  + '#seo-summary ul{list-style:none;padding:0;margin:12px 0 24px;columns:2 260px;column-gap:28px}'
  + '#seo-summary li{break-inside:avoid;padding:5px 0;border-bottom:1px dashed hsl(var(--border,216 23% 89%))}'
  + '#seo-summary>p:last-child{margin-top:48px;padding-top:20px;border-top:1px solid hsl(var(--border,216 23% 89%));font-size:14px;color:hsl(var(--muted-foreground,218 17% 35%))}'
  + '.jm-hero{position:relative;overflow:hidden;margin:0 0 28px;border:1px solid hsl(var(--border,216 23% 89%));border-radius:24px;background:hsl(var(--card,0 0% 100%))}'
  + '.jm-hero:before{content:"";position:absolute;inset:0 0 auto 0;height:128px;background:linear-gradient(hsl(var(--mh) 55% 93%),transparent);pointer-events:none}'
  + '.dark .jm-hero:before{background:linear-gradient(hsl(var(--mh) 30% 15%),transparent)}'
  + '.jm-hero-top{position:relative;display:flex;align-items:flex-start;gap:24px;padding:32px}'
  + '.jm-mono{flex:none;display:grid;place-items:center;width:80px;height:80px;border-radius:16px;font:600 24px/1 "Public Sans Variable","Public Sans",system-ui,sans-serif;letter-spacing:.025em;background:hsl(var(--mh) 42% 90%);color:hsl(var(--mh) 48% 24%);box-shadow:inset 0 0 0 1px hsl(var(--mh) 35% 80%)}'
  + '.dark .jm-mono{background:hsl(var(--mh) 28% 20%);color:hsl(var(--mh) 55% 84%);box-shadow:inset 0 0 0 1px hsl(var(--mh) 25% 30%)}'
  + '.jm-mono.jm-mono-img,.dark .jm-mono.jm-mono-img{background:#fff;box-shadow:inset 0 0 0 1px hsl(var(--border,216 23% 89%));overflow:hidden}.jm-mono-img img{width:78%;height:78%;object-fit:contain}'
  + '#seo-summary .jm-hero h1{font-size:clamp(26px,4.4vw,42px);margin:0 0 8px;overflow-wrap:anywhere}'
  + '#seo-summary .jm-hero h1+p{margin:0;font-size:clamp(15px,2vw,18px);line-height:1.4}'
  + '.jm-strip{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid hsl(var(--border,216 23% 89%));background:hsl(var(--secondary,216 33% 97%)/.4)}'
  + '.jm-strip div{min-width:0;padding:16px 24px;overflow-wrap:anywhere}.jm-strip div+div{border-left:1px solid hsl(var(--border,216 23% 89%))}'
  + '.jm-strip span{display:block;font-size:12px;color:hsl(var(--muted-foreground,218 17% 35%))}.jm-strip strong{display:block;margin-top:2px;font-size:15px;font-weight:600;line-height:1.35}.jm-strip small{display:block;margin-top:2px;font-size:12px;line-height:1.35;color:hsl(var(--muted-foreground,218 17% 35%))}'
  + '@media (max-width:820px){.jm-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.jm-strip div{padding:14px 16px}.jm-strip div:nth-child(3){border-left:0}.jm-strip div:nth-child(n+3){border-top:1px solid hsl(var(--border,216 23% 89%))}}'
  + '@media (max-width:640px){.jm-hero-top{gap:16px;padding:20px;align-items:center;flex-wrap:wrap}.jm-mono{width:64px;height:64px;font-size:20px}.jm-hero-top>div{flex:1;min-width:0}}'
  + '@media (max-width:480px){.jm-cta{padding:0 12px;font-size:14px}#seo-summary dl{grid-template-columns:1fr}#seo-summary dd{border-top:0;padding-top:0}}'
  + '</style>';

// Item 290: what the site loads. Supabase goes through the same-origin /__sb proxy; GA4, Clarity and
// Cloudflare Web Analytics/Zaraz are the only third-party scripts; fonts are self-hosted (fontsource);
// flags come from flagcdn.com (images: any https). Stripe Checkout is a full-page redirect.
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.clarity.ms https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' wss://jurimatch.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://cloudflareinsights.com",
  "frame-src 'self' https://checkout.stripe.com https://js.stripe.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self' blob: https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
].join('; ');

// Mejora 304 (19-dic): the icons, the share images and the illustrations keep their name between builds, so
// they were sent with max-age=0 and the browser asked for each of them again on every page view. They are now
// kept for a day (and a week more while a new copy is fetched in the background). Files with a hash in their
// name already last a year; the service worker, robots.txt and the feeds are still checked every time.
const DAY_FILES = /^\/(?:favicon\.(?:svg|ico|png)|icon-[a-z0-9-]+\.png|og-image\.png|placeholder\.svg|manifest\.webmanifest|(?:og|illustrations|screenshots|badge)\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|svg|webp))$/;
export function staticFile(u, res) {
  // Mejora 310 (19-dic): the data files the programmatic pages fetch (/data/pseo/*.json) are read by the app,
  // and by crawlers that render the page, but are not pages themselves: they stay out of search results.
  const data = u.pathname.startsWith('/data/');
  // A "304, not changed" answer carries the same headers: Cloudflare's own copy of an icon is refreshed with a
  // 304 for as long as the file does not change, and without this it kept the old "max-age=0" for ever.
  if ((res.status !== 200 && res.status !== 304) || (!data && !DAY_FILES.test(u.pathname))) return res;
  const h = new Headers(res.headers);
  if (data) h.set('x-robots-tag', 'noindex');
  else h.set('cache-control', 'public, max-age=86400, stale-while-revalidate=604800');
  return new Response(res.status === 304 ? null : res.body, { status: res.status, headers: h });
}

// Mejora 302 (19-dic): a short fingerprint of what a page is made of, sent as its ETag.
async function fingerprint(parts) {
  const bytes = new TextEncoder().encode(parts.join('\u0001'));
  const d = new Uint8Array(await crypto.subtle.digest('SHA-1', bytes));
  let out = '';
  for (let i = 0; i < 12; i++) out += d[i].toString(16).padStart(2, '0');
  return out;
}
// Bump when the HTML this file writes changes for the same inputs (new attributes, new markup).
const HTML_V = 'h1';

export async function render(req, res, u, env, ctx) {
  const started = Date.now();
  // One URL per page: "/pricing/" redirects to "/pricing" (canonical tags have no trailing slash).
  if (u.pathname.length > 1 && u.pathname.endsWith('/')) return Response.redirect(ORIGIN + u.pathname.replace(/\/+$/, '') + u.search, 301);
  const ct = res.headers.get('content-type') || '';
  if (res.status !== 200 || !ct.includes('text/html')) return staticFile(u, res);
  const m = await loadLite(env, u, ctx);
  if (!m) return res;
  const path = normPath(u.pathname);
  let page = await fullPage(m, path, env, u);
  let status = 200;
  // "/FAQ" or "/Lawyers/UK" point to the lower-case page when it exists (one URL per page).
  if (!page && /[A-Z]/.test(path)) {
    const lower = path.toLowerCase();
    if (m.pages[lower] || aliasTarget(lower, m)) return Response.redirect(ORIGIN + encodeURI(lower) + u.search, 301);
  }
  if (!page && path.startsWith('/community')) page = { ...(await fullPage(m, '/community', env, u)) };
  if (!page) {
    const alias = aliasTarget(path, m);
    if (alias) return Response.redirect(ORIGIN + alias + u.search, 301);
    // Near-duplicate blog articles point to the kept article on the same subject.
    const bm = path.match(/^\/blog\/([a-z0-9-]+)$/);
    const keep = bm && (m.blogRedirects || {})[bm[1]];
    if (keep) return Response.redirect(ORIGIN + '/blog/' + keep, 301);
  }
  if (!page) {
    try { page = await cachedDynamicPage(path, m, ctx, env); } catch (e) { page = null; }
    if (page && page.redirect) return Response.redirect(ORIGIN + page.redirect + u.search, 301);
    if (page && page.status) status = page.status;
  }
  if (!page && (m.appPatterns || []).some((p) => new RegExp(p).test(path))) {
    // A real screen of the app (a case, a shared score...): served as is, never indexed.
    page = { t: 'JuriMatch', d: 'JuriMatch account area.', noindex: true };
  }
  if (!page) {
    // Not a page of the site: the app shows its "not found" screen, and the status says so.
    page = { t: 'Page not found | JuriMatch', d: "This page doesn't exist on JuriMatch.", noindex: true, h1: 'Page not found', links: [{ href: '/', text: 'Home' }, { href: '/lawyers', text: 'Lawyers by case type and country' }] };
    status = 404;
  }

  const url = ORIGIN + path;
  const lang = page.lang || 'en';
  const robots = page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const ogType = page.article ? 'article' : 'website';
  const image = page.image || OG_IMAGE;

  // ---- JSON-LD ----
  const lds = [];
  if (page.home) {
    lds.push({ '@context': 'https://schema.org', '@type': 'Organization', name: 'JuriMatch', url: ORIGIN, logo: ORIGIN + '/icon-512.png', parentOrganization: { '@type': 'Organization', name: 'Equinox Investment Group LLC' } });
    lds.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'JuriMatch', url: ORIGIN, potentialAction: { '@type': 'SearchAction', target: ORIGIN + '/firms?q={search_term_string}', 'query-input': 'required name=search_term_string' } });
  }
  if (page.crumbs) lds.push(breadcrumbLd(page.crumbs));
  if (page.faq && page.faq.length) lds.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: page.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  if (page.article) lds.push({ '@context': 'https://schema.org', '@type': 'Article', headline: page.h1 || page.t, description: page.d, mainEntityOfPage: url, ...(page.published ? { datePublished: page.published } : {}), ...(page.modified ? { dateModified: page.modified } : {}), publisher: { '@type': 'Organization', name: 'JuriMatch', url: ORIGIN } });
  for (const x of page.extraLd || []) lds.push(x);

  // ---- Crawlable summary inside #root (replaced by the app on load) ----
  const chromeTop = CHROME[lang] || CHROME.en;
  let body = '<header class="jm-bar"><a class="jm-logo" href="' + (lang === 'es' ? '/es' : '/') + '" title="' + esc(chromeTop.home) + '"><b aria-hidden="true">j</b>JuriMatch</a><a class="jm-cta" href="/qualify">' + esc(chromeTop.cta) + '</a></header>'
    + '<main id="seo-summary" style="max-width:860px;margin:0 auto;padding:104px 20px 48px;font-family:system-ui,sans-serif">';
  if (page.crumbs) body += '<nav aria-label="Breadcrumb"><ol style="list-style:none;padding:0;display:flex;gap:8px;flex-wrap:wrap;font-size:14px">' + page.crumbs.map(([n, p]) => '<li><a href="' + esc(p) + '">' + esc(n) + '</a></li>').join('') + '</ol></nav>';
  if (page.hero) {
    body += '<div class="jm-hero" style="--mh:' + Number(page.hero.hue) + '"><div class="jm-hero-top">' + (page.hero.logo ? '<span class="jm-mono jm-mono-img" aria-hidden="true"><img src="' + esc(page.hero.logo) + '" alt="" width="64" height="64" referrerpolicy="no-referrer" /></span>' : '<span class="jm-mono" aria-hidden="true">' + esc(page.hero.mono) + '</span>') + '<div><h1>' + esc(page.h1 || page.t) + '</h1>' + (page.hero.lead || page.lead ? '<p>' + esc(page.hero.lead || page.lead) + '</p>' : '') + '</div></div>'
      + '<div class="jm-strip">' + page.hero.strip.map(([k, v, sub]) => '<div><span>' + esc(k) + '</span><strong>' + esc(v) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>').join('') + '</div></div>';
  } else {
    body += '<h1>' + esc(page.h1 || page.t) + '</h1>';
    if (page.lead) body += '<p>' + esc(page.lead) + '</p>';
  }
  if (page.text) body += '<article>' + articleHtml(page.text) + '</article>';
  if (page.facts) body += '<dl>' + page.facts.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>';
  if (page.list) {
    try {
      const { verified, indexed, nVerified, nIndexed } = await listFirms(page.list, ctx);
      const es = lang === 'es';
      const ids = await slugById(env, ctx).catch(() => null);
      // A firm missing from the index (no public page yet) is listed without a link.
      const slugOf = (f) => (ids && ids.get(f.id)) || null;
      if (nVerified !== null && nIndexed !== null) body += es
        ? '<p><strong>Hoy en JuriMatch:</strong> ' + nVerified + ' despacho' + (nVerified === 1 ? '' : 's') + ' verificado' + (nVerified === 1 ? '' : 's') + ' a mano y ' + nIndexed + ' más de nuestro índice (sin verificar) llevan este tipo de caso aquí.</p>'
        : '<p><strong>On JuriMatch today:</strong> ' + nVerified + ' hand-verified firm' + (nVerified === 1 ? '' : 's') + ' and ' + nIndexed + ' more from our index (not verified) list this kind of case' + (page.list.country ? ' here' : '') + '.</p>';
      if (verified.length) body += '<h2>' + (es ? 'Despachos verificados a mano' : 'Hand-verified firms') + '</h2><ul>' + verified.map((f) => firmItem(f, isHand(f), es, slugOf(f))).join('') + '</ul>';
      if (indexed.length) body += '<h2>' + (es ? 'Más despachos de nuestro índice' : 'More firms from our index') + '</h2><ul>' + indexed.map((f) => firmItem(f, false, es, slugOf(f))).join('') + '</ul>';
      if (verified.length) lds.push({ '@context': 'https://schema.org', '@type': 'ItemList', name: page.h1, itemListElement: verified.map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + (es ? '/es/despachos/' : '/firms/') + (slugOf(f) || slugify(f.firm_name)), name: f.firm_name })) });
    } catch (e) { /* summary without the list */ }
  }
  const chrome = CHROME[lang] || CHROME.en;
  if (page.faq && page.faq.length) body += '<h2>' + chrome.faq + '</h2>' + page.faq.map((f) => '<h3>' + esc(f.q) + '</h3><p>' + esc(f.a) + '</p>').join('');
  if (page.links && page.links.length) body += '<ul>' + page.links.map((l) => '<li><a href="' + esc(l.href) + '">' + esc(l.text) + '</a></li>').join('') + '</ul>';
  body += '<p><a href="/">JuriMatch</a> | <a href="' + (lang === 'es' ? '/es/abogados-a-exito' : '/lawyers') + '">' + chrome.lawyers + '</a> | <a href="/pricing">' + chrome.pricing + '</a> | <a href="/about">' + chrome.about + '</a></p></main>';

  // T4 (27-nov): a few pages have the markup the app draws, prerendered at build time (scripts/prerender.mjs),
  // so the largest element is painted with the first HTML. Falls back to the summary if the file is missing.
  let preHtml = '';
  if (page.pre && /^[a-z0-9_]+\.html$/.test(page.pre)) {
    try { const pr = await env.ASSETS.fetch(new Request(new URL('/_s/jurimatch.com/_pre/' + page.pre, u))); if (pr.ok) { const x = await pr.text(); if (x.includes('<h1')) preHtml = x; } } catch (e) { preHtml = ''; }
  }
  const headExtra = (preHtml ? '' : SUMMARY_CSS) + lds.map(ld).join('')
    + (page.alt || []).map((a) => '<link rel="alternate" hreflang="' + esc(a.hreflang) + '" href="' + esc(a.href) + '" />').join('')
    + (page.article && page.published ? '<meta property="article:published_time" content="' + esc(page.published) + '" />' : '')
    + (page.dir ? '<script>window.__JM_DIR=' + JSON.stringify({ ...page.dir, t: page.t, d: page.d, crumbs: page.crumbs, alt: page.alt }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + '</script>' : '')
    + (page.boot ? '<script>window.__JM_FIRM=' + JSON.stringify(page.boot).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + '</script>' : '');

  const html = await res.text();
  const h = new Headers(res.headers);
  h.delete('content-length'); h.delete('etag');
  // Item 154: preload the entry bundle and stylesheet already referenced in the HTML (lets the browser, and
  // Cloudflare Early Hints when enabled, start fetching them before the HTML is parsed). Hashed files only.
  const pre = [];
  const jsM = html.match(/src="(\/assets\/index-[A-Za-z0-9_-]+\.js)"/);
  const cssM = html.match(/href="(\/assets\/index-[A-Za-z0-9_-]+\.css)"/);
  if (jsM) pre.push('<' + jsM[1] + '>; rel=modulepreload; crossorigin');
  if (cssM) pre.push('<' + cssM[1] + '>; rel=preload; as=style; crossorigin');
  // T5 (27-nov): prerendered pages are readable before the app runs, so the app's code starts after the page
  // has loaded (below) and is not preloaded here.
  // F4 (2-dic): firm profiles too: the edge summary already shows the firm (name, status, reviews, countries,
  // case types), so the app starts on the first interaction or 6 s after load, as on prerendered pages.
  const deferApp = !!preHtml || /^\/(?:firms\/(?:[a-z0-9-]+|in(?:\/[a-z0-9-]+(?:\/\d+)?)?)|es\/despachos\/[a-z0-9-]+|es\/despachos-por-pais(?:\/[a-z0-9-]+(?:\/\d+)?)?)$/.test(path);
  if (pre.length && !h.has('link') && !deferApp) h.set('link', pre.join(', '));
  if (page.noindex) h.set('x-robots-tag', 'noindex'); else h.delete('x-robots-tag');
  h.set('content-language', lang);
  // Security headers for every HTML page (no camera/mic/location use on the site; no framing by other sites).
  h.set('strict-transport-security', 'max-age=31536000');
  // /embed/* is the search widget other sites embed in an iframe (item 141): framing allowed there only.
  if (u.pathname.startsWith('/embed/')) h.delete('x-frame-options'); else h.set('x-frame-options', 'SAMEORIGIN');
  h.set('permissions-policy', 'camera=(), microphone=(), geolocation=(), usb=(), payment=(self "https://checkout.stripe.com")');
  h.set('cross-origin-opener-policy', 'same-origin-allow-popups');
  // Items 289/290 (1-nov): referrer and MIME sniffing set here too (not only by the zone), and a
  // Content-Security-Policy in report-only mode (browsers log violations in the console, nothing is blocked).
  h.set('referrer-policy', 'strict-origin-when-cross-origin');
  h.set('x-content-type-options', 'nosniff');
  h.set('content-security-policy-report-only', CSP_REPORT_ONLY);
  // 1 Nov (consent): until the visitor accepts analytics in the banner (cookie jm_consent=all), the
  // browser may run only the site's own scripts. That keeps out Google Analytics, Microsoft Clarity
  // and Zaraz (injected at the edge for every Equinox domain), so "analytics only with your OK" holds.
  // Same mechanism as equinoxinvestmentgroup.com. Inline scripts stay allowed (route preload, stubs).
  // Mejora 303 (19-dic): three rules now apply to every visitor, with or without the analytics OK (visitors who
  // had accepted analytics got no enforced policy at all): no plugins (<object>, <embed>), no <base> tag
  // pointing links and scripts at another site, and no framing by other sites (the modern form of
  // X-Frame-Options; the embeddable widgets under /embed/ stay frameable).
  // Checked live on 19-dic: the analytics layer in front of this site replaces this header with a policy of its
  // own, for every visitor. The first two rules are therefore also written in the page (a meta tag in
  // index.html), and X-Frame-Options, which does arrive, covers the third.
  const always = "object-src 'none'; base-uri 'self'" + (u.pathname.startsWith('/embed/') ? '' : "; frame-ancestors 'self'");
  if (!/(?:^|;\s*)jm_consent=all(?:;|$)/.test(req.headers.get('cookie') || '')) {
    h.set('content-security-policy', "script-src 'unsafe-inline' " + ORIGIN + '/assets/ ' + ORIGIN + '/sw.js ' + ORIGIN + '/cdn-cgi/scripts/ ' + ORIGIN + "/cdn-cgi/challenge-platform/ https://static.cloudflareinsights.com https://js.stripe.com; worker-src 'self' blob:; " + always);
  } else h.set('content-security-policy', always);
  h.append('vary', 'Cookie');
  // Mejora 305 (19-dic): how long the edge spent on the page and where the data came from, readable in the
  // browser's network panel (Server-Timing): "page" is the page cache (hit or miss), "stale" means the
  // database did not answer and an older copy of the data was used.
  const rn = notes(ctx);
  h.set('server-timing', 'edge;dur=' + (Date.now() - started) + (rn.page ? ', page;desc="' + rn.page + '"' : '') + (rn.stale ? ', data;desc="stale"' : '') + (preHtml ? ', pre;desc="prerendered"' : ''));
  // Mejora 302 (19-dic): pages carry an ETag again. It was removed because the HTML is rewritten here and the
  // file's own ETag no longer described it; every visit and every crawl then downloaded the whole page even
  // when nothing had changed. The fingerprint covers everything this function writes into the page, so a
  // browser or a crawler that already has this exact page gets "304 Not Modified" and no body.
  // Checked live on 19-dic: the analytics layer in front of this site (it adds Google Analytics to every Equinox
  // site and sets x-eq-analytics; it is not in this repository) rewrites every page and removes the ETag, so no
  // visitor receives it yet. It starts working by itself the day that layer keeps the header.
  if (status === 200) {
    const tag = 'W/"' + await fingerprint([HTML_V, html, headExtra, preHtml || body, page.t, page.d, url, robots, ogType, image, lang, deferApp ? '1' : '0']) + '"';
    h.set('etag', tag);
    const inm = req.headers.get('if-none-match') || '';
    if (inm && inm.split(',').some((x) => x.trim() === tag || x.trim() === tag.slice(2))) return new Response(null, { status: 304, headers: h });
  }
  const set =(attr, value) => ({ element(e) { e.setAttribute(attr, value); } });

  return new HTMLRewriter()
    .on('html', set('lang', lang))
    .on('title', { element(e) { e.setInnerContent(page.t); } })
    .on('meta[name="description"]', set('content', page.d))
    .on('meta[name="robots"]', set('content', robots))
    .on('link[rel="canonical"]', set('href', url))
    .on('meta[property="og:title"]', set('content', page.t))
    .on('meta[property="og:description"]', set('content', page.d))
    .on('meta[property="og:url"]', set('content', url))
    .on('meta[property="og:type"]', set('content', ogType))
    .on('meta[property="og:image"]', set('content', image))
    .on('meta[property="og:image:alt"]', set('content', page.t))
    .on('meta[property="og:locale"]', set('content', OG_LOCALE[lang] || 'en_US'))
    .on('meta[name="twitter:title"]', set('content', page.t))
    .on('meta[name="twitter:description"]', set('content', page.d))
    .on('meta[name="twitter:image"]', set('content', image))
    .on('meta[name="twitter:image:alt"]', set('content', page.t))
    .on('head', { element(e) { e.append(headExtra, { html: true }); } })
    .on('div#root', { element(e) { e.setInnerContent(preHtml || body, { html: true }); } })
    // T5: on prerendered pages, start the app after the load event instead of during parsing: the page is
    // already drawn, and the code no longer competes with the first paint on slow phones.
    .on('script[data-jm-route-preload]', { element(e) { if (deferApp) e.remove(); } })
    .on('link[rel="modulepreload"]', { element(e) { if (deferApp) e.remove(); } })
    .on('script[type="module"][src]', { element(e) {
      if (!deferApp) return;
      const src = e.getAttribute('src') || '';
      if (!/^\/assets\/index-[A-Za-z0-9_-]+\.js$/.test(src)) return;
      // T5b: the app starts on the visitor's first interaction (touch, click, key, scroll) or 6 s after load,
      // whichever comes first; links in the prerendered page work before that as ordinary links. Tools start
      // right after load, so nothing typed into a form is lost when the app takes over the page.
      e.replace('<script>(function(){var done=0,go=function(){if(done)return;done=1;var s=document.createElement("script");s.type="module";s.crossOrigin="";s.src=' + JSON.stringify(src) + ';document.head.appendChild(s)};["pointerdown","keydown","touchstart","wheel","scroll"].forEach(function(n){addEventListener(n,go,{once:true,passive:true})});var t=function(){setTimeout(go,' + (/^\/(tools|es\/herramientas)\//.test(u.pathname) || u.pathname === '/' || u.pathname === '/es' ? 0 : 6000) + ')};if(document.readyState==="complete")t();else addEventListener("load",t)})()</script>', { html: true });
    } })
    .on('noscript', { element(e) { e.remove(); } })
    .transform(new Response(html, { status, headers: h }));
}
