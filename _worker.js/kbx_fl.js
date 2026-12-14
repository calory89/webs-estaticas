// p55 (6 Dec 2026): Florida condominium register pages from data/fl/ (open/fl-build.py), read from Florida DBPR public records extracts.
// /projects/<slug>/ (condo record), /projects/florida-condos/ (overview), /projects/florida-condos-<county>[-N]/ (200 a page), /api/v1/florida-condos/<slug>|search
// Only register facts. Kolaboro does not rate buildings or collect reviews; the review wording answers what buyers search, from the register.
const ORIGIN = 'https://kolaboro.com';
const NB = 128;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const num = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const usd = n => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fnv = t => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };
const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const J = new Map();
async function aj(env, path) {
  let p = J.get(path);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/fl/' + path)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(path, p); while (J.size > 8) J.delete(J.keys().next().value); }
  const v = await p; if (v == null && J.get(path) === p) J.delete(path);
  return v;
}
export async function flGet(env, slug) {
  if (!env || !env.ASSETS || !/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const b = await aj(env, String(fnv(slug) % NB).padStart(3, '0') + '.json');
  return b && b.d ? b.d[slug] || null : null;
}
const SRC = 'https://www2.myfloridalicense.com/condos-timeshares-mobile-homes/public-records/';
const nav = '<nav class="kchips" aria-label="Related pages"><a href="/projects/florida-condos/">Florida condos home</a><a href="/m/miami/">Miami market</a><a href="/check/">Check a project before you pay</a><a href="/projects/florida-condos-milestone/">Turning 30 by year</a><a href="/compare/registers/">Compare buildings</a></nav>';
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: ORIGIN + it[1] })) });

