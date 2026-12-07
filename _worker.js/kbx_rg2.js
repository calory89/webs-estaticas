// p51 (4 Dec 2026): what the registry store adds up to. Built on /data/rg/ (kbx_rg.js) and the derived files from /open/rg-build2.py:
// devs.json (developer delivery track records), areas.json (district base rates), search.json, feed.json, index.json by_year.
// Pages:  /projects/registry-developers/, /projects/registry-dev-<slug>/, /projects/registry-areas/, /projects/registry-area-<slug>/,
//         /projects/registry-abandoned/, /projects/registry-risk/, /projects/registry-search/
// API:    /api/v1/registry/search?q=, /developer/<slug>, /area/<slug>, /risk?developer=&area=, /badge/<slug>.svg, /feed.xml
// MCP:    search_registry, registry_project, developer_track_record, delivery_delay_risk (kbx_e.js TOOLS4)
// "Late" always means: completion certificate dated 1 month or more after the possession date in the sale and purchase agreement,
// as last amended on the register. Counts only; the risk estimate is the register's own rates, shrunk toward the wider rate when the sample is small.
const ORIGIN = 'https://kolaboro.com';
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const num = n => Number(n || 0).toLocaleString('en-US');
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : 'n/a';
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const K = 8;   // prior weight, in projects, for the shrinkage in risk()
const J = new Map();
async function aj(env, path) {
  let p = J.get(path);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/rg/' + path)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(path, p); while (J.size > 6) J.delete(J.keys().next().value); }
  const v = await p; if (v == null && J.get(path) === p) J.delete(path);   // p53: do not keep a failed read
  return v;
}
const fnv = t => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };
async function devFull(env, slug) { const b = await aj(env, 'dv/' + String(fnv(slug) % 32).padStart(2, '0') + '.json'); return b && b.d ? b.d[slug] || null : null; }   // p53: full record with projects
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: ORIGIN + it[1] })) });
const LATE = 'Late here means the completion certificate is dated a month or more after the possession date in the sale and purchase agreement, as last amended on the register.';
const gapTxt = g => g == null ? '' : g >= 1 ? g + ' mo after' : g <= -1 ? (-g) + ' mo before' : 'on time';
const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
// p52: buyer questions answered from the register; no review collection, no ratings, no Review markup
function faq(head, QA, url) {
  return [ '<section class="kfaq"><h2>' + esc(head) + '</h2>' + QA.map(q => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + '</p>').join('') + '</section>',
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) } ];
}
function page(key, title, desc, body, graph, h1) {
  const url = ORIGIN + '/projects/' + key + '/';
  return { title: title + ' | Kolaboro', desc, canon: url, body: '<h1>' + esc(h1 || title) + '</h1>' + body, ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url, name: title, url }].concat(graph || []) }, lastmod: '2026-12-03', alt: () => url, enOnly: true };
}
const nav = '<nav class="kchips" aria-label="Registry pages"><a href="/projects/registry/">Registry home</a><a href="/projects/registry-search/">Search</a><a href="/projects/registry-developers/">Developers</a><a href="/projects/registry-compare/">Compare developers</a><a href="/compare/registers/">Compare projects</a><a href="/projects/registry-flags/">Flags</a><a href="/projects/registry-lad/">Late compensation</a><a href="/projects/registry-areas/">Districts</a><a href="/projects/registry-risk/">Delay risk</a><a href="/projects/registry-abandoned/">Abandoned</a></nav>';

// ---------- risk model ----------
function findDev(D, q) {
  if (!q) return null; const s = slugify(q).replace(/-?sdn-?bhd$|-?berhad$|-?bhd$/, '');
  if (D.d[s]) return D.d[s];
  const ql = String(q).toLowerCase(); let best = null;
  for (const v of Object.values(D.d)) if (v.name.toLowerCase().includes(ql) && (!best || v.both > best.both)) best = v;
  return best;
}
function findArea(A, q) {
  if (!q) return null; const s = slugify(q); if (A.d[s]) return A.d[s];
  const ql = String(q).toLowerCase(); let best = null;
  for (const v of Object.values(A.d)) if (v.name.toLowerCase().includes(ql) && (!best || v.both > best.both)) best = v;
  return best;
}
export async function risk(env, dq, aq) {
  const [I, D, A] = await Promise.all([aj(env, 'index.json'), dq ? aj(env, 'devs.json') : null, aq ? aj(env, 'areas.json') : null]);
  if (!I || !I.national) return { error: 'registry not loaded' };
  const N = I.national, pn = N.late / N.both, pn12 = N.late12 / N.both;
  const a = A && findArea(A, aq), d = D && findDev(D, dq);
  const pa = a ? (a.late + K * pn) / (a.both + K) : pn, pa12 = a ? (a.late12 + K * pn12) / (a.both + K) : pn12;
  const p = d ? (d.late + K * pa) / (d.both + K) : pa, p12 = d ? (d.late12 + K * pa12) / (d.both + K) : pa12;
  const r3 = x => Math.round(x * 1000) / 1000;
  return {
    estimate: { late_1_month_or_more: r3(p), late_12_months_or_more: r3(p12) },
    basis: {
      national: { projects_with_both_dates: N.both, late: N.late, late12: N.late12, rate: r3(pn) },
      area: a ? { name: a.name, slug: a.slug, projects_with_both_dates: a.both, late: a.late, late12: a.late12, rate: a.both ? r3(a.late / a.both) : null, url: ORIGIN + '/projects/registry-area-' + a.slug + '/' } : (aq ? 'not found' : null),
      developer: d ? { name: d.name, slug: d.slug, projects_with_both_dates: d.both, late: d.late, late12: d.late12, abandoned: d.abandoned, rate: d.both ? r3(d.late / d.both) : null, url: ORIGIN + '/projects/registry-dev-' + d.slug + '/' } : (dq ? 'not found' : null)
    },
    method: 'Share of past projects on the register whose completion certificate came 1+ (or 12+) months after the possession date in the sale agreement. The developer rate is shrunk toward the district rate, and the district rate toward the national rate, with a weight of ' + K + ' projects, so a developer with few projects is not judged on one or two. A base rate from history, not a prediction for one project.',
    source: I.source, read: I.updated, license: 'CC BY 4.0'
  };
}

// ---------- search ----------
export async function search(env, q, status, limit) {
  const S = await aj(env, 'search.json'); if (!S) return { error: 'registry not loaded' };
  const terms = String(q || '').toLowerCase().split(/\s+/).filter(t => t.length > 1).slice(0, 6); if (!terms.length) return { error: 'q needs 2 or more letters' };
  const out = [];
  for (const r of S.rows) {
    if (status && r[4] !== status) continue;
    const hay = (r[1] + ' ' + r[2].replace(/-/g, ' ') + ' ' + r[3]).toLowerCase();
    if (terms.every(t => hay.includes(t))) { out.push(r); if (out.length >= 400) break; }
  }
  const lim = Math.max(1, Math.min(50, limit | 0 || 20));
  const first = terms[0]; out.sort((x, y) => (y[1].toLowerCase().startsWith(first) - x[1].toLowerCase().startsWith(first)) || (y[5] || '').localeCompare(x[5] || ''));
  return { q, total: out.length, results: out.slice(0, lim).map(r => ({ slug: r[0], name: r[1], developer: r[2] || null, area: r[3], status: r[4], certificate_year: r[5] || null, url: ORIGIN + '/projects/' + r[0] + '/', api: ORIGIN + '/api/v1/registry/' + r[0] })) };
}

