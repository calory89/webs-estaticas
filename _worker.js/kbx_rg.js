// p50 (3 Dec 2026): registry project pages. Projects read from official registers in bulk (first: Malaysia's KPKT TEDUH, completed
// and abandoned projects) live in small bucket files, /data/rg/<00..127>.json (FNV-1a of the slug, mod 128), built by
// /open/rg-build.py. They are not in named.json, so the worker never parses them all at once: a page reads one bucket (about 100 KB).
// Every value on the page is copied from the register with its link and the date we read it; nothing is scored or guessed.
const ORIGIN = 'https://kolaboro.com';
const NB = 128;
export const rgBucket = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return String(h % NB).padStart(3, '0'); };
const B = new Map();
async function bucket(env, n) {
  let p = B.get(n);
  if (!p) {
    p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/rg/' + n + '.json')).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null);
    B.set(n, p); while (B.size > 6) B.delete(B.keys().next().value);
  }
  const v = await p;
  if (v == null && B.get(n) === p) {   // p53: a failed read is not kept, or every page of that bucket would 404 for the isolate's life; one retry now
    B.delete(n); const q = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/rg/' + n + '.json')).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null);
    const w = await q; if (w != null) B.set(n, q); return w;
  }
  return v;
}
export async function rgGet(env, slug) {
  if (!env || !env.ASSETS || !/^[a-z0-9-]{1,90}$/.test(String(slug || ''))) return null;
  const b = await bucket(env, rgBucket(slug));
  return b && b.v === 1 && b.d && Object.prototype.hasOwnProperty.call(b.d, slug) ? b.d[slug] : null;
}
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => v == null ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });   // p54
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const money = (v, c) => v == null ? '' : (c === 'MYR' ? 'RM ' : c + ' ') + Math.round(v).toLocaleString('en-US');
const slugM = m => encodeURIComponent(String(m).toLowerCase().replace(/\s+/g, '-'));
const row = (k, v) => v ? '<tr><th scope="row">' + esc(k) + '</th><td>' + v + '</td></tr>' : '';
const months = (a, b) => { const x = new Date(a + 'T00:00:00Z'), y = new Date(b + 'T00:00:00Z'); return Math.round((y - x) / 2629800000); };
export function rgPage(x, slug, rel) {
  let doneBad = '';   // p61: a certificate date after the day we read the register is a typing error there (one record says 2103): shown as written, never counted from
  if (x.done && x.done > (x.rd || new Date().toISOString().slice(0, 10))) { doneBad = x.done; x = Object.assign({}, x, { done: null }); }
  const url = ORIGIN + '/projects/' + slug + '/', cur = x.cur || 'MYR';
  const st = x.st === 'abandoned' ? 'abandoned (KPKT list of abandoned projects)' : x.st === 'completed' ? 'completed' + (x.cert ? ', certificate of ' + (x.cert === 'CCC' ? 'completion and compliance (CCC)' : 'fitness for occupation (CFO)') : '') : esc(x.st || '');
  let gap = '';
  if (x.st === 'completed' && x.vp && x.done) {
    const g = months(x.vp, x.done);
    gap = g > 0 ? 'The completion certificate is dated ' + g + ' month' + (g === 1 ? '' : 's') + ' after the possession date in the sale and purchase agreement.' : g < 0 ? 'The completion certificate is dated ' + (-g) + ' month' + (g === -1 ? '' : 's') + ' before the possession date in the sale and purchase agreement.' : 'The completion certificate is dated in the same month as the possession date in the sale and purchase agreement.';
  }
  const ty0 = x.ty && x.ty.length ? String(x.ty[0]).replace(/ \(.*/, '').toLowerCase() : 'housing';
  const quick = esc(x.n) + ' is ' + (/^[aeiou]/.test(ty0) ? 'an ' : 'a ') + esc(ty0) + ' project in ' + esc(x.ar) + ' by ' + esc(String(x.dv || 'a developer not named on the register').replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, '')) + '. ' +
    'Malaysia\'s housing ministry (KPKT) lists it as ' + st + (x.done ? ' (' + fd(x.done) + ')' : '') + '. ' + gap;
  const types = (x.ty || []).map(t => esc(String(t).replace(/^(\w)(\S*)( Suite)/, (m, a, b, c) => a + b + ' suite'))).join(', ');
  const tbl = '<table class="kfacts"><tbody>' +
    row('Developer', esc(x.dv || '') + (x.dvp && x.dvp !== x.dv ? ' (part of ' + esc(x.dvp) + ')' : '')) + row('Location', esc(x.ar)) + row('Status on the register', st) +
    row('Units', x.u ? String(x.u) + (types ? ' (' + types + ')' : '') : types) + row('Listed prices', x.pmin ? money(x.pmin, cur) + (x.pmax && x.pmax !== x.pmin ? ' to ' + money(x.pmax, cur) : '') : '') +
    row('Advertising and sales permit', x.pm ? esc(x.pm) + (x.pa ? ' (' + fd(x.pa) + ' to ' + fd(x.pb) + ')' : '') : '') + row('Sale and purchase agreement', x.spa ? esc(x.spa) + ({ 'Jadual G': ' (statutory form for landed homes)', 'Jadual H': ' (statutory form for strata homes)', 'Jadual I': ' (statutory form, Sabah or Sarawak)', 'Jadual J': ' (statutory form, Sabah or Sarawak)' }[x.spa] || '') : '') +
    row('Possession date in the agreement', x.vp ? fd(x.vp) + (x.vpx ? ' (extended)' : '') : '') + row('Completion certificate', x.done ? fd(x.done) + (x.cert ? ' (' + esc(x.cert) + ')' : '') : doneBad ? fd(doneBad) + ' as written on the register. That date is in the future, so it is likely a typing error on the register and nothing on this page is counted from it.' : '') +
    row('Construction progress', x.prog != null ? esc(String(x.prog)) + '% (KPKT 7(f) report)' : '') + '</tbody></table>';
  const flags = (x.fl || []).length ? '<div class="kflag" role="note"><h2>On the record</h2><ul>' + x.fl.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul></div>' : '';
  // p54 (6 Dec 2026): everything else the register shows for this project
  const rwH = x.rw && x.rw.length ? '<h2>Units, sizes and prices</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Type</th><th>Storeys</th><th>Bed / bath</th><th>Built-up</th><th>Units</th><th>Listed price</th><th>Price per m²</th><th>Built</th><th>Certificate</th></tr></thead><tbody>' +
    x.rw.map(r => { const ppm = r[4] && r[6] ? Math.round(r[6] / r[4]) : null; return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1] || '') + '</td><td>' + (r[2] || r[3] ? (r[2] || '?') + ' / ' + (r[3] || '?') : '') + '</td><td>' + (r[4] ? n0(r[4]) + ' m² (' + n0(r[4] * 10.7639) + ' sq ft)' : '') + '</td><td>' + (r[5] || '') + '</td><td>' + (r[6] ? 'RM ' + n0(r[6]) + (r[7] && r[7] !== r[6] ? ' to ' + n0(r[7]) : '') : '') + '</td><td>' + (ppm ? 'RM ' + n0(ppm) : '') + '</td><td>' + (r[8] != null ? n0(r[8]) + '%' : '') + '</td><td>' + (r[9] ? fd(r[9]) : '') + '</td></tr>'; }).join('') +
    '</tbody></table></div><p class="k-small">Listed prices are the developer\'s price range filed for the permit, not resale prices. Price per m² uses the lowest listed price and the built-up area on the register.</p>' : '';
  // p54: late-delivery damages under the statutory agreement (Schedules G and H: 10% a year of the price, day by day), as an illustration only
  const lateD = x.done && x.vp ? Math.round((Date.parse(x.done) - Date.parse(x.vp)) / 86400000) : 0;
  const ladH = x.st === 'completed' && lateD > 0 && x.pmin && /Jadual [GH]/.test(x.spa || '') ? '<h3>What a late buyer could claim</h3><p>The statutory ' + esc(x.spa) + ' agreement makes the developer pay late-delivery damages of 10% a year of the purchase price, day by day. For the ' + lateD + ' days between the agreed possession date and the certificate date, a buyer at the lowest listed price (RM ' + n0(x.pmin) + ') would be due about <b>RM ' + n0(x.pmin * 0.10 * lateD / 365) + '</b>. The real amount runs to the day the buyer got vacant possession, uses the price in that buyer\'s agreement, and is cut by any extension approved by the ministry' + (x.spx ? ' (this project had one of ' + x.spx + ' months)' : '') + '. This is an illustration, not legal advice. <a href="/projects/registry-lad/?price=' + Math.round(x.pmin) + '&amp;form=' + (x.spa === 'Jadual H' ? 'H' : 'G') + (x.spd ? '&amp;spa=' + x.spd : '') + (x.done ? '&amp;vp=' + x.done : '') + '">Work it out for your unit</a></p>' : '';
  const spaH = (x.spo || x.spd || x.spx) ? '<h2>What the sale agreement promised</h2><ul>' + (x.spd ? '<li>First sale and purchase agreement signed: ' + fd(x.spd) + '</li>' : '') + (x.spo ? '<li>Construction period in the agreement: ' + x.spo + ' months' + (x.spa === 'Jadual H' ? ' (the standard period in the statutory Jadual H form is 36 months)' : x.spa === 'Jadual G' ? ' (the standard period in the statutory Jadual G form is 24 months)' : '') + '</li>' : '') + (x.vp ? '<li>Possession date: ' + fd(x.vp) + (x.vpx ? ' (after an extension)' : '') + '</li>' : '') + (x.spx ? '<li>Extension approved by the ministry: ' + x.spx + ' months. Buyers usually lose late-delivery compensation for an approved extension.</li>' : '') + (x.done ? '<li>Completion certificate (' + esc(x.cert || 'CCC') + '): ' + fd(x.done) + '</li>' : '') + '</ul>' + ladH : ladH;
  const geoH = x.ge ? '<h2>Location</h2><p>' + esc(x.ar || '') + '. Coordinates on the register: ' + x.ge[0] + ', ' + x.ge[1] + '. <a href="https://www.openstreetmap.org/?mlat=' + x.ge[0] + '&amp;mlon=' + x.ge[1] + '#map=16/' + x.ge[0] + '/' + x.ge[1] + '" rel="nofollow noopener">Open the map</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=' + x.ge[0] + '%2C' + x.ge[1] + '" rel="nofollow noopener">Google Maps</a></p>' +
    (x.nb && x.nb.length ? '<h3>Other projects within 3 km on the register</h3><ul>' + x.nb.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>, ' + r[2] + ' km' + (r[3] === 'abandoned' ? ' (abandoned)' : r[4] ? ' (certificate ' + esc(r[4]) + ')' : '') + '</li>').join('') + '</ul>' : '') : '';
  const dvH = x.dv ? '<h2>The developer on the register</h2><ul><li>Licensed housing developer: ' + esc(x.dv) + (x.dps ? ' (register status: <b>' + esc(x.dps) + '</b>)' : '') + '</li>' + (x.dl ? '<li>Latest developer licence on this project: ' + esc(x.dl[0]) + (x.dl[1] ? ', ' + fd(x.dl[1]) + ' to ' + fd(x.dl[2]) : '') + '</li>' : '') + (x.dnp ? '<li>Projects the register counts for this developer: ' + x.dnp + '</li>' : '') + (x.dof ? '<li>The register marks this developer as having a recorded offence (Ada Kesalahan). It does not say which project or when; ask the developer and check the ministry\'s list before you pay.</li>' : '<li>No recorded offence shown for this developer on the register.</li>') + (x.dw ? '<li>Website on the register: <a href="' + esc(x.dw) + '" rel="nofollow noopener">' + esc(x.dw.replace(/^https?:\/\//, '')) + '</a></li>' : '') + '</ul>' : '';
  const src = rwH + spaH + geoH + dvH + '<h2>Sources</h2><ul class="ksrc">' + (x.src || []).map(s => '<li><a href="' + esc(s[1]) + '" rel="nofollow noopener">' + esc(s[0]) + '</a>, read ' + fd(x.rd) + '</li>').join('') + '</ul>';
  const recH = (x.ds ? '<p>Delivery record of this developer across all its projects: <a href="/projects/registry-dev-' + esc(x.ds) + '/">' + esc(String(x.dv).replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, '')) + '</a>.' : '<p>') + (x.as ? ' District base rate: <a href="/projects/registry-area-' + esc(x.as) + '/">' + esc(x.ar) + '</a>.' : '') + ' <a href="/projects/registry-risk/?' + (x.ds ? 'developer=' + encodeURIComponent(x.ds) : '') + (x.as ? (x.ds ? '&amp;' : '') + 'area=' + encodeURIComponent(x.as) : '') + '">Delay base rate</a>.</p><p class="k-small">Embed: <img src="/api/v1/registry/badge/' + esc(slug) + '.svg" alt="Register badge" height="20" loading="lazy"> <code>&lt;img src="https://kolaboro.com/api/v1/registry/badge/' + esc(slug) + '.svg"&gt;</code></p>';
  const relH = rel && rel.length ? '<h2>Other projects by ' + esc(String(x.dv).replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, '')) + ' on the register</h2><ul>' + rel.map(r => '<li><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>' + (r[2] ? ', ' + esc(r[2]) : '') + (r[4] ? ' (certificate ' + fd(r[4]) + ')' : r[3] === 'abandoned' ? ' (abandoned)' : '') + '</li>').join('') + '</ul>' : '';
  const mk = recH + relH + (x.mk ? '<p>More projects in <a href="/projects/registry-' + String(x.mk).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '/">the ' + esc(x.mk) + ' register list</a> and on the <a href="/m/' + slugM(x.mk) + '/">' + esc(x.mk) + ' market page</a>. Buying off-plan there? <a href="/check/">Check a project before you pay</a>.</p>' : '');
  // p52 (4 Dec 2026): the questions people type before buying ("<project> review", "<developer> reviews", "is <project> delivered on time"),
  // answered from the register only. Kolaboro does not collect or show owner reviews or ratings; the text says so, and no Review or AggregateRating markup is emitted.
  const dvn = String(x.dv || '').replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, ''), H = (() => { let h = 0; for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; })();
  const gm = x.vp && x.done ? Math.round((Date.parse(x.done) - Date.parse(x.vp)) / 2630016000) : null;
  const onTime = x.st === 'abandoned' ? 'No. The register lists ' + esc(x.n) + ' as abandoned' + (x.u ? ', with ' + x.u + ' units' : '') + '.'
    : doneBad ? 'The register lists ' + esc(x.n) + ' as completed, but the certificate date it shows (' + fd(doneBad) + ') is in the future. That is a typing error on the register, so the gap cannot be counted.'
    : gm == null ? 'The register gives ' + (x.done ? 'a completion certificate dated ' + fd(x.done) : 'no completion certificate yet') + (x.vp ? ' and a possession date of ' + fd(x.vp) : '') + ', so the gap cannot be counted.'
    : gm >= 1 ? 'Not by the agreed date. The completion certificate (' + fd(x.done) + ') came ' + gm + ' month' + (gm === 1 ? '' : 's') + ' after the possession date in the sale and purchase agreement (' + fd(x.vp) + (x.vpx ? ', already an extended date' : '') + ').'
    : 'Yes. The completion certificate (' + fd(x.done) + ') is dated ' + (gm <= -1 ? (-gm) + ' month' + (gm === -1 ? '' : 's') + ' before' : 'in the same month as') + ' the possession date in the sale and purchase agreement (' + fd(x.vp) + ')' + (x.vpx ? ', although that date had been extended once' : '') + '.';
  const dvRec = x.dst && x.dst[1] ? esc(dvn) + ' has ' + x.dst[0] + ' project' + (x.dst[0] === 1 ? '' : 's') + ' on the register; ' + (x.dst[1] - x.dst[2]) + ' of ' + x.dst[1] + ' with both dates got their certificate by the agreed date, ' + x.dst[3] + ' came a year or more late' + (x.dst[4] ? ', and ' + x.dst[4] + ' ' + (x.dst[4] === 1 ? 'is' : 'are') + ' listed as abandoned' : '') + '.' : dvn ? esc(dvn) + ' has no other dated project on the register.' : 'The register does not name a developer.';
  const opener = ['Reading ' + esc(x.n) + ' reviews before you buy a unit there?', 'Looking for reviews and opinions of ' + esc(x.n) + '?', 'Comparing ' + esc(x.n) + ' reviews on forums and property portals?'][H % 3];
  const QA = [
    ['What do reviews of ' + x.n + ' say?', opener + ' Owner reviews, forum threads and ulasan pembeli tell you how a place feels to live in: finishing, management, neighbours. Kolaboro does not collect those reviews or rate the project. We add what a review rarely shows, the official delivery record. ' + onTime.replace(/^(?:Yes|No|Not by the agreed date)\. /, '')],
    ['Was ' + x.n + ' delivered on time?', onTime],
    ['Is ' + (dvn || 'the developer') + ' a reliable developer?', dvRec + (x.ds ? ' The full list is on the developer\'s record page.' : '')],
    ...(x.rw && x.rw.some(r => r[6]) ? [['How much did units at ' + x.n + ' cost?', 'The developer filed listed prices from RM ' + n0(Math.min(...x.rw.filter(r => r[6]).map(r => r[6]))) + ' to RM ' + n0(Math.max(...x.rw.map(r => r[7] || r[6] || 0))) + ' for ' + (x.u || 'its') + ' units' + (x.rw.some(r => r[4] && r[6]) ? ', about RM ' + n0(Math.min(...x.rw.filter(r => r[4] && r[6]).map(r => r[6] / r[4]))) + ' per m² at the low end' : '') + '. Resale prices today can differ.']] : []),
    ...(x.dof || x.dps ? [['Does the developer of ' + x.n + ' have any record on the register?', (x.dps ? 'The register lists ' + esc(x.dv) + ' as ' + esc(x.dps) + '. ' : '') + (x.dof ? (x.dps ? 'It also marks' : 'The register marks') + ' the developer as having a recorded offence under the housing law, without saying which.' : '')]] : []),
    ['Where can I check ' + x.n + ' myself?', 'On the KPKT TEDUH register' + (x.id ? ' (project ' + esc(x.id) + ')' : '') + (x.pm ? ', permit ' + esc(x.pm) : '') + '. The links are under Sources on this page, with the date we read them.']
  ];
  const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const faqH = '<section class="kfaq"><h2>' + esc(x.n) + ' reviews and questions buyers ask</h2>' + QA.map((q, i) => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + (i === 2 && x.ds ? ' <a href="/projects/registry-dev-' + esc(x.ds) + '/">' + esc(dvn) + ' delivery record</a>.' : '') + '</p>').join('') + '</section>';
  const faqLd = { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) };
  const body = '<article class="kprj kprj-rg"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Kolaboro</a> › <a href="/m/' + slugM(x.mk) + '/">' + esc(x.mk) + '</a> › <span>' + esc(x.n) + '</span></nav>' +
    '<h1>' + esc(x.n) + '</h1><p class="klang"><span lang="en">English</span> · <a href="/ms/projects/' + esc(slug) + '/" hreflang="ms" lang="ms">Bahasa Melayu</a></p><p class="kq">' + quick + '</p>' + flags + '<h2>What the register says</h2>' + tbl +
    '<p class="kmeta">Read from the official register on ' + fd(x.rd) + '. Kolaboro copies these facts with their source and does not score or judge this project. Developers and buyers can <a href="/corrections/">send a correction</a>.</p>' + faqH + src + mk + '</article>';
  const nm = x.n.length > 34 ? x.n.slice(0, 33).trim() + '…' : x.n;
  const title = nm + (x.st === 'abandoned' ? ' review: abandoned project' : gm == null ? ' review: delivery record' : ' review: delivered on time?') + ' | Kolaboro';
  const desc = (esc(x.n) + ' review from the official register, by ' + (x.dv || 'unknown developer') + ', ' + x.ar + ': ' + (x.st === 'completed' ? 'completed' + (x.done ? ' ' + fd(x.done) : '') : x.st) + (x.vp ? '; SPA possession date ' + fd(x.vp) : '') + '. Facts from KPKT TEDUH.').replace(/&amp;/g, '&').slice(0, 158);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Residence', '@id': url + '#place', name: x.n, url, ...(x.pm ? { identifier: { '@type': 'PropertyValue', propertyID: 'Malaysia advertising and sales permit', value: x.pm } } : {}), ...(x.rd ? { dateModified: x.rd } : {}), address: { '@type': 'PostalAddress', addressLocality: x.ar, addressCountry: x.cc || 'MY' }, ...(x.ge ? { geo: { '@type': 'GeoCoordinates', latitude: x.ge[0], longitude: x.ge[1] } } : {}), ...(x.u ? { numberOfAccommodationUnits: x.u } : {}), ...(x.dv ? { provider: { '@type': 'Organization', name: x.dv } } : {}), isBasedOn: (x.src || []).map(s => s[1]) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kolaboro', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: x.mk, item: ORIGIN + '/m/' + slugM(x.mk) + '/' }, { '@type': 'ListItem', position: 3, name: x.n, item: url }] }, faqLd] };
  return { title, desc, canon: url, body, ld, lastmod: x.lm || x.rd || '2026-12-03', alt: () => url, enOnly: true, hl: [['en', url], ['ms', ORIGIN + '/ms/projects/' + slug + '/'], ['x-default', url]] };   // p61: the same page in Bahasa Melayu
}