export async function flPage(env, x, slug) {
  const url = ORIGIN + '/projects/' + slug + '/', nm = esc(x.n), cty = x.city ? esc(x.city) + ', ' : '';
  const y30 = x.rec ? +x.rec.slice(0, 4) + 30 : null, dl = x.ss === 'Delinquent';
  const lastPay = x.ph && x.ph.length ? x.ph[x.ph.length - 1] : null;
  const owed = x.ph ? x.ph.reduce((a, r) => a + (r[3] || 0), 0) : 0;
  const noun = { coop: 'cooperative', timeshare: 'timeshare project' }[x.t] || 'condominium', assoc = x.t === 'timeshare' ? 'managing entity' : 'association';
  const quick = nm + ' is a ' + noun + (x.u ? ' of ' + num(x.u) + ' units' : '') + (x.wk ? ' (' + num(x.wk) + ' timeshare weeks)' : '') + (x.addr ? ' at ' + esc(x.addr) : '') + ' in ' + esc(x.county) + ' County, Florida. ' +
    (x.rec ? (x.t === 'coop' ? 'It was incorporated on ' : x.t === 'timeshare' ? 'It was approved on ' : 'Its declaration was recorded on ') + fd(x.rec) + ', ' + x.age + ' years ago. ' : '') + 'The state register lists it as ' + esc((x.ps || '').toLowerCase()) + (x.ss ? ', ' + esc(x.ss.toLowerCase()) : '') + '.' +
    (dl ? ' Delinquent means the ' + assoc + ' owes the state its annual fees.' : '');
  const row = (k, v) => v ? '<tr><th>' + k + '</th><td>' + v + '</td></tr>' : '';
  const facts = '<table class="kfacts"><tbody>' + row('Register project number', esc(x.id)) + row('File number', esc(x.fn)) + row('Address', esc(x.addr)) + row('County', esc(x.county)) + row('Units', x.u ? num(x.u) : '') +
    row(x.t === 'coop' ? 'Incorporated' : x.t === 'timeshare' ? 'Approved' : 'Declaration recorded', x.rec ? fd(x.rec) + ' (' + x.age + ' years ago)' : '') + row('Register status', esc([x.ps, x.ss].filter(Boolean).join(', '))) + row('Association', esc(x.me)) + row('Conversion', x.conv ? 'Converted to a condominium from another use (listed in the state\'s conversion file)' : '') + '</tbody></table>';
  const fees = x.ph && x.ph.length ? '<h2>State fees paid by the ' + assoc + '</h2><p>Florida ' + noun + (x.t === 'timeshare' ? 's pay' : ' associations pay') + ' the state an annual fee. What the register shows for ' + nm + ':</p><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Year</th><th>Billed</th><th>Paid</th><th>Still due</th></tr></thead><tbody>' +
    x.ph.slice().reverse().map(r => '<tr><td>' + r[0] + '</td><td>' + usd(r[1]) + '</td><td>' + usd(r[2]) + '</td><td>' + (r[3] ? '<b>' + usd(r[3]) + '</b>' : '$0') + '</td></tr>').join('') + '</tbody></table></div>' +
    (owed ? '<p>The register shows <b>' + usd(owed) + '</b> still due across these years. Ask the association why before you buy.</p>' : '<p>No fees outstanding in these years.</p>') : '';
  const mil = y30 && x.t !== 'timeshare' ? '<h2>Milestone inspection and reserves</h2><p>Florida law requires a milestone structural inspection of condominium buildings with three or more habitable storeys by 31 December of the year the building turns 30, counted from its certificate of occupancy, and every 10 years after; local building officials can require it sooner. The register gives the declaration date, not the certificate of occupancy: counted from it, ' + nm + ' ' + (y30 <= 2026 ? 'passed 30 in ' + y30 : 'reaches 30 in ' + y30) + '. Associations of buildings that tall must also have a structural integrity reserve study (SIRS) and fund the reserves it sets.</p><p>Before you buy, ask the association for: the milestone inspection report (phase one and, if needed, phase two), the latest SIRS, the budget with reserves, any special assessment approved or planned, and the insurance policy.</p>' : '';
  let near = '';
  try { const C = await aj(env, 'c/' + slugify(x.county) + '.json'); if (C && C.rows && x.city) { const L = C.rows.filter(r => r[2] === x.city && r[0] !== slug).slice(0, 12); if (L.length) near = '<h2>Other condominiums in ' + esc(x.city) + ' on the register</h2><ul>' + L.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>' + (r[3] ? ', ' + num(r[3]) + ' units' : '') + (r[4] ? ', recorded ' + esc(r[4]) : '') + (r[5] === 'Delinquent' ? ' (delinquent)' : '') + '</li>').join('') + '</ul><p><a href="/projects/florida-condos-' + slugify(x.county) + '/">All condominiums in ' + esc(x.county) + ' County</a></p>'; } } catch (e) {}
  const QA = [
    ['What do reviews of ' + x.n + ' say?', 'Owner reviews and forum threads on ' + nm + ' talk about the building, the management and the neighbours; Kolaboro does not collect them or rate the building. What reviews rarely show is the state record: ' + (x.u ? num(x.u) + ' units, ' : '') + (x.rec ? 'declaration recorded in ' + x.rec.slice(0, 4) + ', ' : '') + 'register status ' + esc([x.ps, x.ss].filter(Boolean).join(', ').toLowerCase()) + '.'],
    ['Is ' + x.n + ' up to date with its state fees?', dl ? 'No. The register lists the association as delinquent' + (owed ? ', with ' + usd(owed) + ' still due' : '') + '.' : lastPay ? 'Yes for ' + lastPay[0] + ': ' + usd(lastPay[1]) + ' billed and ' + usd(lastPay[2]) + ' paid.' : 'The register shows no recent fee bills.'],
    ['When is the milestone inspection of ' + x.n + ' due?', y30 ? 'If the building has three or more habitable storeys, by 31 December of the year it turns 30 counted from the certificate of occupancy, then every 10 years. From the declaration date that is ' + y30 + '. Ask the association for the report.' : 'The register gives no date to count from.'],
    ['Who runs ' + x.n + '?', x.me ? esc(x.me) + ', the association named on the state register.' : 'The register names no managing entity.']
  ];
  const faqH = '<section class="kfaq"><h2>' + nm + ' reviews and questions buyers ask</h2>' + QA.map(q => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + '</p>').join('') + '</section>';
  const src = '<h2>Sources</h2><ol class="ksrc"><li><a href="' + SRC + '" rel="nofollow noopener">Florida DBPR, Division of Florida Condominiums, Timeshares and Mobile Homes: public records extracts</a> (condominium register and payment history), read ' + fd(x.rd) + '</li></ol><p class="k-small">Kolaboro copies these facts with their source and does not rate this building. Associations and owners can <a href="/corrections/">send a correction</a>. JSON: <a href="/api/v1/florida-condos/' + esc(slug) + '">/api/v1/florida-condos/' + esc(slug) + '</a></p>';
  const body = '<article class="kprj kprj-rg"><h1>' + nm + '</h1><p class="lead">' + quick + '</p>' + nav + facts + fees + mil + faqH + near + src + '</article>';
  const title = String(x.n).slice(0, 38) + (x.t === 'timeshare' ? ' review: Florida timeshare record' : x.t === 'coop' ? ' review: Florida co-op record' : ' review: Florida condo record') + ' | Kolaboro';
  const desc = strip(quick).slice(0, 155);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ApartmentComplex', '@id': url + '#place', name: x.n, url, ...(x.id ? { identifier: { '@type': 'PropertyValue', propertyID: 'Florida DBPR condominium project number', value: x.id } } : {}), ...(x.rd ? { dateModified: x.rd } : {}), address: { '@type': 'PostalAddress', streetAddress: x.addr, addressLocality: x.city, addressRegion: 'FL', addressCountry: 'US' }, ...(x.u ? { numberOfAccommodationUnits: x.u } : {}), isBasedOn: SRC },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) },
    crumbs([['Kolaboro', '/'], ['Florida condos', '/projects/florida-condos/'], [x.county + ' County', '/projects/florida-condos-' + slugify(x.county) + '/'], [x.n, '/projects/' + slug + '/']])] };
  return { title, desc, canon: url, body, ld, lastmod: x.rd, alt: () => url, enOnly: true };
}

