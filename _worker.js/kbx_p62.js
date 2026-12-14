// kolaboro.com p62 (14 Dec 2026): list pages built from the official registers we already publish.
//   /projects/florida-condos-milestone/ and /projects/florida-condos-milestone-<2026..2030>/  condominiums whose register date turns 30 that year
//   /projects/new-york-buildings-permit-times/   days from filing to approval at the NYC Department of Buildings
//   /projects/sydney-strata-since-2018/          NSW strata plans registered since 1 January 2018
// Data: /data/p62/*.json (open/p62-build.py reads the published stores). Every figure is computed from those files.
const ORIGIN = 'https://kolaboro.com';
export const PATHS = /^\/projects\/(?:florida-condos-milestone(?:-20(?:2[6-9]|30))?|new-york-buildings-permit-times|sydney-strata-since-2018)\/?$/;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const crumbs = a => ({ '@type': 'BreadcrumbList', itemListElement: a.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: ORIGIN + c[1] })) });
const J = new Map();
async function aj(env, f) {
  let p = J.get(f);
  if (!p) { p = env.ASSETS.fetch(new Request(ORIGIN + '/_s/kolaboro.com/data/p62/' + f)).then(r => r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.json() : null).catch(() => null); J.set(f, p); }
  const v = await p; if (!v) J.delete(f); return v;
}
const YEARS = ['2026', '2027', '2028', '2029', '2030'];
const nav = cur => '<nav class="kchips" aria-label="Register lists">' + [['/projects/florida-condos-milestone/', 'Florida: milestone inspections by year'], ['/projects/new-york-buildings-permit-times/', 'New York: permit times'], ['/projects/sydney-strata-since-2018/', 'Sydney: strata since 2018'], ['/compare/registers/', 'Compare buildings']].map(([h, t]) => '<a href="' + h + '"' + (h === cur ? ' aria-current="page"' : '') + '>' + esc(t) + '</a>').join('') + '</nav>';
const cta = '<aside class="kp62-cta"><h2>Buying in one of these buildings?</h2><p>Open its page for every fact the register holds, then ask us for a pre-purchase check: a local agent, the documents read against the register and a written report before you pay.</p><p><a class="btn btn-hi" href="/book/?s=check#kreq" data-ev="p62_cta">Request a check</a> <a class="btn btn-line" href="/report/sample/">See a sample report</a></p></aside>';