// ---------- pages ----------
function bars(by) {
  const ys = Object.keys(by).filter(y => +y >= 2015 && +y <= 2026), W = 640, H = 170, bw = Math.floor((W - 40) / ys.length) - 6, mx = Math.max(...ys.map(y => by[y].n), 1);
  return '<figure><svg viewBox="0 0 ' + W + ' ' + (H + 40) + '" role="img" aria-label="Completion certificates per year and share late" style="max-width:100%;height:auto">' + ys.map((y, i) => {
    const v = by[y], h = Math.round((H - 20) * v.n / mx), x = 30 + i * (bw + 6), lh = v.both ? Math.round(h * v.late / v.both) : 0;
    return '<rect x="' + x + '" y="' + (H - h) + '" width="' + bw + '" height="' + h + '" fill="#cfd8e3"/><rect x="' + x + '" y="' + (H - lh) + '" width="' + bw + '" height="' + lh + '" fill="#c2410c"/><text x="' + (x + bw / 2) + '" y="' + (H + 14) + '" font-size="11" text-anchor="middle">' + y + '</text><text x="' + (x + bw / 2) + '" y="' + (H - h - 4) + '" font-size="10" text-anchor="middle">' + pct(v.late, v.both) + '</text>';
  }).join('') + '</svg><figcaption class="k-small">Projects by year of completion certificate (grey); the orange part and the label are the share late. ' + LATE + '</figcaption></figure>';
}
export function indexExtras(I) {
  const py = I.by_year ? Object.entries(I.by_year).filter(([y, v]) => +y >= 2013 && +y <= 2026 && v.median_price_m2_myr) : [];
  const ag = I.agreements;
  return (I.by_year ? '<h2>Year by year</h2>' + bars(I.by_year) : '') +
    (py.length ? '<h2>Launch price per m² by completion year</h2><table class="kfacts"><thead><tr><th>Certificate year</th><th>Projects</th><th>Median listed price per m²</th></tr></thead><tbody>' + py.map(([y, v]) => '<tr><td>' + y + '</td><td>' + num(v.n) + '</td><td>RM ' + num(v.median_price_m2_myr) + '</td></tr>').join('') + '</tbody></table><p class="k-small">Lowest listed price filed for the permit divided by the built-up area on the register, per project; median across projects certified that year. Launch prices, not resale prices.</p>' : '') +
    (ag ? '<h2>What the agreements say</h2><ul><li>Construction period in the sale agreement: ' + Object.entries(ag.construction_period_months).map(([m, n]) => num(n) + ' projects at ' + m + ' months').join(', ') + '.</li><li>Possession date amended on the register: ' + num(ag.possession_date_amended) + ' projects; an extension approved by the ministry: ' + num(ag.extension_approved) + '.</li><li>Developers the register lists as wound up: ' + ag.developers_wound_up + '; with a recorded offence flag: ' + ag.developers_with_offence_flag + ' (<a href="/projects/registry-flags/">list</a>).</li><li>Projects with coordinates on the register: ' + num(ag.with_coordinates) + ' (<a href="/data/rg/geo.geojson">GeoJSON</a>).</li></ul>' : '') + '<h2>Tools on this data</h2>' + nav;
}
function devRow(v) { return '<tr><td><a href="/projects/registry-dev-' + esc(v.slug) + '/">' + esc(v.name) + '</a></td><td>' + v.both + '</td><td>' + (v.both - v.late) + ' (' + pct(v.both - v.late, v.both) + ')</td><td>' + v.late12 + '</td><td>' + (v.median_gap == null ? '' : v.median_gap) + '</td><td>' + v.abandoned + '</td></tr>'; }
const DEVH = '<thead><tr><th>Developer</th><th>Projects with both dates</th><th>Certificate by the agreed date</th><th>A year or more after</th><th>Median gap (months)</th><th>Abandoned</th></tr></thead>';

