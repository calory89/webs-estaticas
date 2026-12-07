// p61 (7 Dec 2026):
//  1. /compare/registers/?p=<slug>,<slug>...  up to four buildings or projects from the official registers side by side
//     (Malaysia KPKT TEDUH, Florida DBPR, New York City DOB, New South Wales strata). Rendered on the server; adding and removing are links.
//  2. /ms/projects/<slug>/  the 18,120 Malaysian register pages in Bahasa Melayu, and /ms/projects/registry-<market>[-N]/ their lists.
//     Same facts as the English page, read from the same bucket; only the wording is translated. The site header and footer stay in English,
//     so <html lang> stays "en" and <main> carries lang="ms".
// Nothing here is scored or guessed: every value is copied from a register record, with the date it was read.
const ORIGIN = 'https://kolaboro.com';
export const PATHS = /^\/compare\/registers\/?$|^\/ms\/?$|^\/ms\/projects\/?$|^\/ms\/projects\/[a-z0-9-]{1,90}\/?$/;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => v == null || v === '' ? '' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const monthsBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 2629800000);
const today = () => new Date().toISOString().slice(0, 10);
const devName = s => String(s || '').replace(/\bSdn\.?\s*Bhd\.?$/i, 'Sdn Bhd').replace(/\bBhd\.$/i, 'Bhd').replace(/\.$/, '');
const crumbs = a => ({ '@type': 'BreadcrumbList', itemListElement: a.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: ORIGIN + c[1] })) });

// ---------------------------------------------------------------- 1. compare
async function getAny(env, slug) {
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return null;
  const R = await import('./kbx_rg.js'); let x = await R.rgGet(env, slug); if (x) return { k: 'rg', x };
  const F = await import('./kbx_fl.js'); x = await F.flGet(env, slug); if (x) return { k: 'fl', x };
  const Y = await import('./kbx_ny.js'); x = await Y.nyGet(env, slug); if (x) return { k: 'ny', x };
  const A = await import('./kbx_au.js'); x = await A.auGet(env, slug); return x ? { k: 'au', x } : null;
}
const REG = { rg: 'Malaysia, housing ministry register (KPKT TEDUH)', fl: 'Florida, state condominium register (DBPR)', ny: 'New York City, Department of Buildings filings', au: 'New South Wales, strata plan register' };
// one column: label -> html. Labels are shared, so records from one register line up row by row.
export function column(k, x0) {
  let x = x0; const c = {}; const put = (l, v) => { if (v !== '' && v != null) c[l] = v; };
  put('Official register', REG[k]);
  if (k === 'rg') {
    let bad = ''; if (x.done && x.done > (x.rd || today())) { bad = x.done; x = Object.assign({}, x, { done: null }); }
    put('Location', esc(x.ar)); put('Type', (x.ty || []).map(esc).join(', '));
    put('Developer, association or owner', x.dv ? (x.ds ? '<a href="/projects/registry-dev-' + esc(x.ds) + '/">' + esc(devName(x.dv)) + '</a>' : esc(devName(x.dv))) + (x.dps ? ' (register status: ' + esc(x.dps) + ')' : '') : '');
    put('Status on the register', x.st === 'abandoned' ? 'abandoned' : x.st === 'completed' ? 'completed' + (x.cert ? ' (' + esc(x.cert) + ')' : '') : esc(x.st));
    put('Homes, units or lots', x.u ? n0(x.u) + ' units' : '');
    put('Listed prices', x.pmin ? 'RM ' + n0(x.pmin) + (x.pmax && x.pmax !== x.pmin ? ' to RM ' + n0(x.pmax) : '') : '');
    const ppm = (x.rw || []).filter(r => r[4] && r[6]).map(r => r[6] / r[4]); put('Lowest listed price per m²', ppm.length ? 'RM ' + n0(Math.min(...ppm)) : '');
    put('Sale agreement form', x.spa && x.spa !== '-' ? esc(x.spa) + ({ 'Jadual G': ' (landed)', 'Jadual H': ' (strata)' }[x.spa] || '') : '');
    put('First sale agreement signed', x.spd ? fd(x.spd) : '');
    put('Possession date in the agreement', x.vp ? fd(x.vp) + (x.vpx ? ' (extended)' : '') : '');
    put('Completion certificate', x.done ? fd(x.done) : bad ? fd(bad) + ' as written on the register (a date in the future: likely a typing error)' : x.st === 'abandoned' ? 'none: abandoned' : '');
    if (x.vp && x.done) { const g = monthsBetween(x.vp, x.done); put('Certificate against the agreed date', g > 0 ? g + ' month' + (g === 1 ? '' : 's') + ' after' : g < 0 ? (-g) + ' month' + (g === -1 ? '' : 's') + ' before' : 'same month'); }
    put('Extension approved by the ministry', x.spx ? x.spx + ' months' : '');
    put('Delivery record of the developer', x.dst && x.dst[1] ? (x.dst[1] - x.dst[2]) + ' of ' + x.dst[1] + ' dated projects by the agreed date' + (x.dst[4] ? ', ' + x.dst[4] + ' abandoned' : '') : '');
    put('Register identifier', x.pm ? 'permit ' + esc(x.pm) : x.id ? 'project ' + esc(x.id) : '');
  } else if (k === 'fl') {
    put('Location', esc(x.addr || [x.city, x.county].filter(Boolean).join(', '))); put('Type', esc({ condo: 'condominium', coop: 'co-operative', timeshare: 'timeshare' }[x.t] || x.t));
    put('Developer, association or owner', x.me ? esc(x.me) + ' (association)' : ''); put('Status on the register', esc([x.ps, x.ss].filter(Boolean).join(', ')));
    put('Homes, units or lots', x.u ? n0(x.u) + ' units' : ''); put('Declaration recorded', x.rec ? fd(x.rec) + (x.age != null ? ' (' + x.age + ' years ago)' : '') : '');
    if (x.ph && x.ph.length) { const due = x.ph.reduce((s, r) => s + (+r[3] || 0), 0), y = x.ph.map(r => r[0]); put('State fees still due', '$' + n0(due) + ' (' + Math.min(...y) + ' to ' + Math.max(...y) + ')'); }
    put('Register identifier', x.id ? 'project ' + esc(x.id) : '');
  } else if (k === 'ny') {
    put('Location', esc([x.nta, x.bor].filter(Boolean).join(', '))); put('Developer, association or owner', x.own ? esc(x.own) + (x.np ? ' (non-profit)' : '') + ' (owner on the filing)' : '');
    put('Status on the register', esc(String(x.st || '').toLowerCase())); put('Homes, units or lots', x.u ? n0(x.u) + ' homes' : ''); put('Storeys', x.fl || '');
    put('Height', x.ht ? x.ht + ' ft (' + Math.round(x.ht * 0.3048) + ' m)' : ''); put('Floor area', x.area ? n0(x.area) + ' sq ft (' + n0(x.area / 10.7639) + ' m²)' : '');
    put('Filed', x.filed ? fd(x.filed) : ''); put('Fully permitted', x.perm ? fd(x.perm) + (x.f2p != null && x.f2p >= 0 ? ' (' + x.f2p + ' months after filing)' : '') : '');
    put('Signed off', x.done ? fd(x.done) : 'not signed off'); put('Months from permit to sign-off', x.pm2d != null && x.pm2d >= 0 ? String(x.pm2d) : '');
    put('Register identifier', x.bin ? 'BIN ' + esc(x.bin) : x.job ? 'job ' + esc(x.job) : '');
  } else {
    put('Location', esc([x.sub, 'NSW', x.pc].filter(Boolean).join(' ')) + (x.lga ? ' (' + esc(x.lga) + ' council)' : '')); put('Type', 'strata scheme');
    put('Homes, units or lots', x.u ? n0(x.u) + ' lots' : ''); put('Site area', x.site ? n0(x.site) + ' m²' : '');
    put('Strata plan registered', x.reg ? fd(x.reg) + (x.age != null ? ' (' + x.age + ' years ago)' : '') : ''); put('Register identifier', x.sp ? 'strata plan ' + esc(x.sp) : '');
  }
  put('Read from the register on', x.rd ? fd(x.rd) : '');
  return c;
}
const ROWS = ['Official register', 'Location', 'Type', 'Developer, association or owner', 'Status on the register', 'Homes, units or lots', 'Storeys', 'Height', 'Floor area', 'Site area', 'Listed prices', 'Lowest listed price per m²',
  'Sale agreement form', 'First sale agreement signed', 'Possession date in the agreement', 'Completion certificate', 'Certificate against the agreed date', 'Extension approved by the ministry', 'Delivery record of the developer',
  'Declaration recorded', 'State fees still due', 'Filed', 'Fully permitted', 'Signed off', 'Months from permit to sign-off', 'Strata plan registered', 'Register identifier', 'Read from the register on'];
