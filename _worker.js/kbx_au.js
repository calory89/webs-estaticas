// p56 (7 Dec 2026): New South Wales strata schemes (3+ lots) from the NSW Spatial Services StrataHub layer (data/au/, open/au-build.py).
// /projects/<slug>/ (strata scheme), /projects/sydney-strata/ (overview), /projects/sydney-strata-<lga>[-N]/, /api/v1/nsw-strata/<slug>|search
const ORIGIN = 'https://kolaboro.com';
const NB = 128;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const num = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const fnv = t => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };
const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const J = new Map();
async function aj(env, path) {
  let p = J.get(path);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/au/' + path)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(path, p); while (J.size > 8) J.delete(J.keys().next().value); }
  const v = await p; if (v == null && J.get(path) === p) J.delete(path);
  return v;
}
export async function auGet(env, slug) {
  if (!env || !env.ASSETS || !/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const b = await aj(env, String(fnv(slug) % NB).padStart(3, '0') + '.json');
  return b && b.d ? b.d[slug] || null : null;
}
const SRC = 'https://portal.spatial.nsw.gov.au/server/rest/services/StrataHub/MapServer/0';
const nav = '<nav class="kchips" aria-label="Related pages"><a href="/projects/sydney-strata/">NSW strata home</a><a href="/check/">Check a project before you pay</a><a href="/projects/sydney-strata-since-2018/">Registered since 2018</a><a href="/compare/registers/">Compare buildings</a></nav>';
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: ORIGIN + it[1] })) });
export function auPage(x, slug) {
  const url = ORIGIN + '/projects/' + slug + '/', nm = esc(x.n), recent = (x.reg || '') >= '2018';
  const quick = nm + ' is a strata scheme (' + esc(x.sp) + ') of ' + num(x.u) + ' lots' + (x.lga ? ' in ' + esc(x.lga) + ', New South Wales' : ', New South Wales') + '. ' + (x.reg ? 'The strata plan was registered on ' + fd(x.reg) + ', ' + x.age + ' years ago.' : '');
  const row = (k, v) => v ? '<tr><th>' + k + '</th><td>' + v + '</td></tr>' : '';
  const facts = '<table class="kfacts"><tbody>' + row('Strata plan', esc(x.sp)) + row('Address', nm + (x.pc ? ' NSW ' + x.pc : '')) + row('Council (LGA)', esc(x.lga)) + row('Lots', num(x.u)) + row('Registered', x.reg ? fd(x.reg) + ' (' + x.age + ' years ago)' : '') + row('Site area', x.site ? num(x.site) + ' m²' : '') + '</tbody></table>';
  const geo = x.ge ? '<p>Map: <a href="https://www.openstreetmap.org/?mlat=' + x.ge[0] + '&amp;mlon=' + x.ge[1] + '#map=18/' + x.ge[0] + '/' + x.ge[1] + '" rel="nofollow noopener">OpenStreetMap</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=' + x.ge[0] + '%2C' + x.ge[1] + '" rel="nofollow noopener">Google Maps</a></p>' : '';
  const buy = '<h2>Before you buy a lot here</h2><ul><li>Ask for a strata inspection report: minutes, by-laws, levies, the capital works fund and its 10-year plan, and any special levy.</li><li>Since 2023 owners corporations must report to the NSW Strata Hub each year; ask for the latest report.</li>' +
    (recent ? '<li>The plan was registered in ' + x.reg.slice(0, 4) + '. Since 2018 developers of new residential strata buildings of four or more storeys must lodge a 2% building bond with NSW Fair Trading to cover defects, and the Home Building Act gives owners six years to claim major defects and two years for other defects from completion. Ask whether the bond and the defect reports exist.</li>' : '<li>Older buildings: ask about past defect work, cladding, waterproofing and when the building was last painted and re-roofed.</li>') + '</ul>';
  const nearH = x.nb && x.nb.length ? '<h2>Other strata schemes within 300 m</h2><ul>' + x.nb.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>, ' + r[2] + ' m, ' + num(r[3]) + ' lots' + (r[4] ? ', registered ' + esc(r[4]) : '') + '</li>').join('') + '</ul>' : '';
  const QA = [
    ['What do reviews of ' + x.n + ' say?', 'Owner and tenant reviews talk about living in a building; Kolaboro does not collect them or rate it. What the state record shows: strata plan ' + esc(x.sp) + ', ' + num(x.u) + ' lots, registered in ' + (x.reg || '').slice(0, 4) + '.'],
    ['How old is ' + x.n + '?', x.reg ? 'Its strata plan was registered on ' + fd(x.reg) + ', ' + x.age + ' years ago. The building itself can be older if it was converted to strata later.' : 'The record gives no registration date.'],
    ['How many units are in ' + x.n + '?', num(x.u) + ' lots on strata plan ' + esc(x.sp) + '. Lots can include parking spaces and storage as well as homes.'],
    ['What should I check before buying in ' + x.n + '?', 'A strata inspection report (levies, capital works fund, special levies, by-laws and minutes), the latest NSW Strata Hub report' + (recent ? ', and the building bond and defect reports' : '') + '.']
  ];
  const faqH = '<section class="kfaq"><h2>' + nm + ' reviews and questions buyers ask</h2>' + QA.map(q => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + '</p>').join('') + '</section>';
  const src = '<h2>Sources</h2><ol class="ksrc"><li><a href="' + SRC + '" rel="nofollow noopener">NSW Spatial Services, StrataHub strata plan layer</a>, read ' + fd(x.rd) + '</li></ol><p class="k-small">Kolaboro copies these facts with their source and does not rate this building. <a href="/corrections/">Send a correction</a>. JSON: <a href="/api/v1/nsw-strata/' + esc(slug) + '">/api/v1/nsw-strata/' + esc(slug) + '</a></p>';
  const body = '<article class="kprj kprj-rg"><h1>' + nm + '</h1><p class="lead">' + quick + '</p>' + nav + facts + geo + buy + faqH + nearH + (x.lga ? '<p><a href="/projects/sydney-strata-' + slugify(x.lga) + '/">All strata schemes in ' + esc(x.lga) + '</a></p>' : '') + src + '</article>';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ApartmentComplex', '@id': url + '#place', name: x.n, url, ...(x.sp ? { identifier: { '@type': 'PropertyValue', propertyID: 'NSW strata plan number', value: x.sp } } : {}), ...(x.rd ? { dateModified: x.rd } : {}), address: { '@type': 'PostalAddress', streetAddress: x.street, addressLocality: x.sub, addressRegion: 'NSW', postalCode: x.pc ? String(x.pc) : undefined, addressCountry: 'AU' }, ...(x.ge ? { geo: { '@type': 'GeoCoordinates', latitude: x.ge[0], longitude: x.ge[1] } } : {}), numberOfAccommodationUnits: x.u, isBasedOn: SRC },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) },
    crumbs([['Kolaboro', '/'], ['NSW strata', '/projects/sydney-strata/'], [x.lga || 'NSW', '/projects/sydney-strata-' + slugify(x.lga || '') + '/'], [x.n, '/projects/' + slug + '/']])] };
  return { title: String(x.n).slice(0, 40) + ' review: strata record | Kolaboro', desc: strip(quick).slice(0, 155), canon: url, body, ld, lastmod: x.rd, alt: () => url, enOnly: true };
}
const PER = 200;
export async function auIndex(env, key) {
  const I = await aj(env, 'index.json'); if (!I) return null;
  if (key === 'sydney-strata') {
    const url = ORIGIN + '/projects/sydney-strata/';
    const body = '<h1>Strata buildings in Sydney and New South Wales</h1><p class="lead">' + num(I.count) + ' strata schemes with three or more lots (' + num(I.lots) + ' lots in all) from the NSW strata plan register, each with its own page: lots, registration date, site area, map and the schemes around it. ' + num(I.since_2018) + ' were registered since 2018, when the strata building bond began. Read on ' + fd(I.updated) + '.</p>' + nav +
      '<h2>By council</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Council</th><th>Schemes</th><th>Lots</th><th>Median age (years)</th><th>Registered since 2018</th><th>50+ lots</th></tr></thead><tbody>' +
      I.lgas.map(g => '<tr><td><a href="/projects/sydney-strata-' + g.slug + '/">' + esc(g.name) + '</a></td><td>' + num(g.n) + '</td><td>' + num(g.lots) + '</td><td>' + (g.median_age == null ? '' : g.median_age) + '</td><td>' + num(g.since_2018) + '</td><td>' + num(g.big) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<h2>By decade of registration</h2><ul>' + Object.entries(I.by_decade).map(([d, n]) => '<li>' + esc(d) + ': ' + num(n) + '</li>').join('') + '</ul><p class="k-small">Source: <a href="' + SRC + '" rel="nofollow noopener">' + esc(I.source) + '</a>. Data: <a href="/data/au/index.json">index.json</a>.</p>';
    return { title: 'Strata buildings in Sydney and NSW: register records | Kolaboro', desc: num(I.count) + ' NSW strata schemes from the strata plan register: lots, registration date, site area and map.', canon: url, body,
      ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Dataset', name: 'NSW strata schemes (Kolaboro)', url, isBasedOn: SRC, license: 'https://creativecommons.org/licenses/by/4.0/', dateModified: I.updated }, crumbs([['Kolaboro', '/'], ['NSW strata', '/projects/sydney-strata/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
  }
  const m = /^sydney-strata-([a-z0-9-]+?)(?:-(\d{1,3}))?$/.exec(key); if (!m) return null;
  let gs = m[1], pg = m[2] ? +m[2] : 1, g = I.lgas.find(z => z.slug === gs);
  if (!g && m[2]) { g = I.lgas.find(z => z.slug === gs + '-' + m[2]); if (g) { gs = g.slug; pg = 1; } }
  if (!g || m[2] === '1') return null;
  const C = await aj(env, 'l/' + gs + '.json'); if (!C) return null;
  const pages = Math.max(1, Math.ceil(C.rows.length / PER)); if (pg > pages) return null;
  const base = '/projects/sydney-strata-' + gs, url = ORIGIN + base + (pg > 1 ? '-' + pg : '') + '/';
  const navp = pages > 1 ? '<nav class="pager" aria-label="Pages">' + ((pg > 1 ? '<a rel="prev" class="pg-step" href="' + base + (pg > 2 ? '-' + (pg - 1) : '') + '/">‹</a> ' : '') + Array.from({ length: pages }, (_, i) => i + 1).filter(i => pages <= 12 || i === 1 || i === pages || Math.abs(i - pg) <= 2).map((i, k, a) => (k && i - a[k - 1] > 1 ? '<span class="pg-gap" aria-hidden="true">…</span> ' : '') + (i === pg ? '<b aria-current="page">' + i + '</b>' : '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>')).join(' ') + (pg < pages ? ' <a rel="next" class="pg-step" href="' + base + '-' + (pg + 1) + '/">›</a>' : '') + (pages > 12 ? ' <details class="pg-all"><summary>All ' + pages + ' pages</summary><p>' + Array.from({ length: pages }, (_, i) => i + 1).map(i => '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>').join(' ') + '</p></details>' : '')) + '</nav>' : '';
  const t = 'Strata buildings in ' + g.name + ', NSW' + (pg > 1 ? ', page ' + pg : '');
  const body = '<h1>' + esc(t) + '</h1><p class="lead">' + num(g.n) + ' strata schemes, ' + num(g.lots) + ' lots; median age ' + g.median_age + ' years.' + (pages > 1 ? ' Page ' + pg + ' of ' + pages + ', by suburb.' : '') + '</p>' + nav + navp +
    '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Building</th><th>Suburb</th><th>Lots</th><th>Registered</th><th>Plan</th></tr></thead><tbody>' + C.rows.slice((pg - 1) * PER, pg * PER).map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + num(r[3]) + '</td><td>' + esc(r[4] || '') + '</td><td>' + esc(r[5]) + '</td></tr>').join('') + '</tbody></table></div>' + navp;
  return { title: t + ' | Kolaboro', desc: num(g.n) + ' strata schemes in ' + g.name + ' from the NSW strata plan register.', canon: url, body, ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: t, url }, crumbs([['Kolaboro', '/'], ['NSW strata', '/projects/sydney-strata/'], [g.name, base + '/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
}
const J200 = (o, st) => new Response(JSON.stringify(o, null, 1), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=' + (st ? 60 : 3600) } });
export async function auApi(env, u) {
  const p = u.pathname.replace(/^\/api\/v1\/nsw-strata\/?/, '');
  if (p === 'search') {
    const S = await aj(env, 'search.json'); if (!S) return J200({ error: 'not loaded' }, 503);
    const terms = String(u.searchParams.get('q') || '').toLowerCase().split(/\s+/).filter(t => t.length > 1).slice(0, 6); if (!terms.length) return J200({ error: 'q needs 2 or more letters' }, 400);
    const out = []; for (const r of S.rows) { const h = (r[1] + ' ' + r[2] + ' ' + r[5]).toLowerCase(); if (terms.every(t => h.includes(t))) { out.push(r); if (out.length >= 50) break; } }
    return J200({ total: out.length, results: out.map(r => ({ slug: r[0], name: r[1], lga: r[2], lots: r[3], registered: r[4], plan: r[5], url: ORIGIN + '/projects/' + r[0] + '/' })) });
  }
  if (/^[a-z0-9-]{1,90}$/.test(p)) { const x = await auGet(env, p); return x ? J200({ slug: p, url: ORIGIN + '/projects/' + p + '/', record: x, source: SRC, license: 'CC BY 4.0 (compilation)' }) : J200({ error: 'not found' }, 404); }
  return J200({ error: 'not found' }, 404);
}
export const TOOLS7 = [{ name: 'nsw_strata', title: 'NSW strata scheme record', description: 'Search about 61,000 strata schemes (3+ lots) in New South Wales by address, suburb, council or plan number (e.g. SP62976), or read one by slug: lots, registration date, site area and coordinates.', inputSchema: { type: 'object', additionalProperties: false, properties: { q: { type: 'string', minLength: 2, maxLength: 80 }, slug: { type: 'string', pattern: '^[a-z0-9-]{1,90}$' } } }, annotations: { title: 'NSW strata scheme record', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }];
export async function mcpTool7(env, name, a) {
  if (name !== 'nsw_strata') return null;
  if (a.slug) { const x = await auGet(env, a.slug); return x ? { body: { slug: a.slug, url: ORIGIN + '/projects/' + a.slug + '/', record: x }, source: 'NSW Spatial Services via Kolaboro' } : { status: 404, body: { error: 'not found' }, source: 'NSW Spatial Services via Kolaboro' }; }
  if (!a.q) return { err: 'give q or slug' };
  const r = await auApi(env, new URL(ORIGIN + '/api/v1/nsw-strata/search?q=' + encodeURIComponent(a.q)));
  return { body: await r.json(), source: 'NSW Spatial Services via Kolaboro' };
}