export async function flPage(env, year) {
  const D = await aj(env, 'fl-ms.json'); if (!D || D.v !== 1) return null;
  const canon = ORIGIN + '/projects/florida-condos-milestone' + (year ? '-' + year : '') + '/';
  const rule = '<p>Florida law (section 553.899, Florida Statutes, after the 2021 Surfside collapse) requires a milestone structural inspection of condominium and cooperative buildings three or more habitable storeys high by 31 December of the year the building turns 30, counted from its certificate of occupancy, then every 10 years. The state register does not hold the certificate of occupancy or the number of storeys, so these lists count 30 years from the date the condominium was recorded on the register. Use them as a starting point and ask the association for its inspection report and its structural reserve study.</p>';
  if (!year) {
    const rows = YEARS.map(y => '<tr><td><a href="/projects/florida-condos-milestone-' + y + '/">' + y + '</a></td><td>' + n0((D.y[y] || []).length) + '</td><td>' + n0((D.y[y] || []).reduce((a, r) => a + (+r[4] || 0), 0)) + '</td></tr>').join('');
    const body = '<p class="eyebrow">Florida condominium register</p><h1>Florida condominiums turning 30, year by year</h1><p class="lead">Condominiums on the Florida DBPR register whose register date reaches 30 years between 2026 and 2030, the age at which Florida law asks for a milestone structural inspection. Read on ' + fd(D.updated) + '.</p>' + nav('/projects/florida-condos-milestone/') +
      '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Turns 30 in</th><th>Condominiums</th><th>Units</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + rule + cta +
      '<p class="k-xs">Source: <a href="https://www2.myfloridalicense.com/condos-timeshares-mobile-homes/" rel="noopener">Florida DBPR, Division of Condominiums</a>, public records read on ' + fd(D.updated) + '. All Florida condominiums: <a href="/projects/florida-condos/">by county</a>.</p>';
    return { title: 'Florida condos turning 30, 2026 to 2030: milestone inspection lists | Kolaboro', desc: 'Florida condominiums on the state register that reach 30 years from 2026 to 2030, when the milestone structural inspection falls due. Counts by year, every building linked to its register page.', canon, body, lastmod: D.updated, ld: [crumbs([['Kolaboro', '/'], ['Florida condominiums', '/projects/florida-condos/'], ['Turning 30 by year', '/projects/florida-condos-milestone/']])] };
  }
  const L = D.y[year] || []; if (!L.length) return null;
  const byC = new Map(); for (const r of L) { const c = r[3] || 'County not given'; if (!byC.has(c)) byC.set(c, []); byC.get(c).push(r); }
  const counties = [...byC.entries()].sort((a, b) => b[1].length - a[1].length);
  const sum = '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>County</th><th>Condominiums</th><th>Units</th></tr></thead><tbody>' + counties.map(([c, rs]) => '<tr><td><a href="#c-' + esc(c.toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '">' + esc(c) + '</a></td><td>' + rs.length + '</td><td>' + n0(rs.reduce((a, r) => a + (+r[4] || 0), 0)) + '</td></tr>').join('') + '</tbody></table></div>';
  const lists = counties.map(([c, rs]) => '<h2 id="c-' + esc(c.toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '">' + esc(c) + ' County</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Condominium</th><th>City</th><th>Units</th><th>On the register since</th></tr></thead><tbody>' + rs.map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2]) + '</td><td>' + (r[4] ? n0(r[4]) : '') + '</td><td>' + fd(r[5]) + '</td></tr>').join('') + '</tbody></table></div>').join('');
  const yl = '<p>Other years: ' + YEARS.filter(y => y !== year).map(y => '<a href="/projects/florida-condos-milestone-' + y + '/">' + y + '</a>').join(' · ') + '</p>';
  const units = L.reduce((a, r) => a + (+r[4] || 0), 0);
  const body = '<p class="eyebrow">Florida condominium register</p><h1>Florida condominiums turning 30 in ' + year + '</h1><p class="lead">' + n0(L.length) + ' condominiums with ' + n0(units) + ' units on the Florida DBPR register were recorded in ' + (year - 30) + ', so they reach 30 years in ' + year + '. If a building has three or more habitable storeys, its milestone structural inspection is due by 31 December ' + year + ' when counted from that date. Read on ' + fd(D.updated) + '.</p>' + nav('') + yl + sum + rule + cta + lists +
    '<p class="k-xs">Source: <a href="https://www2.myfloridalicense.com/condos-timeshares-mobile-homes/" rel="noopener">Florida DBPR, Division of Condominiums</a>, public records read on ' + fd(D.updated) + '. Kolaboro copies the register and does not rate buildings. Spot an error? <a href="/corrections/">Send a correction</a>.</p>';
  return { title: 'Florida condos turning 30 in ' + year + ': ' + n0(L.length) + ' buildings, milestone inspection | Kolaboro', desc: n0(L.length) + ' Florida condominiums recorded in ' + (year - 30) + ' reach 30 years in ' + year + ', when a milestone structural inspection falls due for buildings of 3+ storeys. Listed by county from the state register.', canon, body, lastmod: D.updated,
    ld: [crumbs([['Kolaboro', '/'], ['Florida condominiums', '/projects/florida-condos/'], ['Turning 30 by year', '/projects/florida-condos-milestone/'], [year, '/projects/florida-condos-milestone-' + year + '/']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Florida condominiums turning 30 in ' + year, numberOfItems: L.length, itemListElement: L.slice(0, 100).map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/projects/' + r[0] + '/', name: r[1] })) }] };
}

export async function nyPage(env) {
  const D = await aj(env, 'ny-perm.json'); if (!D || D.v !== 1) return null;
  const row = r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[3] || r[2]) + '</td><td>' + n0(r[4]) + '</td><td>' + fd(r[5]) + '</td><td>' + fd(r[6]) + '</td><td>' + n0(r[7]) + '</td></tr>';
  const head = '<thead><tr><th>Building</th><th>Neighbourhood</th><th>Homes</th><th>Filed</th><th>Approved</th><th>Days</th></tr></thead>';
  const bor = Object.entries(D.bor).sort((a, b) => b[1][1] - a[1][1]).map(([b, v]) => '<tr><td>' + esc(b) + '</td><td>' + n0(v[0]) + '</td><td>' + n0(v[1]) + '</td></tr>').join('');
  const yr = Object.entries(D.year).map(([y, v]) => '<tr><td>' + esc(y) + '</td><td>' + n0(v[0]) + '</td><td>' + n0(v[1]) + '</td></tr>').join('');
  const body = '<p class="eyebrow">NYC Department of Buildings</p><h1>How long New York takes to approve a new residential building</h1><p class="lead">For ' + n0(D.n) + ' new buildings with three or more homes, the median time from filing the job to approval of the plans was ' + n0(D.median) + ' days. Computed from the filing and approval dates on each job, read on ' + fd(D.updated) + '.</p>' + nav('/projects/new-york-buildings-permit-times/') +
    '<h2>By borough</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Borough</th><th>Buildings</th><th>Median days to approval</th></tr></thead><tbody>' + bor + '</tbody></table></div>' +
    '<h2>By year of filing</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Filed in</th><th>Buildings</th><th>Median days to approval</th></tr></thead><tbody>' + yr + '</tbody></table></div>' +
    '<p>Approval of the plans is not the building permit and not the sign-off: each building page shows every date the filings give. Years with fewer than 30 filings are left out of the table above.</p>' + cta +
    '<h2>The 100 slowest approvals (20 homes or more)</h2><div class="ktable-wrap"><table class="kfacts">' + head + '<tbody>' + D.slow.map(row).join('') + '</tbody></table></div>' +
    '<h2>The 100 fastest approvals (20 homes or more)</h2><div class="ktable-wrap"><table class="kfacts">' + head + '<tbody>' + D.fast.map(row).join('') + '</tbody></table></div>' +
    '<p class="k-xs">Source: <a href="https://data.cityofnewyork.us/" rel="noopener">NYC Open Data</a>, DOB job application filings (BIS) and DOB NOW job filings, read on ' + fd(D.updated) + '. All buildings: <a href="/projects/new-york-buildings/">by borough</a>.</p>';
  return { title: 'NYC new building approval times: median ' + D.median + ' days from filing to plan approval | Kolaboro', desc: 'How long the NYC Department of Buildings took to approve ' + n0(D.n) + ' new residential buildings: median days by borough and year, and the slowest and fastest approvals, from the filings.', canon: ORIGIN + '/projects/new-york-buildings-permit-times/', body, lastmod: D.updated, ld: [crumbs([['Kolaboro', '/'], ['New York City buildings', '/projects/new-york-buildings/'], ['Permit times', '/projects/new-york-buildings-permit-times/']])] };
}

