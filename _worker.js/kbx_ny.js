// p55 (6 Dec 2026): New York City new residential buildings from the Department of Buildings job filings (data/ny/, open/ny-build.py).
// /projects/<slug>/ (building record), /projects/new-york-buildings/ (overview), /projects/new-york-buildings-<borough>[-N]/, /api/v1/new-york-buildings/<slug>|search
// Register facts only; owner names only for companies. The review wording answers what buyers search, from the filings.
const ORIGIN = 'https://kolaboro.com';
const NB = 128;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const num = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fnv = t => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };
const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const J = new Map();
async function aj(env, path) {
  let p = J.get(path);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/ny/' + path)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(path, p); while (J.size > 8) J.delete(J.keys().next().value); }
  const v = await p; if (v == null && J.get(path) === p) J.delete(path);
  return v;
}
export async function nyGet(env, slug) {
  if (!env || !env.ASSETS || !/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const b = await aj(env, String(fnv(slug) % NB).padStart(3, '0') + '.json');
  return b && b.d ? b.d[slug] || null : null;
}
const SRC = 'https://data.cityofnewyork.us/Housing-Development/DOB-Job-Application-Filings/ic3t-wcy2';
const BCODE = { Manhattan: 1, Bronx: 2, Brooklyn: 3, Queens: 4, 'Staten Island': 5 };
export const STAT = s => ({ 'SIGNED OFF': 'signed off (work completed and signed off by the Department of Buildings)', 'PERMIT ISSUED - ENTIRE JOB/WORK': 'permit issued for the whole job', 'PERMIT ISSUED - PARTIAL JOB': 'permit issued for part of the job', 'PLAN EXAM - APPROVED': 'plans approved, permit not yet issued', 'PLAN EXAM - DISAPPROVED': 'plans disapproved at the last review', 'APPLICATION PROCESSED - ENTIRE': 'application processed', 'PRE-FILING': 'pre-filed', 'CO ISSUED': 'certificate of occupancy issued', 'IN REVIEW': 'in review at the Department of Buildings' }[s] || String(s || '').toLowerCase());
const nav = '<nav class="kchips" aria-label="Related pages"><a href="/projects/new-york-buildings/">New York buildings home</a><a href="/check/">Check a project before you pay</a><a href="/projects/new-york-buildings-permit-times/">Permit times</a><a href="/compare/registers/">Compare buildings</a></nav>';
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: ORIGIN + it[1] })) });