const PER = 200;
export async function flIndex(env, key) {
  const I = await aj(env, 'index.json'); if (!I) return null;
  if (key === 'florida-condos') {
    const url = ORIGIN + '/projects/florida-condos/';
    const body = '<h1>Florida condominiums on the state register</h1><p class="lead">' + num(I.count) + ' condominiums with ' + num(I.units) + ' units, read from the Florida DBPR public records on ' + fd(I.updated) + '. Each has its own page: units, declaration date, register status, the association, and the state fees it paid year by year. ' + num(I.over30) + ' have declarations recorded 30 or more years ago, the age at which Florida requires a milestone inspection of buildings with three or more habitable storeys. ' + num(I.delinquent) + ' associations are listed as delinquent with their state fees.</p>' + nav +
      '<h2>By county</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>County</th><th>Condominiums</th><th>Units</th><th>Declarations 30+ years old</th><th>Delinquent</th><th>Recorded since 2020</th></tr></thead><tbody>' +
      I.counties.map(c => '<tr><td><a href="/projects/florida-condos-' + c.slug + '/">' + esc(c.name) + '</a></td><td>' + num(c.n) + '</td><td>' + num(c.units) + '</td><td>' + num(c.over30) + '</td><td>' + num(c.delinquent) + '</td><td>' + num(c.new_since_2020) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<h2>By decade of declaration</h2><ul>' + Object.entries(I.by_decade).map(([d, n]) => '<li>' + esc(d) + ': ' + num(n) + '</li>').join('') + '</ul>' +
      '<p class="k-small">Source: <a href="' + SRC + '" rel="nofollow noopener">' + esc(I.source) + '</a>. Kolaboro does not rate buildings. Data: <a href="/data/fl/index.json">index.json</a>.</p>';
    return { title: 'Florida condominiums: state register records | Kolaboro', desc: num(I.count) + ' Florida condominiums from the state register: units, declaration date, status, association and state fees paid.', canon: url, body,
      ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Dataset', name: 'Florida condominium register (Kolaboro)', url, isBasedOn: SRC, license: 'https://creativecommons.org/licenses/by/4.0/', dateModified: I.updated }, crumbs([['Kolaboro', '/'], ['Florida condos', '/projects/florida-condos/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
  }
  const m = /^florida-condos-([a-z0-9-]+?)(?:-(\d{1,3}))?$/.exec(key); if (!m) return null;
  let cs = m[1], pg = m[2] ? +m[2] : 1, c = I.counties.find(z => z.slug === cs);
  if (!c && m[2]) { c = I.counties.find(z => z.slug === cs + '-' + m[2]); if (c) { cs = c.slug; pg = 1; } }
  if (!c || (m[2] === '1')) return null;
  const C = await aj(env, 'c/' + cs + '.json'); if (!C) return null;
  const pages = Math.max(1, Math.ceil(C.rows.length / PER)); if (pg > pages) return null;
  const base = '/projects/florida-condos-' + cs, url = ORIGIN + base + (pg > 1 ? '-' + pg : '') + '/';
  const navp = pages > 1 ? '<nav class="pager" aria-label="Pages">' + ((pg > 1 ? '<a rel="prev" class="pg-step" href="' + base + (pg > 2 ? '-' + (pg - 1) : '') + '/">‹</a> ' : '') + Array.from({ length: pages }, (_, i) => i + 1).filter(i => pages <= 12 || i === 1 || i === pages || Math.abs(i - pg) <= 2).map((i, k, a) => (k && i - a[k - 1] > 1 ? '<span class="pg-gap" aria-hidden="true">…</span> ' : '') + (i === pg ? '<b aria-current="page">' + i + '</b>' : '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>')).join(' ') + (pg < pages ? ' <a rel="next" class="pg-step" href="' + base + '-' + (pg + 1) + '/">›</a>' : '') + (pages > 12 ? ' <details class="pg-all"><summary>All ' + pages + ' pages</summary><p>' + Array.from({ length: pages }, (_, i) => i + 1).map(i => '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>').join(' ') + '</p></details>' : '')) + '</nav>' : '';
  const t = 'Condominiums in ' + c.name + ' County, Florida' + (pg > 1 ? ', page ' + pg : '');
  const body = '<h1>' + esc(t) + '</h1><p class="lead">' + num(c.n) + ' condominiums with ' + num(c.units) + ' units on the state register; ' + num(c.over30) + ' with declarations 30 or more years old; ' + num(c.delinquent) + ' associations delinquent with state fees.' + (pages > 1 ? ' Page ' + pg + ' of ' + pages + ', by city.' : '') + '</p>' + nav + navp +
    '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Condominium</th><th>City</th><th>Units</th><th>Recorded</th><th>Status</th></tr></thead><tbody>' + C.rows.slice((pg - 1) * PER, pg * PER).map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + (r[3] ? num(r[3]) : '') + '</td><td>' + esc(r[4] || '') + '</td><td>' + esc(r[5] || '') + '</td></tr>').join('') + '</tbody></table></div>' + navp;
  return { title: t + ' | Kolaboro', desc: num(c.n) + ' condominiums in ' + c.name + ' County from the Florida state register, with units, declaration year and fee status.', canon: url, body,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: t, url }, crumbs([['Kolaboro', '/'], ['Florida condos', '/projects/florida-condos/'], [c.name + ' County', base + '/']])] }, lastmod: I.updated, alt: () => url, enOnly: true };
}
const J200 = (o, st) => new Response(JSON.stringify(o, null, 1), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=' + (st ? 60 : 3600) } });
export async function flApi(env, u) {
  const p = u.pathname.replace(/^\/api\/v1\/florida-condos\/?/, '');
  if (p === 'search') {
    const S = await aj(env, 'search.json'); if (!S) return J200({ error: 'not loaded' }, 503);
    const terms = String(u.searchParams.get('q') || '').toLowerCase().split(/\s+/).filter(t => t.length > 1).slice(0, 6); if (!terms.length) return J200({ error: 'q needs 2 or more letters' }, 400);
    const out = []; for (const r of S.rows) { const h = (r[1] + ' ' + r[2] + ' ' + r[3]).toLowerCase(); if (terms.every(t => h.includes(t))) { out.push(r); if (out.length >= 50) break; } }
    return J200({ total: out.length, results: out.map(r => ({ slug: r[0], name: r[1], city: r[2], county: r[3], units: r[4], recorded: r[5], status: r[6], url: ORIGIN + '/projects/' + r[0] + '/' })) });
  }
  if (/^[a-z0-9-]{1,90}$/.test(p)) { const x = await flGet(env, p); return x ? J200({ slug: p, url: ORIGIN + '/projects/' + p + '/', record: x, source: SRC, license: 'CC BY 4.0 (compilation)' }) : J200({ error: 'not found' }, 404); }
  return J200({ error: 'not found' }, 404);
}
export const TOOLS5 = [{ name: 'florida_condo', title: 'Florida condominium record', description: 'Search the Florida state condominium register (about 28,000 condominiums) by name, city or county, or read one record by slug: units, declaration date, register status (delinquent with state fees or not), association, and fees paid year by year.', inputSchema: { type: 'object', additionalProperties: false, properties: { q: { type: 'string', minLength: 2, maxLength: 80 }, slug: { type: 'string', pattern: '^[a-z0-9-]{1,90}$' } } }, annotations: { title: 'Florida condominium record', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }];
export async function mcpTool5(env, name, a) {
  if (name !== 'florida_condo') return null;
  if (a.slug) { const x = await flGet(env, a.slug); return x ? { body: { slug: a.slug, url: ORIGIN + '/projects/' + a.slug + '/', record: x }, source: 'Florida DBPR via Kolaboro' } : { status: 404, body: { error: 'not found' }, source: 'Florida DBPR via Kolaboro' }; }
  if (!a.q) return { err: 'give q or slug' };
  const r = await flApi(env, new URL(ORIGIN + '/api/v1/florida-condos/search?q=' + encodeURIComponent(a.q)));
  return { body: await r.json(), source: 'Florida DBPR via Kolaboro' };
}