export async function auPage(env) {
  const D = await aj(env, 'au-2018.json'); if (!D || D.v !== 1) return null;
  const lg = D.lga.slice(0, 40).map(([l, n]) => '<tr><td>' + esc(l) + '</td><td>' + n0(n) + '</td></tr>').join('');
  const rows = D.rows.map(r => '<tr><td><a href="/projects/' + esc(r[0]) + '/">' + esc(r[1]) + '</a></td><td>' + esc(r[2]) + '</td><td>' + n0(r[3]) + '</td><td>' + fd(r[4]) + '</td></tr>').join('');
  const body = '<p class="eyebrow">NSW strata plan register</p><h1>Strata buildings registered in New South Wales since 2018</h1><p class="lead">' + n0(D.n) + ' strata plans with three or more lots (' + n0(D.lots) + ' lots in all) were registered from 1 January 2018, read on ' + fd(D.updated) + '.</p>' + nav('/projects/sydney-strata-since-2018/') +
    '<p>Why 2018: since 1 January 2018 the developer of a new strata building of four or more storeys in New South Wales must lodge a building bond of 2% of the contract price with NSW Fair Trading; it can be used to fix defects found by the scheme&rsquo;s inspections in the first two years. The register does not record storeys, so check with the owners corporation or NSW Fair Trading whether a bond applies to a given building.</p>' +
    '<h2>Councils with the most new strata plans</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Council</th><th>Strata plans since 2018</th></tr></thead><tbody>' + lg + '</tbody></table></div>' + cta +
    '<h2>The 300 most recent</h2><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Building</th><th>Council</th><th>Lots</th><th>Registered</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="k-xs">Source: <a href="https://www.spatial.nsw.gov.au/" rel="noopener">NSW Spatial Services</a>, strata plan register, read on ' + fd(D.updated) + '. All buildings: <a href="/projects/sydney-strata/">by council</a>.</p>';
  return { title: 'NSW strata buildings registered since 2018: ' + n0(D.n) + ' plans by council | Kolaboro', desc: n0(D.n) + ' strata plans registered in New South Wales since 2018, the year the 2% building bond for new strata buildings of 4+ storeys began. Counts by council and the 300 most recent.', canon: ORIGIN + '/projects/sydney-strata-since-2018/', body, lastmod: D.updated, ld: [crumbs([['Kolaboro', '/'], ['NSW strata buildings', '/projects/sydney-strata/'], ['Since 2018', '/projects/sydney-strata-since-2018/']])] };
}

export async function handle(req, u, env, ctx, shell) {
  const p = u.pathname;
  if (!p.endsWith('/')) return new Response(null, { status: 301, headers: { location: p + '/' + u.search, 'cache-control': 'public, max-age=86400' } });
  const m = /^\/projects\/florida-condos-milestone(?:-(\d{4}))?\/$/.exec(p);
  const pg = m ? await flPage(env, m[1] || '') : p === '/projects/new-york-buildings-permit-times/' ? await nyPage(env) : await auPage(env);
  if (!pg) return null;
  pg.alt = () => pg.canon; pg.enOnly = true;
  const N = await import('./kbx_named.js');
  const html = await N.assemble(pg, 'en', await shell('/how-we-score/'));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=900', 'content-language': 'en', 'last-modified': new Date(pg.lastmod + 'T00:00:00Z').toUTCString() } });
}
export function allUrls() { return ['/projects/florida-condos-milestone/'].concat(YEARS.map(y => '/projects/florida-condos-milestone-' + y + '/'), ['/projects/new-york-buildings-permit-times/', '/projects/sydney-strata-since-2018/']).map(p => ({ loc: ORIGIN + p, lastmod: '2026-12-14' })); }