// p50: registry index pages, /projects/registry/ (markets) and /projects/registry-<market>[-<page>]/ (200 rows a page), from data/rg/index.json and data/rg/m/<market>.json
const PER = 200;
const J = new Map();
async function aj(env, path) {
  let p = J.get(path);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/rg/' + path)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(path, p); while (J.size > 4) J.delete(J.keys().next().value); }
  const v = await p; if (v == null && J.get(path) === p) J.delete(path);   // p53: do not keep a failed read
  return v;
}
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: it[1] })) });
export async function rgIndex(env, key) {
  if (!env || !env.ASSETS) return null;
  if (/^registry-(developers|areas|abandoned|risk|search|flags|compare|lad|dev-[a-z0-9-]+|area-[a-z0-9-]+)$/.test(key)) return (await import('./kbx_rg2.js')).rgPage2(env, key);
  const I = await aj(env, 'index.json'); if (!I || I.v !== 1) return null;
  const mkSlug = m => String(m).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const mks = Object.entries(I.by_market || {}).sort((a, b) => b[1] - a[1]);
  const read = fd(I.updated);
  if (key === 'registry') {
    const url = ORIGIN + '/projects/registry/';
    const body = '<h1>Housing projects from official registers</h1><p class="lead">' + Number(I.count).toLocaleString('en-US') + ' housing projects read from an official register, each with its own page: who built it, the permit, the possession date promised in the sale agreement, and the date the completion certificate was issued. Source: ' + esc(I.source) + ', read ' + read + '.</p>' +
      '<h2>By market</h2><ul>' + mks.map(([m, n]) => '<li><a href="/projects/registry-' + mkSlug(m) + '/">' + esc(m) + '</a>: ' + n.toLocaleString('en-US') + ' projects</li>').join('') + '</ul>' +
      (I.stats && I.stats.with_both_dates ? '<h2>Promised date against the certificate</h2><p>For ' + I.stats.with_both_dates.toLocaleString('en-US') + ' completed projects the register gives both the possession date in the sale agreement and the completion certificate date. In ' + I.stats.certificate_after_possession_date.toLocaleString('en-US') + ' of them (' + Math.round(100 * I.stats.certificate_after_possession_date / I.stats.with_both_dates) + '%) the certificate is dated at least a month after that possession date; in ' + I.stats.gap_12_plus_months.toLocaleString('en-US') + ' it came a year or more after. ' + esc(I.stats.note) + '</p>' : '') +
      (I.top_developers && I.top_developers.rows && I.top_developers.rows.length ? '<h2>Developers with the most completed projects on the register</h2><table class="kfacts"><thead><tr><th>Developer</th><th>Projects with both dates</th><th>Certificate a month or more after the agreed date</th><th>Median gap (months)</th></tr></thead><tbody>' + I.top_developers.rows.slice(0, 25).map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</tbody></table>' : '') +
      '<p>Open data: <a href="/data/rg/index.json">index.json</a>' + mks.map(([m]) => ', <a href="/data/rg/m/' + mkSlug(m) + '.csv">' + esc(m) + ' CSV</a>').join('') + ' (CC BY 4.0). Field list: <a href="/open/rg-schema.json">rg-schema.json</a>. Builder: <a href="/open/rg-build.py">rg-build.py</a>.</p>' +
      (await import('./kbx_rg2.js')).indexExtras(I) +
      '<h2>How to read these pages</h2><p>Each page repeats what the register says and links to the register record, so you can check it yourself. When the completion certificate is dated after the possession date in the sale agreement, the page says by how many months. That gap is a fact from the register, not a judgement of the developer. Spot an error? <a href="/corrections/">Send a correction</a>.</p>' +
      '<p><a class="btn" href="/check/">Check a project you are about to buy</a></p>';
    return { title: 'Housing projects from official registers | Kolaboro', desc: Number(I.count).toLocaleString('en-US') + ' completed and abandoned housing projects read from official registers, with permit, promised possession date and completion certificate date.', canon: url, body, ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', '@id': url, name: 'Housing projects from official registers', url, isBasedOn: 'https://teduh.kpkt.gov.my/' }, { '@type': 'Dataset', '@id': url + '#dataset', name: 'Kolaboro registry projects', description: 'Completed and abandoned housing projects read from Malaysia\'s housing ministry register (KPKT TEDUH): permit, possession date in the sale agreement, completion certificate date.', url, license: 'https://creativecommons.org/licenses/by/4.0/', isBasedOn: 'https://teduh.kpkt.gov.my/', dateModified: I.updated, creator: { '@type': 'Organization', name: 'Kolaboro', url: ORIGIN + '/' }, distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ORIGIN + '/data/rg/index.json' }].concat(mks.map(([m]) => ({ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: ORIGIN + '/data/rg/m/' + mkSlug(m) + '.csv' }))) }, crumbs([['Kolaboro', ORIGIN + '/'], ['Registry projects', url]])] }, lastmod: I.updated, alt: () => url, enOnly: true, h1: 'Housing projects from official registers' };
  }
  const m = /^registry-([a-z0-9-]+?)(?:-(\d{1,3}))?$/.exec(key); if (!m) return null;
  const hit = mks.find(([mk]) => mkSlug(mk) === m[1]); if (!hit) return null;
  const pg = m[2] ? +m[2] : 1; if (m[2] === '1') return null;
  const L = await aj(env, 'm/' + m[1] + '.json'); if (!L || !Array.isArray(L.rows)) return null;
  const pages = Math.max(1, Math.ceil(L.rows.length / PER)); if (pg > pages) return null;
  const base = '/projects/registry-' + m[1], url = ORIGIN + base + (pg > 1 ? '-' + pg : '') + '/';
  const T0 = new Date().toISOString().slice(0, 10), badD = r => r[4] && r[4] > T0;   // p61: rows whose certificate date is in the future (a typing error on the register) go last
  const rows = (L.rows.some(badD) ? L.rows.filter(r => !badD(r)).concat(L.rows.filter(badD)) : L.rows).slice((pg - 1) * PER, pg * PER);
  const nav = pages > 1 ? '<nav class="pager" aria-label="Pages">' + ((pg > 1 ? '<a rel="prev" class="pg-step" href="' + base + (pg > 2 ? '-' + (pg - 1) : '') + '/">‹</a> ' : '') + Array.from({ length: pages }, (_, i) => i + 1).filter(i => pages <= 12 || i === 1 || i === pages || Math.abs(i - pg) <= 2).map((i, k, a) => (k && i - a[k - 1] > 1 ? '<span class="pg-gap" aria-hidden="true">…</span> ' : '') + (i === pg ? '<b aria-current="page">' + i + '</b>' : '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>')).join(' ') + (pg < pages ? ' <a rel="next" class="pg-step" href="' + base + '-' + (pg + 1) + '/">›</a>' : '') + (pages > 12 ? ' <details class="pg-all"><summary>All ' + pages + ' pages</summary><p>' + Array.from({ length: pages }, (_, i) => i + 1).map(i => '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>').join(' ') + '</p></details>' : '')) + '</nav>' : '';
  const flt = '';   // p61: the inline oninput filter never ran under the CSP (script-src-attr 'none'); the table tools filter (p59) does the job
  const tbl = flt + '<table class="kfacts" id="rgt"><thead><tr><th>Project</th><th>Area</th><th>Status</th><th>Certificate</th><th>Developer</th></tr></thead><tbody>' +
    rows.map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + esc(r[3] || '') + '</td><td>' + (r[4] ? fd(r[4]) + (badD(r) ? ' (as written on the register)' : '') : '') + '</td><td>' + esc(r[5] || '') + '</td></tr>').join('') + '</tbody></table>';
  const t = 'Housing projects in ' + hit[0] + ' from the official register' + (pg > 1 ? ', page ' + pg : '');
  const msU = '/ms/projects/registry-' + m[1] + (pg > 1 ? '-' + pg : '') + '/';
  const body = '<h1>' + esc(t) + '</h1><p class="klang"><span lang="en">English</span> · <a href="' + msU + '" hreflang="ms" lang="ms">Bahasa Melayu</a></p><p class="lead">' + L.rows.length.toLocaleString('en-US') + ' housing projects in ' + esc(hit[0]) + ' from ' + esc(I.source) + ', read ' + read + '. Newest completion certificate first.' + (pages > 1 ? ' Page ' + pg + ' of ' + pages + '.' : '') + '</p>' + nav + tbl + nav +
    '<p><a href="/projects/registry/">All registry markets</a> · <a href="/m/' + slugM(hit[0]) + '/">' + esc(hit[0]) + ' market page</a></p>';
  return { title: t + ' | Kolaboro', desc: L.rows.length.toLocaleString('en-US') + ' completed and abandoned housing projects in ' + hit[0] + ' with permit, promised possession date and completion certificate date, from the housing ministry register.', canon: url, body, ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', '@id': url, name: t, url }, crumbs([['Kolaboro', ORIGIN + '/'], ['Registry projects', ORIGIN + '/projects/registry/'], [hit[0], ORIGIN + base + '/']])] }, lastmod: I.updated, alt: () => url, enOnly: true, h1: t, hl: [['en', url], ['ms', ORIGIN + msU], ['x-default', url]] };
}

export const rgIdx = env => aj(env, 'index.json');   // p61: for the Bahasa Melayu pages (kbx_p61.js)
export const rgList = (env, mk) => aj(env, 'm/' + mk + '.json');
export async function rgRelated(env, x, slug) {
  if (!x || !x.dv || !x.mk) return [];
  const L = await aj(env, 'm/' + String(x.mk).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.json');
  return L && Array.isArray(L.rows) ? L.rows.filter(r => r[5] === x.dv && r[0] !== slug).slice(0, 12) : [];
}
export function rgJson(x, slug) {
  return new Response(JSON.stringify({ slug, url: ORIGIN + '/projects/' + slug + '/', record: x, schema: ORIGIN + '/open/rg-schema.json', license: 'CC BY 4.0 (compilation); facts from KPKT TEDUH' }), { headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600' } });
}