export function nyPage(x, slug) {
  const url = ORIGIN + '/projects/' + slug + '/', nm = esc(x.n);
  const quick = nm + ' is a new building filed with the New York City Department of Buildings' + (x.job ? ' (job ' + esc(x.job) + ')' : '') + ': ' + [x.u ? num(x.u) + ' homes' : '', x.fl ? x.fl + ' storeys' : '', x.ht ? x.ht + ' ft' : ''].filter(Boolean).join(', ') + (x.nta ? ', in ' + esc(x.nta) : '') + '. ' +
    (x.filed ? 'Filed on ' + fd(x.filed) + '. ' : '') + 'Status: ' + esc(STAT(x.st)) + (x.done ? ' on ' + fd(x.done) : '') + '.';
  const row = (k, v) => v ? '<tr><th>' + k + '</th><td>' + v + '</td></tr>' : '';
  const facts = '<table class="kfacts"><tbody>' + row('Address', nm) + row('Neighbourhood', esc(x.nta)) + row('Homes proposed', x.u ? num(x.u) : '') + row('Storeys', x.fl) + row('Height', x.ht ? x.ht + ' ft (' + Math.round(x.ht * 0.3048) + ' m)' : '') +
    row('Floor area', x.area ? num(x.area) + ' sq ft (' + num(x.area / 10.7639) + ' m²)' : '') + row('Occupancy', esc(x.occ)) + row('Zoning district', esc(x.zone)) + row('Owner', x.own ? esc(x.own) + (x.np ? ' (non-profit)' : '') : x.ot ? esc(x.ot) : '') +
    row('Borough, block and lot', esc(x.bor) + (x.block ? ', block ' + esc(x.block) : '') + (x.lot ? ', lot ' + esc(x.lot) : '')) + row('Building number (BIN)', esc(x.bin)) + row('Landmark site', x.lm ? 'yes' : '') + row('Environmental designation (E)', x.le ? 'yes' : '') + '</tbody></table>';
  const tl = '<h2>Timeline from the filings</h2><ul>' + (x.filed ? '<li>Filed: ' + fd(x.filed) + '</li>' : '') + (x.appr ? '<li>Plans approved: ' + fd(x.appr) + '</li>' : '') + (x.perm ? '<li>Fully permitted: ' + fd(x.perm) + (x.f2p != null && x.f2p >= 0 ? ' (' + x.f2p + ' months after filing)' : '') + '</li>' : '') + (x.done ? '<li>Signed off: ' + fd(x.done) + (x.pm2d != null && x.pm2d >= 0 ? ' (' + x.pm2d + ' months after the permit)' : '') + '</li>' : '<li>Not signed off yet.</li>') + '</ul><p class="k-small">Sign-off means the Department of Buildings closed the job; a certificate of occupancy is a separate document. Buyers in a new development should also read the offering plan accepted by the New York Attorney General.</p>';
  const nearH = x.nb && x.nb.length ? '<h2>Other new buildings within 500 m</h2><ul>' + x.nb.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>, ' + r[2] + ' m' + (r[3] ? ', ' + num(r[3]) + ' homes' : '') + ', ' + esc(String(r[4] || '').toLowerCase()) + (r[5] ? ' ' + esc(r[5]) : '') + '</li>').join('') + '</ul>' : '';
  const geo = x.ge ? '<p>Map: <a href="https://www.openstreetmap.org/?mlat=' + x.ge[0] + '&amp;mlon=' + x.ge[1] + '#map=17/' + x.ge[0] + '/' + x.ge[1] + '" rel="nofollow noopener">OpenStreetMap</a>' + (x.block && x.lot && BCODE[x.bor] ? ' · <a href="https://zola.planning.nyc.gov/l/lot/' + BCODE[x.bor] + '/' + esc(x.block) + '/' + esc(x.lot) + '" rel="nofollow noopener">Zoning map (ZoLa)</a>' : '') + (x.job ? (x.now ? ' · DOB NOW job ' + esc(x.job) + ' (<a href="https://a810-dobnow.nyc.gov/publish/Index.html#!/" rel="nofollow noopener">DOB NOW public portal</a>)' : ' · <a href="https://a810-bisweb.nyc.gov/bisweb/JobsQueryByNumberServlet?passjobnumber=' + esc(x.job) + '" rel="nofollow noopener">DOB job record</a>') : '') + '</p>' : '';
  const QA = [
    ['What do reviews of ' + x.n + ' say?', 'Resident reviews and forum threads talk about living in a building; Kolaboro does not collect them or rate it. What the city\'s filings show: ' + [x.u ? num(x.u) + ' homes' : '', x.fl ? x.fl + ' storeys' : ''].filter(Boolean).join(', ') + (x.filed ? ', filed in ' + x.filed.slice(0, 4) : '') + ', status ' + esc(STAT(x.st)) + '.'],
    ['Is ' + x.n + ' finished?', x.done ? 'The Department of Buildings signed off the job on ' + fd(x.done) + '.' : 'Not according to the filings: the last status is ' + esc(STAT(x.st)) + '.'],
    ['How long did ' + x.n + ' take to build?', x.pm2d != null && x.pm2d >= 0 ? x.pm2d + ' months from full permit (' + fd(x.perm) + ') to sign-off (' + fd(x.done) + ').' : x.perm ? 'It was fully permitted on ' + fd(x.perm) + ' and is not signed off yet.' : 'The filings show no full permit yet.'],
    ['Who is building ' + x.n + '?', x.own ? 'The owner on the filing is ' + esc(x.own) + '.' : 'The filing does not name a company owner.']
  ];
  const faqH = '<section class="kfaq"><h2>' + nm + ' reviews and questions buyers ask</h2>' + QA.map(q => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + '</p>').join('') + '</section>';
  const src = '<h2>Sources</h2><ol class="ksrc"><li><a href="' + SRC + '" rel="nofollow noopener">NYC Department of Buildings, job application filings (NYC Open Data)</a>, read ' + fd(x.rd) + '</li></ol><p class="k-small">Kolaboro copies these facts with their source and does not rate this building. <a href="/corrections/">Send a correction</a>. JSON: <a href="/api/v1/new-york-buildings/' + esc(slug) + '">/api/v1/new-york-buildings/' + esc(slug) + '</a></p>';
  const body = '<article class="kprj kprj-rg"><h1>' + nm + '</h1><p class="lead">' + quick + '</p>' + nav + facts + geo + tl + faqH + nearH + src + '</article>';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ApartmentComplex', '@id': url + '#place', name: x.n, url, ...(x.bin ? { identifier: { '@type': 'PropertyValue', propertyID: 'NYC Building Identification Number (BIN)', value: x.bin } } : {}), ...(x.rd ? { dateModified: x.rd } : {}), address: { '@type': 'PostalAddress', streetAddress: ((x.house || '') + ' ' + (x.street || '')).trim(), addressLocality: x.bor, addressRegion: 'NY', addressCountry: 'US' }, ...(x.ge ? { geo: { '@type': 'GeoCoordinates', latitude: x.ge[0], longitude: x.ge[1] } } : {}), ...(x.u ? { numberOfAccommodationUnits: x.u } : {}), isBasedOn: SRC },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) },
    crumbs([['Kolaboro', '/'], ['New York buildings', '/projects/new-york-buildings/'], [x.bor, '/projects/new-york-buildings-' + slugify(x.bor) + '/'], [x.n, '/projects/' + slug + '/']])] };
  return { title: String(x.n).slice(0, 40) + ' review: new building record | Kolaboro', desc: strip(quick).slice(0, 155), canon: url, body, ld, lastmod: x.rd, alt: () => url, enOnly: true };
}
const PER = 200;
export async function nyIndex(env, key) {
  const I = await aj(env, 'index.json'); if (!I) return null;
  if (key === 'new-york-buildings') {
    const url = ORIGIN + '/projects/new-york-buildings/';
    const body = '<h1>New residential buildings in New York City</h1><p class="lead">' + num(I.count) + ' new buildings with three or more homes (' + num(I.units) + ' homes in all) filed with the NYC Department of Buildings, each with its own page: storeys, height, homes, owner company, zoning and the dates it was filed, permitted and signed off. ' + num(I.signed_off) + ' are signed off. Read on ' + fd(I.updated) + '.</p>' + nav +
      '<h2>By borough</h2><table class="kfacts"><thead><tr><th>Borough</th><th>Buildings</th><th>Homes</th><th>Signed off</th><th>Median months from permit to sign-off</th><th>Filed since 2020</th></tr></thead><tbody>' +
      I.boroughs.map(b => '<tr><td><a href="/projects/new-york-buildings-' + b.slug + '/">' + esc(b.name) + '</a></td><td>' + num(b.n) + '</td><td>' + num(b.units) + '</td><td>' + num(b.signed_off) + '</td><td>' + (b.median_permit_to_signoff_months == null ? '' : b.median_permit_to_signoff_months) + '</td><td>' + num(b.filed_since_2020) + '</td></tr>').join('') + '</tbody></table>' +
      '<h2>Slowest and fastest neighbourhoods</h2><p>Median months from full permit to sign-off, neighbourhoods with 10 or more signed-off buildings:</p><table class="kfacts"><thead><tr><th>Neighbourhood</th><th>Buildings</th><th>Median months</th></tr></thead><tbody>' +
      I.nta.slice().sort((a, b) => b[2] - a[2]).slice(0, 15).concat(I.nta.slice().sort((a, b) => a[2] - b[2]).slice(0, 15)).map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</tbody></table>' +
      '<p class="k-small">Source: <a href="' + SRC + '" rel="nofollow noopener">' + esc(I.source) + '</a>. Data: <a href="/data/ny/index.json">index.json</a>.</p>';
    return { title: 'New residential buildings in New York City: filings record | Kolaboro', desc: num(I.count) + ' new NYC residential buildings from Department of Buildings filings: homes, storeys, owner, and when each was filed, permitted and signed off.', canon: url, body,
      ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Dataset', name: 'New York City new residential buildings (Kolaboro)', url, isBasedOn: SRC, license: 'https://creativecommons.org/licenses/by/4.0/', dateModified: I.updated }, crumbs([['Kolaboro', '/'], ['New York buildings', '/projects/new-york-buildings/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
  }
  const m = /^new-york-buildings-([a-z-]+?)(?:-(\d{1,3}))?$/.exec(key); if (!m) return null;
  const b = I.boroughs.find(z => z.slug === m[1]); const pg = m[2] ? +m[2] : 1; if (!b || m[2] === '1') return null;
  const C = await aj(env, 'b/' + b.slug + '.json'); if (!C) return null;
  const pages = Math.max(1, Math.ceil(C.rows.length / PER)); if (pg > pages) return null;
  const base = '/projects/new-york-buildings-' + b.slug, url = ORIGIN + base + (pg > 1 ? '-' + pg : '') + '/';
  const navp = pages > 1 ? '<nav class="pager" aria-label="Pages">' + ((pg > 1 ? '<a rel="prev" class="pg-step" href="' + base + (pg > 2 ? '-' + (pg - 1) : '') + '/">‹</a> ' : '') + Array.from({ length: pages }, (_, i) => i + 1).filter(i => pages <= 12 || i === 1 || i === pages || Math.abs(i - pg) <= 2).map((i, k, a) => (k && i - a[k - 1] > 1 ? '<span class="pg-gap" aria-hidden="true">…</span> ' : '') + (i === pg ? '<b aria-current="page">' + i + '</b>' : '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>')).join(' ') + (pg < pages ? ' <a rel="next" class="pg-step" href="' + base + '-' + (pg + 1) + '/">›</a>' : '') + (pages > 12 ? ' <details class="pg-all"><summary>All ' + pages + ' pages</summary><p>' + Array.from({ length: pages }, (_, i) => i + 1).map(i => '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>').join(' ') + '</p></details>' : '')) + '</nav>' : '';
  const t = 'New residential buildings in ' + b.name + (pg > 1 ? ', page ' + pg : '');
  const body = '<h1>' + esc(t) + '</h1><p class="lead">' + num(b.n) + ' buildings, ' + num(b.units) + ' homes, newest filing first.' + (pages > 1 ? ' Page ' + pg + ' of ' + pages + '.' : '') + '</p>' + nav + navp +
    '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Building</th><th>Neighbourhood</th><th>Homes</th><th>Storeys</th><th>Filed</th><th>Status</th></tr></thead><tbody>' + C.rows.slice((pg - 1) * PER, pg * PER).map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + (r[3] ? num(r[3]) : '') + '</td><td>' + (r[4] || '') + '</td><td>' + esc(r[5] || '') + '</td><td>' + esc(String(r[6] || '').toLowerCase()) + '</td></tr>').join('') + '</tbody></table></div>' + navp;
  return { title: t + ' | Kolaboro', desc: num(b.n) + ' new residential buildings in ' + b.name + ' from NYC Department of Buildings filings.', canon: url, body, ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: t, url }, crumbs([['Kolaboro', '/'], ['New York buildings', '/projects/new-york-buildings/'], [b.name, base + '/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
}
const J200 = (o, st) => new Response(JSON.stringify(o, null, 1), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=' + (st ? 60 : 3600) } });
export async function nyApi(env, u) {
  const p = u.pathname.replace(/^\/api\/v1\/new-york-buildings\/?/, '');
  if (p === 'search') {
    const S = await aj(env, 'search.json'); if (!S) return J200({ error: 'not loaded' }, 503);
    const terms = String(u.searchParams.get('q') || '').toLowerCase().split(/\s+/).filter(t => t.length > 1).slice(0, 6); if (!terms.length) return J200({ error: 'q needs 2 or more letters' }, 400);
    const out = []; for (const r of S.rows) { const h = (r[1] + ' ' + r[2]).toLowerCase(); if (terms.every(t => h.includes(t))) { out.push(r); if (out.length >= 50) break; } }
    return J200({ total: out.length, results: out.map(r => ({ slug: r[0], name: r[1], neighbourhood: r[2], homes: r[3], filed: r[4], status: r[5], url: ORIGIN + '/projects/' + r[0] + '/' })) });
  }
  if (/^[a-z0-9-]{1,90}$/.test(p)) { const x = await nyGet(env, p); return x ? J200({ slug: p, url: ORIGIN + '/projects/' + p + '/', record: x, source: SRC, license: 'CC BY 4.0 (compilation)' }) : J200({ error: 'not found' }, 404); }
  return J200({ error: 'not found' }, 404);
}

export const TOOLS6 = [{ name: 'new_york_building', title: 'New York City new building record', description: 'Search about 25,700 new residential buildings (3+ homes) filed with the NYC Department of Buildings by address or neighbourhood, or read one by slug: homes, storeys, height, owner company, zoning, and when it was filed, permitted and signed off.', inputSchema: { type: 'object', additionalProperties: false, properties: { q: { type: 'string', minLength: 2, maxLength: 80 }, slug: { type: 'string', pattern: '^[a-z0-9-]{1,90}$' } } }, annotations: { title: 'New York City new building record', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }];
export async function mcpTool6(env, name, a) {
  if (name !== 'new_york_building') return null;
  if (a.slug) { const x = await nyGet(env, a.slug); return x ? { body: { slug: a.slug, url: ORIGIN + '/projects/' + a.slug + '/', record: x }, source: 'NYC DOB via Kolaboro' } : { status: 404, body: { error: 'not found' }, source: 'NYC DOB via Kolaboro' }; }
  if (!a.q) return { err: 'give q or slug' };
  const r = await nyApi(env, new URL(ORIGIN + '/api/v1/new-york-buildings/search?q=' + encodeURIComponent(a.q)));
  return { body: await r.json(), source: 'NYC DOB via Kolaboro' };
}