const EXAMPLES = [['Two phases of one Malaysian project', ['168-park-selayang-gombak', '168-park-selayang-gombak-2']], ['Three condominiums on one Miami street', ['horizons-west-condo-no-4-miami-fl', 'horizons-west-condo-no-5-miami-fl', 'horizons-west-condo-no-6-miami-fl']],
  ['Two new buildings on West 23rd Street, Manhattan', ['555-w-23-street-manhattan-ny', '559-west-23-street-manhattan-ny']], ['Three strata schemes on Moruben Road, Mosman', ['46a-moruben-road-mosman-nsw', '43-moruben-road-mosman-nsw', '21-moruben-road-mosman-nsw']]];
const REGSEL = [['registry', 'Malaysia'], ['florida-condos', 'Florida'], ['new-york-buildings', 'New York City'], ['nsw-strata', 'New South Wales']];
async function regSearch(env, reg, q) {
  try {
    if (reg === 'registry') { const d = await (await import('./kbx_rg2.js')).search(env, q, '', 12); return ((d && d.results) || []).map(r => [r.slug, r.name, [r.area, r.status, r.certificate_year].filter(Boolean).join(', ')]); }
    const u = new URL(ORIGIN + '/api/v1/' + reg + '/search?q=' + encodeURIComponent(q));
    const res = reg === 'florida-condos' ? await (await import('./kbx_fl.js')).flApi(env, u) : reg === 'new-york-buildings' ? await (await import('./kbx_ny.js')).nyApi(env, u) : await (await import('./kbx_au.js')).auApi(env, u);
    const d = await res.json();
    return ((d && d.results) || []).slice(0, 12).map(r => [r.slug, r.name, [r.city, r.county, r.neighbourhood, r.lga, r.units ? r.units + ' units' : '', r.homes ? r.homes + ' homes' : '', r.lots ? r.lots + ' lots' : '', r.recorded || r.filed || r.registered].filter(Boolean).join(', ')]);
  } catch (e) { return null; }
}
export async function comparePage(env, u) {
  const base = '/compare/registers/', url = ORIGIN + base;
  let slugs = String(u.searchParams.get('p') || '').toLowerCase().split(/[,\s]+/).filter(s => /^[a-z0-9-]{1,90}$/.test(s));
  const add = String(u.searchParams.get('add') || '').toLowerCase().replace(/^https?:\/\/kolaboro\.com/, '').replace(/^\/(?:ms\/)?projects\//, '').replace(/\/+$/, ''); if (/^[a-z0-9-]{1,90}$/.test(add)) slugs.push(add);
  slugs = [...new Set(slugs)].slice(0, 4);
  const got = await Promise.all(slugs.map(s => getAny(env, s).catch(() => null)));
  let nyStat = null; if (got.some(g => g && g.k === 'ny')) try { nyStat = (await import('./kbx_ny.js')).STAT; } catch (e) {}
  const cols = slugs.map((s, i) => { if (!got[i]) return null; const c = column(got[i].k, got[i].x); if (got[i].k === 'ny' && nyStat && got[i].x.st) c['Status on the register'] = esc(nyStat(got[i].x.st)); return { s, k: got[i].k, x: got[i].x, c }; }).filter(Boolean), miss = slugs.filter((s, i) => !got[i]);
  const cur = cols.map(c => c.s), link = a => base + (a.length ? '?p=' + a.join(',') : '');
  const q = String(u.searchParams.get('q') || '').trim().slice(0, 80), reg = REGSEL.some(r => r[0] === u.searchParams.get('reg')) ? u.searchParams.get('reg') : (cols[0] ? { rg: 'registry', fl: 'florida-condos', ny: 'new-york-buildings', au: 'nsw-strata' }[cols[0].k] : 'registry');
  let table = '';
  if (cols.length) {
    const rows = ROWS.filter(l => cols.some(c => c.c[l]));
    table = '<div class="ktable-wrap kcmp-w"><table class="kfacts kcmp kp-noenh"><thead><tr><th scope="col"><span class="k-vh">Fact</span></th>' + cols.map(c => '<th scope="col"><a href="/projects/' + esc(c.s) + '/">' + esc(c.x.n) + '</a><a class="kcmp-x" href="' + esc(link(cur.filter(s => s !== c.s))) + '" aria-label="Remove ' + esc(c.x.n) + ' from the comparison">Remove</a></th>').join('') + '</tr></thead><tbody>' +
      rows.map(l => '<tr><th scope="row">' + esc(l) + '</th>' + cols.map(c => '<td>' + (c.c[l] || '<span class="kcmp-na" title="Not on this register">–</span>') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
      '<p class="k-small">Every value is copied from the register named in the first row, on the date in the last row. A dash means that register does not record that fact. Nothing here is a score or a recommendation' + (new Set(cols.map(c => c.k)).size > 1 ? '; registers in different countries record different things, so compare like with like' : '') + '.</p>';
  }
  let found = '';
  if (q.length >= 3) { const r = await regSearch(env, reg, q);
    found = '<div class="kcmp-res" id="results"><h2>Results for “' + esc(q) + '”</h2>' + (r == null ? '<p>The search is not available right now. Try again in a minute.</p>' : !r.length ? '<p>Nothing matches in that register. Try fewer words, or the street name only.</p>' :
      '<ul class="kcmp-list">' + r.map(x => '<li>' + (cur.includes(x[0]) ? '<b>' + esc(x[1]) + '</b> <span class="k-small">already in the comparison</span>' : cur.length >= 4 ? '<a href="/projects/' + esc(x[0]) + '/">' + esc(x[1]) + '</a>' : '<a class="kcmp-add" href="' + esc(link(cur.concat([x[0]]))) + '">' + esc(x[1]) + '</a>') + (x[2] ? ' <span class="k-small">' + esc(x[2]) + '</span>' : '') + '</li>').join('') + '</ul>' + (cur.length >= 4 ? '<p class="k-small">The comparison is full (four). Remove one to add another.</p>' : '')) + '</div>'; }
  const form = cols.length >= 4 ? '' : '<form class="kform" role="search" method="get" action="' + base + '#results"><p><label>' + (cols.length ? 'Add another building or project' : 'Find the first building or project') + ' <input type="search" name="q" minlength="3" maxlength="80" required placeholder="Name, street or developer" value="' + esc(q) + '"></label>' +
    '<select name="reg" aria-label="Register">' + REGSEL.map(r => '<option value="' + r[0] + '"' + (r[0] === reg ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select><button class="btn btn-hi" type="submit">Search</button></p>' + (cur.length ? '<input type="hidden" name="p" value="' + esc(cur.join(',')) + '">' : '') + '</form>';
  const ex = cols.length ? '' : '<h2>Ready comparisons</h2><ul class="kbiz-t">' + EXAMPLES.map(e => '<li><a href="' + link(e[1]) + '"><b>' + esc(e[0]) + '</b></a><br>' + e[1].length + ' records, side by side</li>').join('') + '</ul>';
  const lead = 'Put up to four buildings or projects from the official registers side by side: who is behind each one, how many homes, the dates the register gives and, for Malaysia, whether the completion certificate came before or after the date promised in the sale agreement.';
  const body = '<header class="kgen-h"><div class="wrap"><p class="eyebrow">Official registers</p><h1>Compare buildings and projects from the registers</h1><p class="lead">' + lead + '</p>' +
    '<nav class="kchips" aria-label="Registers"><a href="/projects/registry/">Malaysia</a><a href="/projects/florida-condos/">Florida</a><a href="/projects/new-york-buildings/">New York City</a><a href="/projects/sydney-strata/">New South Wales</a><a href="/compare/">Compare off-plan projects we research</a></nav></div></header>' +
    '<section class="kgen"><div class="wrap"><article class="kcmp-a">' + (miss.length ? '<p class="kflag" role="note">Not found in any register we publish: ' + miss.map(esc).join(', ') + '.</p>' : '') + table + form + found + ex +
    '<h2>How to use it</h2><ul><li>Open any register page and press Compare, or search here by name, street or developer.</li><li>The address of this page keeps your selection: copy it to share the same comparison.</li><li>Malaysian records carry the promise and the delivery: the possession date in the sale agreement and the date of the completion certificate.</li></ul>' +
    '<p class="k-small">Sources: KPKT TEDUH (Malaysia), Florida DBPR, NYC Department of Buildings, NSW strata plan register. Spot an error? <a href="/corrections/">Send a correction</a>.</p></article></div></section>';
  const has = cols.length > 0;
  return { title: (has ? cols.map(c => c.x.n).join(' vs ').slice(0, 80) + ': register comparison' : 'Compare buildings and projects from official registers') + ' | Kolaboro', desc: lead.slice(0, 155), canon: url, body, noindex: has || !!q, alt: () => url, enOnly: true, lastmod: '2026-12-07',
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebApplication', name: 'Register comparison', url, applicationCategory: 'ReferenceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }, crumbs([['Kolaboro', '/'], ['Compare', '/compare/'], ['Registers', base]])] } };
}

// ---------------------------------------------------------------- 2. Bahasa Melayu
const MON_MS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'], EN2MS = { Jan: 'Jan', Feb: 'Feb', Mar: 'Mac', Apr: 'Apr', May: 'Mei', Jun: 'Jun', Jul: 'Jul', Aug: 'Ogos', Sep: 'Sep', Oct: 'Okt', Nov: 'Nov', Dec: 'Dis' };
const fdm = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON_MS[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const dms = s => String(s).replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g, (m, d, mo, y) => d + ' ' + EN2MS[mo] + ' ' + y);
const TYPE_MS = { 'terraced house': 'rumah teres', 'semi-detached house': 'rumah berkembar', 'detached house': 'rumah sesebuah', 'apartment or condominium': 'pangsapuri atau kondominium', 'serviced apartment': 'pangsapuri servis', 'cluster house': 'rumah kluster',
  'townhouse': 'rumah bandar', 'shophouse': 'rumah kedai', 'soho unit': 'unit SOHO', 'suite apartment': 'pangsapuri suite', 'gated house': 'rumah berpagar', 'type not given': 'jenis tidak dinyatakan' };
const tyMs = t => { t = String(t || ''); const b = t.replace(/ \(.*/, ''); return (TYPE_MS[b.toLowerCase()] || b) + t.slice(b.length).replace(/storeys?/g, 'tingkat'); };
const flMs = s => { s = String(s);
  let m = /^Completion certificate dated (\d+) months? after the possession date in the sale and purchase agreement \(KPKT register, read ([^)]+)\)$/.exec(s);
  if (m) return 'Perakuan siap bertarikh ' + m[1] + ' bulan selepas tarikh milikan kosong dalam perjanjian jual beli (daftar KPKT, dibaca ' + dms(m[2]) + ')';
  m = /^Possession date extended from the original agreement date(?: ([^(]+?))? \(KPKT register, read ([^)]+)\)$/.exec(s);
  if (m) return 'Tarikh milikan kosong dilanjutkan daripada tarikh asal dalam perjanjian' + (m[1] ? ', ' + dms(m[1]) : '') + ' (daftar KPKT, dibaca ' + dms(m[2]) + ')';
  m = /^Listed by the housing ministry \(KPKT\) as an abandoned project \(TEDUH, read ([^)]+)\)$/.exec(s);
  if (m) return 'Disenaraikan oleh Kementerian Perumahan dan Kerajaan Tempatan (KPKT) sebagai projek terbengkalai (TEDUH, dibaca ' + dms(m[1]) + ')';
  return s; };
const srcMs = s => { s = String(s); const m = /^KPKT TEDUH project record (.+)$/.exec(s); return m ? 'Rekod projek TEDUH KPKT ' + m[1] : s === 'TEDUH progress search' ? 'Semakan status kemajuan TEDUH' : s === 'Brochure filed with the permit' ? 'Risalah yang difailkan bersama permit' : s; };
const clip = (t, n) => { t = String(t); if (t.length <= n) return t; const c = t.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ') > 60 ? c.lastIndexOf(' ') : n - 1).replace(/[,;:.]$/, '') + '…'; };
const DPS_MS = { 'wound up': 'digulung' };
const SPA_MS = { 'Jadual G': ' (borang berkanun untuk rumah bertanah)', 'Jadual H': ' (borang berkanun untuk hartanah strata)', 'Jadual I': ' (borang berkanun, Sabah atau Sarawak)', 'Jadual J': ' (borang berkanun, Sabah atau Sarawak)' };
const rowM = (k, v) => v ? '<tr><th scope="row">' + esc(k) + '</th><td>' + v + '</td></tr>' : '';
export function rgPageMs(x, slug, rel) {
  let bad = ''; if (x.done && x.done > (x.rd || today())) { bad = x.done; x = Object.assign({}, x, { done: null }); }
  const url = ORIGIN + '/ms/projects/' + slug + '/', en = ORIGIN + '/projects/' + slug + '/', nm = esc(x.n), dvn = devName(x.dv);
  const certN = x.cert === 'CCC' ? 'Perakuan Siap dan Pematuhan (CCC)' : x.cert === 'CFO' ? 'Sijil Layak Menduduki (CFO)' : '';
  const st = x.st === 'abandoned' ? 'terbengkalai (senarai projek terbengkalai KPKT)' : x.st === 'completed' ? 'siap' + (certN ? ', dengan ' + certN : '') : esc(x.st || '');
  let gap = '';
  if (x.st === 'completed' && x.vp && x.done) { const g = monthsBetween(x.vp, x.done);
    gap = g > 0 ? 'Perakuan siap bertarikh ' + g + ' bulan selepas tarikh milikan kosong dalam perjanjian jual beli.' : g < 0 ? 'Perakuan siap bertarikh ' + (-g) + ' bulan sebelum tarikh milikan kosong dalam perjanjian jual beli.' : 'Perakuan siap bertarikh pada bulan yang sama dengan tarikh milikan kosong dalam perjanjian jual beli.'; }
  const ty0 = x.ty && x.ty.length ? String(x.ty[0]).replace(/ \(.*/, '').toLowerCase() : '';
  const quick = nm + ' ialah projek ' + (ty0 && ty0 !== 'type not given' ? esc(TYPE_MS[ty0] || ty0) : 'perumahan') + ' di ' + esc(x.ar) + ' oleh ' + esc(dvn || 'pemaju yang tidak dinamakan dalam daftar') + '. ' +
    'Kementerian Perumahan dan Kerajaan Tempatan (KPKT) menyenaraikannya sebagai ' + st + (x.done ? ' (' + fdm(x.done) + ')' : '') + '. ' + gap;
  const types = (x.ty || []).map(t => esc(tyMs(t))).join(', ');
  const tbl = '<table class="kfacts"><tbody>' + rowM('Pemaju', esc(x.dv || '') + (x.dvp && x.dvp !== x.dv ? ' (sebahagian daripada ' + esc(x.dvp) + ')' : '')) + rowM('Lokasi', esc(x.ar)) + rowM('Status dalam daftar', st) +
    rowM('Unit', x.u ? String(x.u) + (types ? ' (' + types + ')' : '') : types) + rowM('Harga yang disenaraikan', x.pmin ? 'RM ' + n0(x.pmin) + (x.pmax && x.pmax !== x.pmin ? ' hingga RM ' + n0(x.pmax) : '') : '') +
    rowM('Permit iklan dan jualan', x.pm ? esc(x.pm) + (x.pa ? ' (' + fdm(x.pa) + ' hingga ' + fdm(x.pb) + ')' : '') : '') + rowM('Perjanjian jual beli', x.spa ? esc(x.spa) + (SPA_MS[x.spa] || '') : '') +
    rowM('Tarikh milikan kosong dalam perjanjian', x.vp ? fdm(x.vp) + (x.vpx ? ' (dilanjutkan)' : '') : '') +
    rowM('Perakuan siap', x.done ? fdm(x.done) + (x.cert ? ' (' + esc(x.cert) + ')' : '') : bad ? fdm(bad) + ' seperti yang tertulis dalam daftar. Tarikh itu berada pada masa hadapan, jadi kemungkinan besar ia kesilapan menaip dalam daftar dan tiada pengiraan di halaman ini menggunakannya.' : '') +
    rowM('Kemajuan pembinaan', x.prog != null ? esc(String(x.prog)) + '% (laporan 7(f) KPKT)' : '') + '</tbody></table>';
  const flags = (x.fl || []).length ? '<div class="kflag" role="note"><h2>Dalam rekod</h2><ul>' + x.fl.map(f => '<li>' + esc(flMs(f)) + '</li>').join('') + '</ul></div>' : '';
  const rwH = x.rw && x.rw.length ? '<h2>Unit, saiz dan harga</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Jenis</th><th>Tingkat</th><th>Bilik tidur / bilik mandi</th><th>Luas binaan</th><th>Unit</th><th>Harga yang disenaraikan</th><th>Harga semeter persegi</th><th>Siap dibina</th><th>Perakuan</th></tr></thead><tbody>' +
    x.rw.map(r => { const ppm = r[4] && r[6] ? Math.round(r[6] / r[4]) : null; return '<tr><td>' + esc(tyMs(r[0])) + '</td><td>' + esc(r[1] || '') + '</td><td>' + (r[2] || r[3] ? (r[2] || '?') + ' / ' + (r[3] || '?') : '') + '</td><td>' + (r[4] ? n0(r[4]) + ' m² (' + n0(r[4] * 10.7639) + ' kaki persegi)' : '') + '</td><td>' + (r[5] || '') + '</td><td>' + (r[6] ? 'RM ' + n0(r[6]) + (r[7] && r[7] !== r[6] ? ' hingga ' + n0(r[7]) : '') : '') + '</td><td>' + (ppm ? 'RM ' + n0(ppm) : '') + '</td><td>' + (r[8] != null ? n0(r[8]) + '%' : '') + '</td><td>' + (r[9] ? fdm(r[9]) : '') + '</td></tr>'; }).join('') +
    '</tbody></table></div><p class="k-small">Harga yang disenaraikan ialah julat harga pemaju yang difailkan untuk permit, bukan harga jualan semula. Harga semeter persegi menggunakan harga terendah yang disenaraikan dan luas binaan dalam daftar.</p>' : '';
  const lateD = x.done && x.vp ? Math.round((Date.parse(x.done) - Date.parse(x.vp)) / 86400000) : 0;
  const ladH = x.st === 'completed' && lateD > 0 && x.pmin && /Jadual [GH]/.test(x.spa || '') ? '<h3>Apa yang boleh dituntut oleh pembeli jika rumah lewat diserahkan</h3><p>Perjanjian berkanun ' + esc(x.spa) + ' mewajibkan pemaju membayar ganti rugi kelewatan penyerahan (LAD) sebanyak 10% setahun daripada harga belian, dikira hari demi hari. Bagi ' + lateD + ' hari antara tarikh milikan kosong yang dipersetujui dengan tarikh perakuan siap, pembeli pada harga terendah yang disenaraikan (RM ' + n0(x.pmin) + ') layak menuntut kira-kira <b>RM ' + n0(x.pmin * 0.10 * lateD / 365) + '</b>. Jumlah sebenar dikira hingga hari pembeli menerima milikan kosong, menggunakan harga dalam perjanjian pembeli itu sendiri, dan dikurangkan oleh sebarang lanjutan masa yang diluluskan oleh kementerian' + (x.spx ? ' (projek ini mempunyai lanjutan ' + x.spx + ' bulan)' : '') + '. Ini hanyalah ilustrasi, bukan nasihat undang-undang. <a href="/projects/registry-lad/?price=' + Math.round(x.pmin) + '&amp;form=' + (x.spa === 'Jadual H' ? 'H' : 'G') + (x.spd ? '&amp;spa=' + x.spd : '') + (x.done ? '&amp;vp=' + x.done : '') + '">Kira untuk unit anda</a> (kalkulator dalam bahasa Inggeris).</p>' : '';
  const spaH = (x.spo || x.spd || x.spx) ? '<h2>Apa yang dijanjikan dalam perjanjian jual beli</h2><ul>' + (x.spd ? '<li>Perjanjian jual beli pertama ditandatangani: ' + fdm(x.spd) + '</li>' : '') + (x.spo ? '<li>Tempoh pembinaan dalam perjanjian: ' + x.spo + ' bulan' + (x.spa === 'Jadual H' ? ' (tempoh standard dalam borang berkanun Jadual H ialah 36 bulan)' : x.spa === 'Jadual G' ? ' (tempoh standard dalam borang berkanun Jadual G ialah 24 bulan)' : '') + '</li>' : '') + (x.vp ? '<li>Tarikh milikan kosong: ' + fdm(x.vp) + (x.vpx ? ' (selepas lanjutan)' : '') + '</li>' : '') + (x.spx ? '<li>Lanjutan masa yang diluluskan oleh kementerian: ' + x.spx + ' bulan. Pembeli biasanya tidak mendapat pampasan kelewatan bagi tempoh lanjutan yang diluluskan.</li>' : '') + (x.done ? '<li>Perakuan siap (' + esc(x.cert || 'CCC') + '): ' + fdm(x.done) + '</li>' : '') + '</ul>' + ladH : ladH;
  const geoH = x.ge ? '<h2>Lokasi</h2><p>' + esc(x.ar || '') + '. Koordinat dalam daftar: ' + x.ge[0] + ', ' + x.ge[1] + '. <a href="https://www.openstreetmap.org/?mlat=' + x.ge[0] + '&amp;mlon=' + x.ge[1] + '#map=16/' + x.ge[0] + '/' + x.ge[1] + '" rel="nofollow noopener">Buka peta</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=' + x.ge[0] + '%2C' + x.ge[1] + '" rel="nofollow noopener">Google Maps</a></p>' +
    (x.nb && x.nb.length ? '<h3>Projek lain dalam lingkungan 3 km dalam daftar</h3><ul>' + x.nb.map(r => '<li><a href="/ms/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>, ' + r[2] + ' km' + (r[3] === 'abandoned' ? ' (terbengkalai)' : r[4] ? ' (perakuan ' + esc(r[4]) + ')' : '') + '</li>').join('') + '</ul>' : '') : '';
  const dvH = x.dv ? '<h2>Pemaju dalam daftar</h2><ul><li>Pemaju perumahan berlesen: ' + esc(x.dv) + (x.dps ? ' (status dalam daftar: <b>' + esc(DPS_MS[x.dps] || x.dps) + '</b>)' : '') + '</li>' + (x.dl ? '<li>Lesen pemaju terkini bagi projek ini: ' + esc(x.dl[0]) + (x.dl[1] ? ', ' + fdm(x.dl[1]) + ' hingga ' + fdm(x.dl[2]) : '') + '</li>' : '') + (x.dnp ? '<li>Bilangan projek pemaju ini menurut daftar: ' + x.dnp + '</li>' : '') + (x.dof ? '<li>Daftar menandakan pemaju ini sebagai “Ada Kesalahan”. Daftar tidak menyatakan projek yang mana atau bila; tanya pemaju dan semak senarai kementerian sebelum anda membayar.</li>' : '<li>Tiada kesalahan direkodkan bagi pemaju ini dalam daftar.</li>') + (x.dw ? '<li>Laman web dalam daftar: <a href="' + esc(x.dw) + '" rel="nofollow noopener">' + esc(x.dw.replace(/^https?:\/\//, '')) + '</a></li>' : '') + '</ul>' : '';
  const src = rwH + spaH + geoH + dvH + '<h2>Sumber</h2><ul class="ksrc">' + (x.src || []).map(s => '<li><a href="' + esc(s[1]) + '" rel="nofollow noopener">' + esc(srcMs(s[0])) + '</a>, dibaca ' + fdm(x.rd) + '</li>').join('') + '</ul>';
  const recH = '<p>' + (x.ds ? 'Rekod penyerahan pemaju ini bagi semua projeknya: <a href="/projects/registry-dev-' + esc(x.ds) + '/">' + esc(dvn) + '</a>. ' : '') + (x.as ? 'Kadar asas daerah: <a href="/projects/registry-area-' + esc(x.as) + '/">' + esc(x.ar) + '</a>. ' : '') + '<a href="/projects/registry-risk/?' + (x.ds ? 'developer=' + encodeURIComponent(x.ds) : '') + (x.as ? (x.ds ? '&amp;' : '') + 'area=' + encodeURIComponent(x.as) : '') + '">Kadar asas kelewatan</a>. <span class="k-small">(Pautan ini membuka halaman dalam bahasa Inggeris.)</span></p>';
  const relH = rel && rel.length ? '<h2>Projek lain oleh ' + esc(dvn) + ' dalam daftar</h2><ul>' + rel.map(r => '<li><a href="/ms/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a>' + (r[2] ? ', ' + esc(r[2]) : '') + (r[4] ? ' (perakuan ' + fdm(r[4]) + ')' : r[3] === 'abandoned' ? ' (terbengkalai)' : '') + '</li>').join('') + '</ul>' : '';
  const mkS = String(x.mk || 'Malaysia').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const mk = recH + relH + '<p>Lebih banyak projek dalam <a href="/ms/projects/registry-' + mkS + '/">senarai daftar ' + esc(x.mk || 'Malaysia') + '</a>. Membeli hartanah yang belum siap? <a href="/check/">Semak projek sebelum anda membayar</a> (dalam bahasa Inggeris).</p>';
  const H = (() => { let h = 0; for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; })();
  const gm = x.vp && x.done ? Math.round((Date.parse(x.done) - Date.parse(x.vp)) / 2630016000) : null;
  const onTime = x.st === 'abandoned' ? 'Tidak. Daftar menyenaraikan ' + nm + ' sebagai projek terbengkalai' + (x.u ? ', dengan ' + x.u + ' unit' : '') + '.'
    : bad ? 'Daftar menyenaraikan ' + nm + ' sebagai siap, tetapi tarikh perakuan yang ditunjukkan (' + fdm(bad) + ') berada pada masa hadapan. Itu kesilapan menaip dalam daftar, jadi jurangnya tidak dapat dikira.'
    : gm == null ? 'Daftar menunjukkan ' + (x.done ? 'perakuan siap bertarikh ' + fdm(x.done) : 'tiada perakuan siap lagi') + (x.vp ? ' dan tarikh milikan kosong ' + fdm(x.vp) : '') + ', jadi jurangnya tidak dapat dikira.'
    : gm >= 1 ? 'Tidak mengikut tarikh yang dipersetujui. Perakuan siap (' + fdm(x.done) + ') dikeluarkan ' + gm + ' bulan selepas tarikh milikan kosong dalam perjanjian jual beli (' + fdm(x.vp) + (x.vpx ? ', iaitu tarikh yang sudah pun dilanjutkan' : '') + ').'
    : 'Ya. Perakuan siap (' + fdm(x.done) + ') bertarikh ' + (gm <= -1 ? (-gm) + ' bulan sebelum' : 'pada bulan yang sama dengan') + ' tarikh milikan kosong dalam perjanjian jual beli (' + fdm(x.vp) + ')' + (x.vpx ? ', walaupun tarikh itu pernah dilanjutkan sekali' : '') + '.';
  const dvRec = x.dst && x.dst[1] ? esc(dvn) + ' mempunyai ' + x.dst[0] + ' projek dalam daftar; ' + (x.dst[1] - x.dst[2]) + ' daripada ' + x.dst[1] + ' projek yang mempunyai kedua-dua tarikh mendapat perakuan siap pada atau sebelum tarikh yang dipersetujui, ' + (x.dst[3] ? x.dst[3] + ' lewat setahun atau lebih' : 'tiada yang lewat setahun atau lebih') + (x.dst[4] ? ', dan ' + x.dst[4] + ' disenaraikan sebagai terbengkalai' : '') + '.' : dvn ? esc(dvn) + ' tidak mempunyai projek lain yang bertarikh dalam daftar.' : 'Daftar tidak menamakan pemaju.';
  const opener = ['Membaca ulasan ' + nm + ' sebelum membeli unit di sana?', 'Mencari ulasan dan pendapat tentang ' + nm + '?', 'Membandingkan ulasan ' + nm + ' di forum dan portal hartanah?'][H % 3];
  const QA = [
    ['Apa kata ulasan tentang ' + x.n + '?', opener + ' Ulasan pemilik dan perbincangan di forum memberitahu anda bagaimana rasanya tinggal di sesuatu tempat: kemasan, pengurusan, jiran. Kolaboro tidak mengumpul ulasan itu dan tidak memberi penarafan kepada projek ini. Kami menambah perkara yang jarang ditunjukkan oleh ulasan, iaitu rekod penyerahan rasmi. ' + onTime.replace(/^(?:Ya|Tidak|Tidak mengikut tarikh yang dipersetujui)\. /, '')],
    ['Adakah ' + x.n + ' disiapkan mengikut jadual?', onTime],
    ['Adakah ' + (dvn || 'pemaju ini') + ' pemaju yang boleh dipercayai?', dvRec + (x.ds ? ' Senarai penuh ada di halaman rekod pemaju.' : '')],
    ...(x.rw && x.rw.some(r => r[6]) ? [['Berapakah harga unit di ' + x.n + '?', 'Pemaju memfailkan harga dari RM ' + n0(Math.min(...x.rw.filter(r => r[6]).map(r => r[6]))) + ' hingga RM ' + n0(Math.max(...x.rw.map(r => r[7] || r[6] || 0))) + ' untuk ' + (x.u ? x.u + ' unit' : 'unitnya') + (x.rw.some(r => r[4] && r[6]) ? ', kira-kira RM ' + n0(Math.min(...x.rw.filter(r => r[4] && r[6]).map(r => r[6] / r[4]))) + ' semeter persegi pada harga terendah' : '') + '. Harga jualan semula hari ini mungkin berbeza.']] : []),
    ...(x.dof || x.dps ? [['Adakah pemaju ' + x.n + ' mempunyai sebarang rekod dalam daftar?', (x.dps ? 'Daftar menyenaraikan ' + esc(x.dv) + ' sebagai ' + esc(DPS_MS[x.dps] || x.dps) + '. ' : '') + (x.dof ? 'Daftar ' + (x.dps ? 'juga ' : '') + 'menandakan pemaju ini sebagai mempunyai kesalahan yang direkodkan di bawah undang-undang perumahan, tanpa menyatakan kesalahan yang mana.' : '')]] : []),
    ['Di manakah saya boleh menyemak ' + x.n + ' sendiri?', 'Dalam daftar TEDUH KPKT' + (x.id ? ' (projek ' + esc(x.id) + ')' : '') + (x.pm ? ', permit ' + esc(x.pm) : '') + '. Pautannya ada di bawah Sumber pada halaman ini, bersama tarikh kami membacanya.']
  ];
  const strip = t => String(t).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const faqH = '<section class="kfaq"><h2>' + nm + ': ulasan dan soalan yang sering ditanya pembeli</h2>' + QA.map((q, i) => '<h3>' + esc(q[0]) + '</h3><p>' + q[1] + (i === 2 && x.ds ? ' <a href="/projects/registry-dev-' + esc(x.ds) + '/">Rekod penyerahan ' + esc(dvn) + '</a> (dalam bahasa Inggeris).' : '') + '</p>').join('') + '</section>';
  const body = '<article class="kprj kprj-rg" lang="ms"><nav class="crumb" aria-label="Laluan"><a href="/" lang="en">Kolaboro</a> › <a href="/ms/projects/registry-' + mkS + '/">' + esc(x.mk || 'Malaysia') + '</a> › <span>' + nm + '</span></nav>' +
    '<h1>' + nm + '</h1><p class="klang"><span lang="ms">Bahasa Melayu</span> · <a href="/projects/' + esc(slug) + '/" hreflang="en" lang="en">English</a></p><p class="kq">' + quick + '</p>' + flags + '<h2>Apa yang dinyatakan dalam daftar</h2>' + tbl +
    '<p class="kmeta">Dibaca daripada daftar rasmi pada ' + fdm(x.rd) + '. Kolaboro menyalin fakta ini bersama sumbernya dan tidak memberi markah atau menilai projek ini. Pemaju dan pembeli boleh <a href="/corrections/">menghantar pembetulan</a>. Sekiranya terjemahan ini berbeza daripada daftar, rekod dalam daftar hendaklah diguna pakai.</p>' + faqH + src + mk + '</article>';
  const nmT = x.n.length > 34 ? x.n.slice(0, 33).trim() + '…' : x.n;
  const title = nmT + (x.st === 'abandoned' ? ': ulasan, projek terbengkalai' : gm == null ? ': ulasan dan rekod penyerahan' : ': ulasan, siap ikut jadual?') + ' | Kolaboro';
  const desc = clip(x.n + ': ulasan berdasarkan daftar rasmi TEDUH KPKT. ' + (x.dv ? 'Pemaju ' + devName(x.dv) + ', ' : '') + x.ar + ': ' + (x.st === 'completed' ? 'siap' + (x.done ? ' ' + fdm(x.done) : '') : 'terbengkalai') + (x.vp ? '; milikan kosong dijanjikan ' + fdm(x.vp) : '') + '.', 158);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Residence', '@id': url + '#place', name: x.n, url, inLanguage: 'ms', ...(x.pm ? { identifier: { '@type': 'PropertyValue', propertyID: 'Permit iklan dan jualan (Malaysia)', value: x.pm } } : {}), ...(x.rd ? { dateModified: x.rd } : {}), address: { '@type': 'PostalAddress', addressLocality: x.ar, addressCountry: x.cc || 'MY' }, ...(x.ge ? { geo: { '@type': 'GeoCoordinates', latitude: x.ge[0], longitude: x.ge[1] } } : {}), ...(x.u ? { numberOfAccommodationUnits: x.u } : {}), ...(x.dv ? { provider: { '@type': 'Organization', name: x.dv } } : {}), isBasedOn: (x.src || []).map(s => s[1]) },
    crumbs([['Kolaboro', '/'], [x.mk || 'Malaysia', '/ms/projects/registry-' + mkS + '/'], [x.n, '/ms/projects/' + slug + '/']]),
    { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: 'ms', mainEntity: QA.map(q => ({ '@type': 'Question', name: strip(q[0]), acceptedAnswer: { '@type': 'Answer', text: strip(q[1]) } })) }] };
  return { title, desc, canon: url, body, ld, lastmod: x.lm || x.rd || '2026-12-07', alt: () => en, enOnly: true, hl: [['en', en], ['ms', url], ['x-default', en]] };
}
const PER = 200;
export async function msIndex(env, key) {
  const R = await import('./kbx_rg.js'), I = await R.rgIdx(env); if (!I || I.v !== 1) return null;
  const mkSlug = m => String(m).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), mks = Object.entries(I.by_market || {});
  const m = /^registry-([a-z0-9-]+?)(?:-(\d{1,3}))?$/.exec(key); if (!m) return null;
  const hit = mks.find(([mk]) => mkSlug(mk) === m[1]); if (!hit) return null;
  const pg = m[2] ? +m[2] : 1; if (m[2] === '1') return null;
  const L = await R.rgList(env, m[1]); if (!L || !Array.isArray(L.rows)) return null;
  const pages = Math.max(1, Math.ceil(L.rows.length / PER)); if (pg > pages) return null;
  const base = '/ms/projects/registry-' + m[1], url = ORIGIN + base + (pg > 1 ? '-' + pg : '') + '/', enU = ORIGIN + '/projects/registry-' + m[1] + (pg > 1 ? '-' + pg : '') + '/';
  const T0 = today(), badD = r => r[4] && r[4] > T0, rows = (L.rows.some(badD) ? L.rows.filter(r => !badD(r)).concat(L.rows.filter(badD)) : L.rows).slice((pg - 1) * PER, pg * PER);
  const nav = pages > 1 ? '<nav class="pager" aria-label="Halaman">' + (pg > 1 ? '<a rel="prev" class="pg-step" href="' + base + (pg > 2 ? '-' + (pg - 1) : '') + '/">‹</a> ' : '') + Array.from({ length: pages }, (_, i) => i + 1).filter(i => pages <= 12 || i === 1 || i === pages || Math.abs(i - pg) <= 2).map((i, k, a) => (k && i - a[k - 1] > 1 ? '<span class="pg-gap" aria-hidden="true">…</span> ' : '') + (i === pg ? '<b aria-current="page">' + i + '</b>' : '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>')).join(' ') + (pg < pages ? ' <a rel="next" class="pg-step" href="' + base + '-' + (pg + 1) + '/">›</a>' : '') + (pages > 12 ? ' <details class="pg-all"><summary>Semua ' + pages + ' halaman</summary><p>' + Array.from({ length: pages }, (_, i) => i + 1).map(i => '<a href="' + base + (i > 1 ? '-' + i : '') + '/">' + i + '</a>').join(' ') + '</p></details>' : '') + '</nav>' : '';
  const tbl = '<table class="kfacts"><thead><tr><th>Projek</th><th>Kawasan</th><th>Status</th><th>Perakuan siap</th><th>Pemaju</th></tr></thead><tbody>' +
    rows.map(r => '<tr><td><a href="/ms/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2] || '') + '</td><td>' + (r[3] === 'completed' ? 'siap' : r[3] === 'abandoned' ? 'terbengkalai' : esc(r[3] || '')) + '</td><td>' + (r[4] ? fdm(r[4]) + (badD(r) ? ' (seperti dalam daftar)' : '') : '') + '</td><td>' + esc(r[5] || '') + '</td></tr>').join('') + '</tbody></table>';
  const t = 'Projek perumahan di ' + hit[0] + ' daripada daftar rasmi' + (pg > 1 ? ', halaman ' + pg : '');
  const others = mks.filter(([mk]) => mkSlug(mk) !== m[1]).map(([mk, n]) => '<a href="/ms/projects/registry-' + mkSlug(mk) + '/">' + esc(mk) + ' (' + n0(n) + ')</a>').join(' · ');
  const body = '<article lang="ms"><h1>' + esc(t) + '</h1><p class="klang"><span lang="ms">Bahasa Melayu</span> · <a href="' + enU.replace(ORIGIN, '') + '" hreflang="en" lang="en">English</a></p><p class="lead">' + n0(L.rows.length) + ' projek perumahan di ' + esc(hit[0]) + ' daripada daftar TEDUH Kementerian Perumahan dan Kerajaan Tempatan (teduh.kpkt.gov.my), dibaca pada ' + fdm(I.updated) + '. Setiap projek mempunyai halaman sendiri: pemaju, permit, tarikh milikan kosong yang dijanjikan dalam perjanjian jual beli dan tarikh perakuan siap. Perakuan siap terbaharu dahulu.' + (pages > 1 ? ' Halaman ' + pg + ' daripada ' + pages + '.' : '') + '</p>' + nav + tbl + nav +
    '<p>' + (others ? 'Senarai lain: ' + others + '. ' : '') + 'Carian, rekod pemaju dan kalkulator pampasan kelewatan ada dalam bahasa Inggeris: <a href="/projects/registry-search/">carian daftar</a> · <a href="/projects/registry-developers/">rekod pemaju</a> · <a href="/projects/registry-lad/">kalkulator LAD</a> · <a href="/compare/registers/">bandingkan projek</a>.</p></article>';
  return { title: t + ' | Kolaboro', desc: (n0(L.rows.length) + ' projek perumahan siap dan terbengkalai di ' + hit[0] + ' dengan permit, tarikh milikan kosong yang dijanjikan dan tarikh perakuan siap, daripada daftar TEDUH KPKT.').slice(0, 158), canon: url, body,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', '@id': url, name: t, url, inLanguage: 'ms' }, crumbs([['Kolaboro', '/'], [hit[0], base + '/']])] }, lastmod: I.updated, alt: () => enU, enOnly: true, hl: [['en', enU], ['ms', url], ['x-default', enU]] };
}

// ---------------------------------------------------------------- routing
const MS_V = 'ms1';   // bump to drop every cached Malay page
async function msOut(pg, shell) {
  const N = await import('./kbx_named.js');
  const html = await N.assemble(pg, 'en', await shell('/how-we-score/'));
  return await new HTMLRewriter().on('main', { element(e) { e.setAttribute('lang', 'ms'); } }).on('meta[property="og:locale"]', { element(e) { e.setAttribute('content', 'ms_MY'); } })
    .transform(new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })).text();
}
const htmlRes = (html, lm, lang, maxAge, extra) => new Response(html, { headers: Object.assign({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=' + maxAge, 'content-language': lang, 'last-modified': new Date((lm || '2026-12-07') + 'T00:00:00Z').toUTCString() }, extra || {}) });
export async function handle(req, u, env, ctx, shell) {
  const p = u.pathname;
  if (!p.endsWith('/')) return new Response(null, { status: 301, headers: { location: p + '/' + u.search, 'cache-control': 'public, max-age=86400' } });
  if (p === '/ms/' || p === '/ms/projects/') return new Response(null, { status: 302, headers: { location: '/ms/projects/registry-malaysia/', 'cache-control': 'public, max-age=3600' } });
  if (p === '/compare/registers/') {
    const pg = await comparePage(env, u), N = await import('./kbx_named.js');
    return htmlRes(await N.assemble(pg, 'en', await shell('/how-we-score/')), pg.lastmod, 'en', u.search ? 120 : 600, pg.noindex ? { 'x-robots-tag': 'noindex, follow' } : null);
  }
  const key = p.slice('/ms/projects/'.length, -1);
  const ck = typeof caches !== 'undefined' ? new Request(ORIGIN + '/__p61/' + MS_V + '/' + key) : null;
  if (ck) { try { const hit = await caches.default.match(ck); if (hit) return htmlRes(await hit.text(), hit.headers.get('x-lm') || '', 'ms', 600); } catch (e) {} }
  let pg = null;
  if (/^registry-/.test(key)) pg = await msIndex(env, key);
  else { const R = await import('./kbx_rg.js'), x = await R.rgGet(env, key); if (x) pg = rgPageMs(x, key, await R.rgRelated(env, x, key).catch(() => [])); }
  if (!pg) return /^registry-/.test(key) ? null : new Response(null, { status: 302, headers: { location: '/projects/' + key + '/', 'cache-control': 'public, max-age=600' } });   // not a register record: the English page decides (named project, other register, or 404)
  const html = await msOut(pg, shell);
  if (ck && ctx && ctx.waitUntil) ctx.waitUntil(caches.default.put(ck, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=86400', 'x-lm': pg.lastmod || '' } })).catch(() => {}));
  return htmlRes(html, pg.lastmod, 'ms', 600);
}
export async function msSitemap(env) {
  const R = await import('./kbx_rg.js'), I = await R.rgIdx(env); if (!I || !Array.isArray(I.s)) return [];
  const mkSlug = m => String(m).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), out = [];
  for (const [m, n] of Object.entries(I.by_market || {})) for (let i = 1; i <= Math.ceil(n / PER); i++) out.push({ loc: ORIGIN + '/ms/projects/registry-' + mkSlug(m) + (i > 1 ? '-' + i : '') + '/', lastmod: I.updated });
  return out.concat(I.s.slice(0, 49000 - out.length).map(r => ({ loc: ORIGIN + '/ms/projects/' + r[0] + '/', lastmod: r[1] })));
}