async function developers(env) {
  const D = await aj(env, 'devs.json'); if (!D) return null;
  const all = Object.values(D.d), big = all.filter(v => v.both >= 8);
  const onTime = big.slice().sort((a, b) => (a.late / a.both - b.late / b.both) || b.both - a.both).slice(0, 50);
  const late = big.slice().sort((a, b) => (b.late / b.both - a.late / a.both) || b.both - a.both).slice(0, 50);
  const ab = all.filter(v => v.abandoned).sort((a, b) => b.abandoned - a.abandoned || a.name.localeCompare(b.name)).slice(0, 30);
  const body = '<p class="lead">' + num(D.count) + ' developers on Malaysia\'s housing register, each with a delivery record counted project by project. Ranked only among the ' + big.length + ' with at least 8 completed projects carrying both dates. ' + esc(D.late_rule) + '.</p>' + nav +
    '<h2>Most often on time</h2><table class="kfacts">' + DEVH + '<tbody>' + onTime.map(devRow).join('') + '</tbody></table>' +
    '<h2>Most often late</h2><table class="kfacts">' + DEVH + '<tbody>' + late.map(devRow).join('') + '</tbody></table>' +
    (ab.length ? '<h2>Developers with abandoned projects</h2><table class="kfacts">' + DEVH + '<tbody>' + ab.map(devRow).join('') + '</tbody></table>' : '') +
    '<p class="k-small">A record is what the register shows, not a judgement of a company. Developers can <a href="/corrections/">send a correction</a>. Data: <a href="/data/rg/devs.json">devs.json</a> (CC BY 4.0).</p>';
  return page('registry-developers', 'Malaysian developer reviews: who delivers on time', 'Which Malaysian developers delivered by the date in the sale agreement, counted from ' + num(D.count) + ' developers on the KPKT register.', body,
    [{ '@type': 'ItemList', name: 'Developers most often on time', itemListElement: onTime.slice(0, 20).map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/projects/registry-dev-' + v.slug + '/', name: v.name })) }, crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Developers', '/projects/registry-developers/']])]);
}
async function developer(env, slug) {
  const v = await devFull(env, slug); if (!v) return null;
  { const T0 = new Date().toISOString().slice(0, 10), bad = p => p[4] && p[4] > T0; if ((v.projects || []).some(bad)) { const ok = v.projects.filter(p => !bad(p)), yrs = ok.map(p => p[4]).filter(Boolean).map(d => +d.slice(0, 4)); v.projects = ok.concat(v.projects.filter(bad).map(p => { const q = p.slice(); q[6] = 1; return q; })); if (yrs.length) { v.first = Math.min(...yrs); v.last = Math.max(...yrs); } } }   // p61
  const nm = String(v.name).replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, '');
  const badge = '<img src="' + ORIGIN + '/api/v1/registry/badge/dev-' + esc(v.slug) + '.svg" alt="Delivery record on the housing register" width="260" height="20">';
  const quick = esc(nm) + ' has ' + num(v.n) + ' project' + (v.n === 1 ? '' : 's') + ' on Malaysia\'s housing register' + (v.first ? ', with completion certificates from ' + v.first + (v.last !== v.first ? ' to ' + v.last : '') : '') + '. ' +
    (v.both ? 'In ' + (v.both - v.late) + ' of ' + v.both + ' completed projects with both dates (' + pct(v.both - v.late, v.both) + ') the certificate came by the possession date in the sale agreement; in ' + v.late12 + ' it came a year or more after. ' : '') +
    (v.abandoned ? v.abandoned + ' project' + (v.abandoned === 1 ? ' is' : 's are') + ' listed as abandoned. ' : '');
  let body = '<p class="lead">' + quick + '</p>' + nav +
    '<table class="kfacts"><tbody><tr><th>Projects on the register</th><td>' + num(v.n) + '</td></tr><tr><th>Completed / abandoned</th><td>' + v.completed + ' / ' + v.abandoned + '</td></tr><tr><th>Certificate by the agreed date</th><td>' + (v.both ? (v.both - v.late) + ' of ' + v.both : 'n/a') + '</td></tr><tr><th>A year or more after</th><td>' + v.late12 + '</td></tr><tr><th>Median gap</th><td>' + (v.median_gap == null ? 'n/a' : v.median_gap + ' months') + '</td></tr><tr><th>Units</th><td>' + num(v.units) + '</td></tr>' + (v.median_entry_price_myr ? '<tr><th>Median entry price</th><td>RM ' + num(v.median_entry_price_myr) + '</td></tr>' : '') + '<tr><th>Main districts</th><td>' + v.areas.map(a => '<a href="/projects/registry-area-' + slugify(a) + '/">' + esc(a) + '</a>').join('; ') + '</td></tr></tbody></table>' +
    (v.kolaboro ? '<p>Kolaboro profile with current projects and checks: <a href="' + esc(v.kolaboro) + '">' + esc(nm) + '</a>.</p>' : '') +
    '<h2>Projects</h2><table class="kfacts"><thead><tr><th>Project</th><th>District</th><th>Status</th><th>Certificate</th><th>Against the agreed date</th></tr></thead><tbody>' + v.projects.map(p => '<tr><td><a href="/projects/' + esc(p[0]) + '/">' + esc(p[1]) + '</a></td><td>' + esc(p[2] || '') + '</td><td>' + esc(p[3]) + '</td><td>' + (p[4] ? fd(p[4]) + (p[6] ? ' (as written on the register; likely a typing error)' : '') : '') + '</td><td>' + gapTxt(p[5]) + '</td></tr>').join('') + '</tbody></table>' +
    '<h2>Buying from ' + esc(nm) + ' now?</h2><p><a class="btn" href="/projects/registry-risk/?developer=' + encodeURIComponent(v.slug) + '">See the delay base rate</a> <a class="btn" href="/check/">Check a project before you pay</a></p>' +
    '<p class="k-small">' + LATE + ' Embed this record: ' + badge + ' <code>&lt;img src="' + ORIGIN + '/api/v1/registry/badge/dev-' + esc(v.slug) + '.svg"&gt;</code> · JSON: <a href="/api/v1/registry/developer/' + esc(v.slug) + '">/api/v1/registry/developer/' + esc(v.slug) + '</a> · <a href="/corrections/">Send a correction</a></p>';
  const dURL = ORIGIN + '/projects/registry-dev-' + v.slug + '/';
  const [fH, fL] = faq(nm + ' reviews and questions buyers ask', [
    ['What do reviews of ' + nm + ' say?', 'Buyer reviews and forum opinions of a developer like ' + esc(nm) + ' usually cover finishing, defects and after-sales service; Kolaboro does not collect them or rate the company. What the official register adds is the delivery record: ' + (v.both ? (v.both - v.late) + ' of ' + v.both + ' completed projects got their completion certificate by the possession date in the sale agreement, and ' + v.late12 + ' came a year or more after.' : 'no completed project with both dates yet.')],
    ['Does ' + nm + ' deliver on time?', v.both ? 'In ' + pct(v.both - v.late, v.both) + ' of its dated projects on the register, yes. The median gap between the agreed possession date and the certificate is ' + (v.median_gap == null ? 'not known' : v.median_gap + ' months (negative means early)') + '.' : 'The register has no completed project with both dates for this developer.'],
    ['Has ' + nm + ' abandoned any project?', v.abandoned ? 'Yes. ' + v.abandoned + ' project' + (v.abandoned === 1 ? ' is' : 's are') + ' listed as abandoned on the KPKT register; they are in the table above.' : 'None of its projects on the KPKT register is listed as abandoned.'],
    ['Where does this record come from?', 'From Malaysia\'s housing ministry register (KPKT TEDUH), project by project, read on 3 Dec 2026. Each project page links to its register record.']
  ], dURL);
  body = body.replace('<h2>Buying from ', fH + '<h2>Buying from ');
  return page('registry-dev-' + v.slug, nm + ' reviews: delivery track record', quick.slice(0, 155), body,
    [fL, { '@type': 'Organization', name: nm, url: ORIGIN + '/projects/registry-dev-' + v.slug + '/', sameAs: v.kolaboro ? [v.kolaboro] : undefined }, crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Developers', '/projects/registry-developers/'], [nm, '/projects/registry-dev-' + v.slug + '/']])], nm + ': delivery record');
}
async function areasPage(env) {
  const A = await aj(env, 'areas.json'); if (!A) return null;
  const L = Object.values(A.d).sort((a, b) => b.n - a.n);
  const body = '<p class="lead">' + L.length + ' districts on Malaysia\'s housing register, with how often projects there got their completion certificate after the date in the sale agreement, and the median entry price.</p>' + nav +
    '<table class="kfacts"><thead><tr><th>District</th><th>Projects</th><th>Late (1+ month)</th><th>A year or more</th><th>Median gap</th><th>Abandoned</th><th>Median entry price</th><th>Price per m²</th></tr></thead><tbody>' +
    L.map(a => '<tr><td><a href="/projects/registry-area-' + a.slug + '/">' + esc(a.name) + '</a></td><td>' + a.n + '</td><td>' + pct(a.late, a.both) + '</td><td>' + pct(a.late12, a.both) + '</td><td>' + (a.median_gap == null ? '' : a.median_gap) + '</td><td>' + a.abandoned + '</td><td>' + (a.median_entry_price_myr ? 'RM ' + num(a.median_entry_price_myr) : '') + '</td><td>' + (a.median_price_m2_myr ? 'RM ' + num(a.median_price_m2_myr) : '') + '</td></tr>').join('') + '</tbody></table><p class="k-small">' + LATE + ' Data: <a href="/data/rg/areas.json">areas.json</a>.</p>';
  return page('registry-areas', 'Delivery delays by district from the housing register', 'How often housing projects in each Malaysian district were certified after the date in the sale agreement.', body, [crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Districts', '/projects/registry-areas/']])]);
}
async function area(env, slug) {
  const [A, S] = await Promise.all([aj(env, 'areas.json'), aj(env, 'search.json')]); const a = A && A.d[slug]; if (!a || !S) return null;
  const rows = S.rows.filter(r => slugify(r[3]) === slug).sort((x, y) => (y[5] || '').localeCompare(x[5] || '')).slice(0, 400);
  const quick = num(a.n) + ' housing projects in ' + esc(a.name) + ' on the register. ' + (a.both ? pct(a.late, a.both) + ' got their completion certificate a month or more after the agreed possession date; ' + pct(a.late12, a.both) + ' a year or more after. ' : '') + (a.median_entry_price_myr ? 'Median entry price RM ' + num(a.median_entry_price_myr) + '.' : '') + (a.median_price_m2_myr ? ' Median listed price per m²: RM ' + num(a.median_price_m2_myr) + '.' : '');
  const body = '<p class="lead">' + quick + '</p>' + nav + '<p><a class="btn" href="/projects/registry-risk/?area=' + slug + '">Delay base rate for a developer here</a></p>' +
    '<table class="kfacts"><thead><tr><th>Project</th><th>Developer</th><th>Status</th><th>Year</th></tr></thead><tbody>' + rows.map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + (r[2] ? '<a href="/projects/registry-dev-' + esc(r[2]) + '/">' + esc(r[2].replace(/-/g, ' ')) + '</a>' : '') + '</td><td>' + esc(r[4]) + '</td><td>' + esc(r[5]) + '</td></tr>').join('') + '</tbody></table><p class="k-small">' + LATE + ' JSON: <a href="/api/v1/registry/area/' + slug + '">/api/v1/registry/area/' + slug + '</a></p>';
  const tops = Object.entries(rows.reduce((o, r) => (r[2] && (o[r[2]] = (o[r[2]] || 0) + 1), o), {})).sort((p, q) => q[1] - p[1]).slice(0, 5);
  const [fH, fL] = faq('New homes in ' + a.name + ': reviews and questions buyers ask', [
    ['Are new housing projects in ' + a.name + ' delivered on time?', a.both ? 'Of ' + a.both + ' completed projects with both dates on the register, ' + (a.both - a.late) + ' (' + pct(a.both - a.late, a.both) + ') got their completion certificate by the possession date in the sale agreement; ' + a.late12 + ' came a year or more late.' : 'The register has no completed project with both dates here.'],
    ['Which developers build most in ' + a.name + '?', tops.length ? tops.map(t => '<a href="/projects/registry-dev-' + esc(t[0]) + '/">' + esc(t[0].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())) + '</a> (' + t[1] + ')').join(', ') + '. Each link opens that developer\'s delivery record, the part that buyer reviews rarely cover.' : 'The register names no developer here.'],
    ['What do new homes in ' + a.name + ' cost?', a.median_entry_price_myr ? 'The median lowest listed price across projects on the register is RM ' + num(a.median_entry_price_myr) + '. Prices are the developer\'s listed range at launch, not resale prices.' : 'The register lists no prices here.'],
    ['Have any projects in ' + a.name + ' been abandoned?', a.abandoned ? a.abandoned + ' project' + (a.abandoned === 1 ? ' is' : 's are') + ' listed as abandoned. See <a href="/projects/registry-abandoned/">the abandoned list</a>.' : 'None on the KPKT register.']
  ], ORIGIN + '/projects/registry-area-' + slug + '/');
  return page('registry-area-' + slug, 'New homes in ' + a.name + ': developer reviews and delays', quick.slice(0, 155), body.replace('<table class="kfacts">', fH + '<h2>Projects</h2><table class="kfacts">'), [fL, { '@type': 'Place', name: a.name }, crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Districts', '/projects/registry-areas/'], [a.name, '/projects/registry-area-' + slug + '/']])]);
}
async function abandoned(env) {
  const F = await aj(env, 'feed.json'); if (!F) return null;
  const body = '<p class="lead">' + F.abandoned.length + ' housing projects the Malaysian housing ministry register lists as abandoned (terbengkalai), each with its own page and register link.</p>' + nav +
    '<table class="kfacts"><thead><tr><th>Project</th><th>Developer</th><th>District</th><th>Units</th></tr></thead><tbody>' + F.abandoned.map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + esc(r[3] || '') + '</td><td>' + (r[4] || '') + '</td></tr>').join('') + '</tbody></table><p class="k-small">Feed: <a href="/api/v1/registry/feed.xml">Atom</a> · Source: KPKT TEDUH, read ' + fd(F.updated) + '.</p>';
  return page('registry-abandoned', 'Abandoned housing projects in Malaysia, from the register', F.abandoned.length + ' housing projects listed as abandoned on the KPKT register, with developer, district and units.', body, [crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Abandoned', '/projects/registry-abandoned/']])]);
}
const FORM_JS = (kind) => '<script>(function(){var f=document.getElementById("rgform"),o=document.getElementById("rgout"),p=new URLSearchParams(location.search);[].forEach.call(f.elements,function(e){if(e.name&&p.get(e.name))e.value=p.get(e.name)});function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}function go(ev){if(ev)ev.preventDefault();var q=new URLSearchParams(new FormData(f));history.replaceState(null,"","?"+q);o.textContent="Reading the register\\u2026";fetch("/api/v1/registry/' + kind + '?"+q).then(function(r){return r.json()}).then(function(j){o.innerHTML=R(j)}).catch(function(){o.textContent="Could not read the data. Try again."})}f.addEventListener("submit",go);if([].some.call(f.elements,function(e){return e.name&&p.get(e.name)}))go();' +
  (kind === 'risk' ? 'function R(j){if(j.error)return E(j.error);var b=j.basis,s="<p class=\\"lead\\"><b>"+Math.round(j.estimate.late_1_month_or_more*100)+"%</b> of comparable past projects got their completion certificate a month or more after the agreed date; <b>"+Math.round(j.estimate.late_12_months_or_more*100)+"%</b> a year or more after.</p><ul>";if(b.developer&&b.developer.name)s+="<li>Developer: <a href=\\""+b.developer.url+"\\">"+E(b.developer.name)+"</a>, "+b.developer.late+" late of "+b.developer.projects_with_both_dates+"</li>";else if(b.developer)s+="<li>Developer not found on the register</li>";if(b.area&&b.area.name)s+="<li>District: <a href=\\""+b.area.url+"\\">"+E(b.area.name)+"</a>, "+b.area.late+" late of "+b.area.projects_with_both_dates+"</li>";else if(b.area)s+="<li>District not found</li>";s+="<li>Malaysia: "+b.national.late+" late of "+b.national.projects_with_both_dates+"</li></ul><p class=\\"k-small\\">"+E(j.method)+"</p>";return s}'
    : 'function R(j){if(j.error)return E(j.error);if(!j.results.length)return "No project matches.";return "<p>"+j.total+" match"+(j.total==1?"":"es")+"</p><table class=\\"kfacts\\"><tbody>"+j.results.map(function(r){return "<tr><td><a href=\\"/projects/"+r.slug+"/\\">"+E(r.name)+"</a></td><td>"+E(r.area)+"</td><td>"+E(r.status)+"</td><td>"+E(r.certificate_year||"")+"</td><td>"+(r.developer?"<a href=\\"/projects/registry-dev-"+r.developer+"/\\">developer record</a>":"")+"</td></tr>"}).join("")+"</tbody></table>"}') + '})();</script>';
function riskPage() {
  const body = '<p class="lead">Buying off-plan in Malaysia? Before you sign, see how often projects like it were finished late. Enter the developer, the district, or both. The answer is counted from the housing ministry register: past projects, their agreed possession date and the date of their completion certificate.</p>' + nav +
    '<form id="rgform" class="kform"><p><label>Developer <input name="developer" placeholder="e.g. Scientex Quatari" maxlength="80"></label></p><p><label>District <input name="area" placeholder="e.g. Seremban" maxlength="80"></label></p><p><button class="btn btn-hi" type="submit">See the base rate</button></p></form><div id="rgout" aria-live="polite"></div>' +
    '<p class="k-small">' + LATE + ' The same numbers are free as JSON: <code>/api/v1/registry/risk?developer=&amp;area=</code> (<a href="/open/rg-openapi.json">OpenAPI</a>), and to AI assistants through our MCP server at /mcp (tool delivery_delay_risk).</p>' + FORM_JS('risk');
  return page('registry-risk', 'Delivery delay base rate for Malaysian housing projects', 'How often past projects by a developer or in a district were finished after the agreed date, from the KPKT register.', body, [{ '@type': 'WebApplication', name: 'Delivery delay base rate', applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]);
}
function searchPage() {
  const body = '<p class="lead">Search ' + 'every housing project we read from official registers by name, developer or district.</p>' + nav +
    '<form id="rgform" class="kform" role="search"><p><label>Search <input name="q" type="search" minlength="2" maxlength="80" placeholder="Project, developer or district" required></label> <select name="status" aria-label="Status"><option value="">Any status</option><option value="completed">Completed</option><option value="abandoned">Abandoned</option></select> <button class="btn btn-hi" type="submit">Search</button></p><input type="hidden" name="limit" value="50"></form><div id="rgout" aria-live="polite"></div>' + FORM_JS('search');
  return page('registry-search', 'Search housing projects from official registers', 'Find a housing project, developer or district in the register data Kolaboro publishes.', body, [{ '@type': 'WebSite', url: ORIGIN + '/', potentialAction: { '@type': 'SearchAction', target: ORIGIN + '/projects/registry-search/?q={q}', 'query-input': 'required name=q' } }]);
}
function ladPage() {
  const js = '<script>(function(){var f=document.getElementById("lad"),o=document.getElementById("ladout"),p=new URLSearchParams(location.search);[].forEach.call(f.elements,function(e){if(e.name&&p.get(e.name))e.value=p.get(e.name)});function n(v){return Math.round(v).toLocaleString("en-US")}function go(ev){if(ev)ev.preventDefault();var pr=+f.price.value,sd=Date.parse(f.spa.value),vd=Date.parse(f.vp.value),m=f.form.value==="H"?36:24,ext=+f.ext.value||0;if(!pr||!sd||!vd){o.textContent="Fill in the price and both dates.";return}var due=new Date(sd);due.setMonth(due.getMonth()+m+ext);var d=Math.round((vd-due)/864e5);if(d<=0){o.innerHTML="<p class=\\"lead\\">Delivered by the due date ("+due.toISOString().slice(0,10)+"). No late-delivery damages.</p>";return}o.innerHTML="<p class=\\"lead\\">Due date: <b>"+due.toISOString().slice(0,10)+"</b>. Days late: <b>"+d+"</b>. Late-delivery damages at 10% a year: about <b>RM "+n(pr*0.1*d/365)+"</b>.</p><p class=\\"k-small\\">"+n(pr)+" x 10% x "+d+" / 365. Illustration only, not legal advice.</p>"}f.addEventListener("submit",go);if(p.get("price"))go()})();</script>';
  const body = '<p class="lead">Bought a home in Malaysia on the statutory agreement and got the keys late? The developer owes you late-delivery damages (LAD) of 10% a year of the purchase price, day by day, from the end of the construction period (24 months for landed homes under Schedule G, 36 for strata under Schedule H) to the day you got vacant possession.</p>' + nav +
    '<form id="lad" class="kform"><p><label>Purchase price in your agreement (RM) <input name="price" type="number" min="1" step="1" required></label></p><p><label>Agreement <select name="form"><option value="G">Schedule G, landed (24 months)</option><option value="H">Schedule H, strata (36 months)</option></select></label></p><p><label>Date of your sale agreement (or booking fee) <input name="spa" type="date" required></label></p><p><label>Approved extension, months <input name="ext" type="number" min="0" max="60" value="0"></label></p><p><label>Date you got vacant possession <input name="vp" type="date" required></label></p><p><button class="btn btn-hi" type="submit">Work it out</button></p></form><div id="ladout" aria-live="polite"></div>' +
    '<h2>Good to know</h2><ul><li>Malaysia\'s Federal Court has held that the period can run from the date the booking fee was paid, not the later agreement date. Check with a lawyer which date applies to you.</li><li>An extension approved by the housing ministry shortens what you can claim; the register shows whether a project had one.</li><li>Look up your project on the <a href="/projects/registry-search/">register search</a> to see its agreed possession date and certificate date.</li></ul><p class="k-small">Illustration only, not legal advice. Sources: Housing Development (Control and Licensing) Regulations 1989, Schedules G and H.</p>' + js;
  return page('registry-lad', 'Late-delivery compensation calculator (LAD) for Malaysian homes', 'Work out the late-delivery damages a Malaysian developer owes under Schedule G or H: 10% a year of the price, day by day.', body, [{ '@type': 'WebApplication', name: 'LAD calculator', applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]);
}
async function flagsPage(env) {
  const F = await aj(env, 'flags.json'); if (!F || !F.rows) return null;
  const body = '<p class="lead">' + F.rows.length + ' housing developers carry a flag on Malaysia\'s housing ministry register: wound up (Digulung) or a recorded offence (Ada Kesalahan). ' + esc(F.note) + '</p>' + nav +
    '<table class="kfacts"><thead><tr><th>Developer</th><th>Wound up</th><th>Offence flag</th><th>Projects on the register</th></tr></thead><tbody>' + F.rows.map(r => '<tr><td>' + (r[1] ? '<a href="/projects/registry-dev-' + esc(r[1]) + '/">' + esc(r[0]) + '</a>' : esc(r[0])) + '</td><td>' + (r[2] ? 'yes' : '') + '</td><td>' + (r[3] ? 'yes' : '') + '</td><td>' + r[4] + '</td></tr>').join('') + '</tbody></table><p class="k-small">Read from KPKT TEDUH on ' + fd(F.updated) + '. A flag is the register\'s own field, not a finding by Kolaboro. Developers can <a href="/corrections/">send a correction</a>. Data: <a href="/data/rg/flags.json">flags.json</a>.</p>';
  return page('registry-flags', 'Malaysian developers flagged on the housing register', F.rows.length + ' developers the KPKT register lists as wound up or with a recorded offence.', body, [crumbs([['Kolaboro', '/'], ['Registry', '/projects/registry/'], ['Flags', '/projects/registry-flags/']])]);
}
function comparePage() {
  const js = '<script>(function(){var f=document.getElementById("rgform"),o=document.getElementById("rgout"),p=new URLSearchParams(location.search);[].forEach.call(f.elements,function(e){if(e.name&&p.get(e.name))e.value=p.get(e.name)});function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}function P(a,b){return b?Math.round(100*a/b)+"%":"n/a"}function get(q){return fetch("/api/v1/registry/risk?developer="+encodeURIComponent(q)).then(function(r){return r.json()})}function go(ev){if(ev)ev.preventDefault();var a=f.a.value,b=f.b.value;if(!a||!b)return;history.replaceState(null,"","?a="+encodeURIComponent(a)+"&b="+encodeURIComponent(b));o.textContent="Reading the register\\u2026";Promise.all([get(a),get(b)]).then(function(r){var rows=r.map(function(j){var d=j.basis&&j.basis.developer;if(!d||!d.name)return "<td>not found</td><td></td><td></td><td></td><td></td>";return "<td><a href=\\""+d.url+"\\">"+E(d.name)+"</a></td><td>"+d.projects_with_both_dates+"</td><td>"+(d.projects_with_both_dates-d.late)+" ("+P(d.projects_with_both_dates-d.late,d.projects_with_both_dates)+")</td><td>"+d.late12+"</td><td>"+Math.round(j.estimate.late_1_month_or_more*100)+"%</td>"});o.innerHTML="<table class=\\"kfacts\\"><thead><tr><th>Developer</th><th>Projects with both dates</th><th>By the agreed date</th><th>A year or more late</th><th>Delay base rate</th></tr></thead><tbody><tr>"+rows.join("</tr><tr>")+"</tr></tbody></table>"}).catch(function(){o.textContent="Could not read the data."})}f.addEventListener("submit",go);if(p.get("a")&&p.get("b"))go()})();</script>';
  const body = '<p class="lead">Put two Malaysian developers side by side: how many of their projects got the completion certificate by the date in the sale agreement, and the delay base rate for each.</p>' + nav + '<form id="rgform" class="kform"><p><label>Developer A <input name="a" maxlength="80" placeholder="e.g. Scientex Quatari"></label></p><p><label>Developer B <input name="b" maxlength="80" placeholder="e.g. Mah Sing"></label></p><p><button class="btn btn-hi" type="submit">Compare</button></p></form><div id="rgout" aria-live="polite"></div><p class="k-small">' + LATE + '</p>' + js;
  return page('registry-compare', 'Compare two Malaysian developers on delivery', 'Side by side: how often each developer delivered by the agreed date, from the KPKT register.', body, [{ '@type': 'WebApplication', name: 'Developer delivery comparison', applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }]);
}
export async function nearby(env, lat, lng, kmMax, limit) {
  lat = +lat; lng = +lng; kmMax = Math.min(10, Math.max(0.2, +kmMax || 3)); limit = Math.min(50, Math.max(1, limit | 0 || 20));
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return { error: 'give lat and lng' };
  const G = await aj(env, 'geo.geojson'); if (!G || !G.features) return { error: 'registry not loaded' };
  const q = Math.PI / 180, d = (a, b, c, e) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * q / 2) ** 2 + Math.cos(a * q) * Math.cos(c * q) * Math.sin((e - b) * q / 2) ** 2));
  const out = []; for (const f of G.features) { const [x, y] = f.geometry.coordinates; if (Math.abs(y - lat) > 0.1 || Math.abs(x - lng) > 0.1) continue; const k = d(lat, lng, y, x); if (k <= kmMax) out.push(Object.assign({ km: Math.round(k * 100) / 100 }, f.properties)); }
  out.sort((a, b) => a.km - b.km);
  const both = out.filter(r => r.gap_months != null);
  return { lat, lng, km: kmMax, total: out.length, late_share: both.length ? Math.round(1000 * both.filter(r => r.gap_months >= 1).length / both.length) / 1000 : null, results: out.slice(0, limit), source: 'KPKT TEDUH via Kolaboro (CC BY 4.0)' };
}
export async function rgPage2(env, key) {
  if (key === 'registry-flags') return flagsPage(env);
  if (key === 'registry-lad') return ladPage();
  if (key === 'registry-compare') return comparePage();
  if (key === 'registry-developers') return developers(env);
  if (key === 'registry-areas') return areasPage(env);
  if (key === 'registry-abandoned') return abandoned(env);
  if (key === 'registry-risk') return riskPage();
  if (key === 'registry-search') return searchPage();
  let m = /^registry-dev-([a-z0-9-]{1,80})$/.exec(key); if (m) return developer(env, m[1]);
  m = /^registry-area-([a-z0-9-]{1,80})$/.exec(key); if (m) return area(env, m[1]);
  return null;
}
export const isPage2 = key => /^registry-(developers|areas|abandoned|risk|search|flags|compare|lad|dev-[a-z0-9-]+|area-[a-z0-9-]+)$/.test(key);

// ---------- API ----------
const J200 = (o, st) => new Response(JSON.stringify(o, null, 1), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=' + (st ? 60 : 3600) } });
function badgeSvg(label, value, color) {
  const lw = 6 * label.length + 12, vw = 6 * value.length + 12;
  return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="' + (lw + vw) + '" height="20" role="img" aria-label="' + esc(label + ': ' + value) + '"><title>' + esc(label + ': ' + value) + '</title><rect width="' + lw + '" height="20" fill="#1f2937"/><rect x="' + lw + '" width="' + vw + '" height="20" fill="' + color + '"/><g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="6" y="14">' + esc(label) + '</text><text x="' + (lw + 6) + '" y="14">' + esc(value) + '</text></g></svg>',
    { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=86400', 'access-control-allow-origin': '*' } });
}
function atom(F) {
  const e = (id, title, url, upd, sum) => '<entry><id>' + url + '#' + id + '</id><title>' + esc(title) + '</title><link href="' + url + '"/><updated>' + upd + 'T00:00:00Z</updated><summary>' + esc(sum) + '</summary></entry>';
  const items = F.abandoned.map(r => e('ab', r[1] + ': listed as abandoned', ORIGIN + '/projects/' + r[0] + '/', F.updated, (r[2] || '') + ', ' + (r[3] || '') + '. Listed as abandoned on the KPKT register.'))
    .concat(F.latest_certificates.map(r => e('cert', r[1] + ': completion certificate ' + r[4], ORIGIN + '/projects/' + r[0] + '/', r[4], (r[2] || '') + ', ' + (r[3] || '') + '. Certificate ' + gapTxt(r[5]) + ' the agreed possession date.')));
  return new Response('<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><id>' + ORIGIN + '/api/v1/registry/feed.xml</id><title>Kolaboro: housing register (completion certificates and abandoned projects)</title><link rel="self" href="' + ORIGIN + '/api/v1/registry/feed.xml"/><link href="' + ORIGIN + '/projects/registry/"/><updated>' + F.updated + 'T00:00:00Z</updated><author><name>Kolaboro</name></author>' + items.join('') + '</feed>',
    { headers: { 'content-type': 'application/atom+xml; charset=utf-8', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' } });
}
export async function api(env, u, getRec) {
  const p = u.pathname.replace(/^\/api\/v1\/registry\//, ''), qp = u.searchParams;
  if (p === 'search') return J200(await search(env, qp.get('q'), qp.get('status'), +qp.get('limit')));
  if (p === 'risk') { if (!qp.get('developer') && !qp.get('area')) return J200({ error: 'give developer, area or both' }, 400); return J200(await risk(env, (qp.get('developer') || '').slice(0, 80), (qp.get('area') || '').slice(0, 80))); }
  if (p === 'near') return J200(await nearby(env, qp.get('lat'), qp.get('lng'), qp.get('km'), +qp.get('limit')));
  if (p === 'feed.xml') { const F = await aj(env, 'feed.json'); return F ? atom(F) : null; }
  let m = /^developer\/([a-z0-9-]{1,80})$/.exec(p);
  if (m) { const v = await devFull(env, m[1]); return v ? J200(Object.assign({ url: ORIGIN + '/projects/registry-dev-' + v.slug + '/', late_rule: 'late = completion certificate dated 1 month or more after the possession date in the sale and purchase agreement (as last amended on the register)', source: 'KPKT TEDUH', read: '2026-12-03', license: 'CC BY 4.0' }, v)) : J200({ error: 'not found' }, 404); }
  m = /^area\/([a-z0-9-]{1,80})$/.exec(p);
  if (m) { const A = await aj(env, 'areas.json'), v = A && A.d[m[1]]; return v ? J200(Object.assign({ url: ORIGIN + '/projects/registry-area-' + v.slug + '/', read: A.updated, license: 'CC BY 4.0' }, v)) : J200({ error: 'not found' }, 404); }
  m = /^badge\/(dev-)?([a-z0-9-]{1,90})\.svg$/.exec(p);
  if (m) {
    if (m[1]) { const D = await aj(env, 'devs.json'), v = D && D.d[m[2]]; if (!v) return null; return badgeSvg('Kolaboro register', v.both ? (v.both - v.late) + ' of ' + v.both + ' by agreed date' : v.n + ' projects', v.both && v.late / v.both > 0.5 ? '#b45309' : '#047857'); }
    const x = await getRec(env, m[2]); if (!x) return null;
    if (x.st === 'abandoned') return badgeSvg('Kolaboro register', 'listed as abandoned', '#b91c1c');
    const g = x.vp && x.done ? Math.round((Date.parse(x.done) - Date.parse(x.vp)) / 2630016000) : null;
    return badgeSvg('Kolaboro register', g == null ? 'certificate ' + (x.done || 'n/a') : g >= 1 ? 'certified ' + g + ' mo after agreed date' : 'certified by agreed date', g != null && g >= 1 ? '#b45309' : '#047857');
  }
  return undefined;   // not one of ours: the caller tries the project slug
}

// ---------- MCP ----------
const ann = t => ({ title: t, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
export const TOOLS4 = [
  { name: 'search_registry', title: 'Search registry housing projects', description: 'Search the 12,000+ Malaysian housing projects Kolaboro read from the housing ministry register (KPKT TEDUH), completed since 2015 or abandoned, by project name, developer or district. Returns slug, name, district, status and certificate year. Use registry_project for the full record.', inputSchema: { type: 'object', additionalProperties: false, required: ['q'], properties: { q: { type: 'string', minLength: 2, maxLength: 80 }, status: { type: 'string', enum: ['completed', 'abandoned'] }, limit: { type: 'integer', minimum: 1, maximum: 50 } } }, annotations: ann('Search registry housing projects') },
  { name: 'registry_project', title: 'One registry project', description: 'The register record of one project: developer, district, permit, possession date in the sale and purchase agreement, completion certificate type and date, units, price range, flags, sources with links.', inputSchema: { type: 'object', additionalProperties: false, required: ['slug'], properties: { slug: { type: 'string', pattern: '^[a-z0-9-]{1,90}$' } } }, annotations: ann('One registry project') },
  { name: 'developer_track_record', title: 'Developer delivery track record', description: 'For a Malaysian housing developer (slug or name): projects on the register, how many got the completion certificate by the agreed possession date, how many a year or more after, median gap in months, abandoned projects, and the list of projects.', inputSchema: { type: 'object', additionalProperties: false, required: ['developer'], properties: { developer: { type: 'string', minLength: 2, maxLength: 80 } } }, annotations: ann('Developer delivery track record') },
  { name: 'registry_nearby', title: 'Registry projects near a point', description: 'Housing projects on the Malaysian register within a radius (km, max 10) of a latitude and longitude, nearest first, with status, certificate year and months late against the agreed possession date, plus the share late in that radius.', inputSchema: { type: 'object', additionalProperties: false, required: ['lat', 'lng'], properties: { lat: { type: 'number' }, lng: { type: 'number' }, km: { type: 'number', minimum: 0.2, maximum: 10 }, limit: { type: 'integer', minimum: 1, maximum: 50 } } }, annotations: ann('Registry projects near a point') },
  { name: 'delivery_delay_risk', title: 'Delivery delay base rate', description: 'Share of comparable past projects (same developer and/or district, shrunk toward the national rate when the sample is small) whose completion certificate came 1+ or 12+ months after the agreed possession date, with the counts behind it. A historical base rate, not a prediction for one project.', inputSchema: { type: 'object', additionalProperties: false, properties: { developer: { type: 'string', maxLength: 80 }, area: { type: 'string', maxLength: 80 } } }, annotations: ann('Delivery delay base rate') }
];
export async function mcpTool4(env, name, a, getRec) {
  const src = 'KPKT TEDUH via Kolaboro registry (CC BY 4.0)';
  if (name === 'search_registry') { const r = await search(env, a.q, a.status, a.limit); return r.error ? { err: r.error } : { body: r, source: src }; }
  if (name === 'registry_project') { const x = await getRec(env, a.slug); return x ? { body: { slug: a.slug, url: ORIGIN + '/projects/' + a.slug + '/', record: x }, source: src } : { status: 404, body: { error: 'not found' }, source: src }; }
  if (name === 'developer_track_record') { const D = await aj(env, 'devs.json'), v0 = D && findDev(D, a.developer), v = v0 && (await devFull(env, v0.slug) || v0); return v ? { body: Object.assign({ url: ORIGIN + '/projects/registry-dev-' + v.slug + '/', late_rule: D.late_rule }, v), source: src } : { status: 404, body: { error: 'developer not found on the register' }, source: src }; }
  if (name === 'registry_nearby') { const r = await nearby(env, a.lat, a.lng, a.km, a.limit); return r.error ? { err: r.error } : { body: r, source: src }; }
  if (name === 'delivery_delay_risk') { if (!a.developer && !a.area) return { err: 'give developer, area or both' }; return { body: await risk(env, a.developer, a.area), source: src }; }
  return null;
}

// ---------- p54: register details on named Kolaboro project pages (data/rg/nx/, open/rg-build-nx.py) ----------
async function nxRec(env, slug) { const b = await aj(env, 'nx/' + String(fnv(slug) % 32).padStart(2, '0') + '.json'); return b && b.d ? b.d[slug] || null : null; }
const n0 = v => v == null ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
export async function namedExtra(env, slug, name) {
  const x = await nxRec(env, slug); if (!x) return '';
  const nm = esc(name || 'this project'), dvn = esc(String(x.dv || '').replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd'));
  const STG = { 'Lancar': 'on schedule', 'Sakit': 'behind schedule (sakit)', 'LEWAT (Dalam Perhatian Jabatan)': 'late, under ministry watch (lewat)', 'Belum Mula': 'not started', 'Terbengkalai': 'abandoned', 'Siap Dengan CCC': 'completed (CCC issued)', 'Siap Dengan CFO': 'completed (CFO issued)' };
  let h = '<section class="kreg" id="register-details"><h2>More from the housing register for ' + nm + '</h2><p>Read from Malaysia\'s housing ministry register (KPKT TEDUH, project ' + esc(x.id) + ') on ' + fd(x.rd) + '.' + (x.stage ? ' Status on the register: <b>' + esc(STG[x.stage] || x.stage) + '</b>.' : '') + (x.note ? ' Register note: ' + esc(x.note) + '.' : '') + '</p>';
  if (x.rw && x.rw.length) h += '<h3>Units, sizes, prices and progress</h3><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Type</th><th>Storeys</th><th>Bed / bath</th><th>Built-up</th><th>Units</th><th>Listed price</th><th>Price per m²</th><th>Built so far</th></tr></thead><tbody>' +
    x.rw.map(r => { const ppm = r[4] && r[6] ? Math.round(r[6] / r[4]) : null; return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1] || '') + '</td><td>' + (r[2] || r[3] ? (r[2] || '?') + ' / ' + (r[3] || '?') : '') + '</td><td>' + (r[4] ? n0(r[4]) + ' m² (' + n0(r[4] * 10.7639) + ' sq ft)' : '') + '</td><td>' + (r[5] || '') + '</td><td>' + (r[6] ? 'RM ' + n0(r[6]) + (r[7] && r[7] !== r[6] ? ' to ' + n0(r[7]) : '') : '') + '</td><td>' + (ppm ? 'RM ' + n0(ppm) : '') + '</td><td>' + (r[8] != null ? n0(r[8]) + '%' : '') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="k-small">Listed prices and progress as filed with the ministry; ask the developer for today\'s price list.</p>';
  if (x.spo || x.spd || x.vp) h += '<h3>Sale agreement terms on the register</h3><ul>' + (x.spa ? '<li>Statutory form: ' + esc(x.spa) + (x.spa === 'Jadual H' ? ' (strata; standard construction period 36 months)' : x.spa === 'Jadual G' ? ' (landed; standard construction period 24 months)' : '') + '</li>' : '') + (x.spd ? '<li>First sale agreement signed: ' + fd(x.spd) + '</li>' : '') + (x.spo ? '<li>Construction period in the agreement: ' + x.spo + ' months</li>' : '') + (x.vp ? '<li>Possession date: ' + fd(x.vp) + (x.vpx ? ' (after an extension)' : '') + '</li>' : '') + (x.spx ? '<li>Extension approved: ' + x.spx + ' months; buyers usually lose late-delivery compensation for an approved extension.</li>' : '') + (x.pm ? '<li>Advertising and sales permit: ' + esc(x.pm) + (x.pa ? ', ' + fd(x.pa) + ' to ' + fd(x.pb) : '') + '</li>' : '') + '</ul>';
  if (x.ge) h += '<h3>Location on the register</h3><p>Coordinates: ' + x.ge[0] + ', ' + x.ge[1] + '. <a href="https://www.openstreetmap.org/?mlat=' + x.ge[0] + '&amp;mlon=' + x.ge[1] + '#map=16/' + x.ge[0] + '/' + x.ge[1] + '" rel="nofollow noopener">Open the map</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=' + x.ge[0] + '%2C' + x.ge[1] + '" rel="nofollow noopener">Google Maps</a></p>' +
    (x.nb && x.nb.length ? '<p>Delivered or abandoned projects within 3 km, with how their completion certificate compared with the agreed date:</p><ul>' + x.nb.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>, ' + r[2] + ' km: ' + (r[3] === 'abandoned' ? 'abandoned' : r[5] == null ? 'certificate ' + esc(r[4]) : r[5] >= 1 ? r[5] + ' months late' : 'on time') + '</li>').join('') + '</ul>' : '');
  h += '<h3>' + (dvn || 'The developer') + ' on the register</h3><ul>' + (x.dps ? '<li>Register status: <b>' + esc(x.dps) + '</b></li>' : '') + (x.dl ? '<li>Developer licence: ' + esc(x.dl[0]) + (x.dl[1] ? ', ' + fd(x.dl[1]) + ' to ' + fd(x.dl[2]) : '') + '</li>' : '') +
    (x.dst && x.dst[1] ? '<li>Delivery record: ' + (x.dst[1] - x.dst[2]) + ' of ' + x.dst[1] + ' completed projects got their certificate by the agreed date; ' + x.dst[3] + ' a year or more late' + (x.dst[4] ? '; ' + x.dst[4] + ' abandoned' : '') + '. <a href="/projects/registry-dev-' + esc(x.ds) + '/">Full record</a></li>' : x.ds ? '<li><a href="/projects/registry-dev-' + esc(x.ds) + '/">Projects on the register</a></li>' : '') +
    (x.dof ? '<li>The register marks this developer as having a recorded offence (Ada Kesalahan), without saying which.</li>' : '<li>No recorded offence shown for this developer on the register.</li>') + (x.dw ? '<li>Website on the register: <a href="' + esc(x.dw) + '" rel="nofollow noopener">' + esc(x.dw.replace(/^https?:\/\//, '')) + '</a></li>' : '') + '</ul>';
  if (x.ast && x.ast[0]) h += '<h3>Delivery base rate in ' + esc(x.ar) + '</h3><p>Of ' + x.ast[0] + ' completed projects in this district with both dates on the register, ' + (x.ast[0] - x.ast[1]) + ' (' + Math.round(100 * (x.ast[0] - x.ast[1]) / x.ast[0]) + '%) got their certificate by the agreed date and ' + x.ast[2] + ' came a year or more late.' + (x.ast[3] ? ' Median entry price on the register: RM ' + n0(x.ast[3]) + '.' : '') + ' <a href="/projects/registry-risk/?' + (x.ds ? 'developer=' + encodeURIComponent(x.ds) + '&amp;' : '') + 'area=' + encodeURIComponent(x.as) + '">Delay base rate for this developer here</a></p>';
  return h + '</section>';
}
export function injectExtra(body, extra) {
  if (!extra) return body;
  const i = body.indexOf('Similar projects</h2>'), j = i > 0 ? body.lastIndexOf('<h2', i) : -1;
  if (j > 0) { const k = body.lastIndexOf('<section', j); const at = k > 0 && j - k < 200 ? k : j; return body.slice(0, at) + extra + body.slice(at); }
  const s = body.indexOf('Sources</h2>'), t = s > 0 ? body.lastIndexOf('<h2', s) : -1;
  return t > 0 ? body.slice(0, t) + extra + body.slice(t) : body + extra;
}
