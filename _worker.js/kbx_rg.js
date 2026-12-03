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
  return p;
}
export async function rgGet(env, slug) {
  if (!env || !env.ASSETS || !/^[a-z0-9-]{1,90}$/.test(String(slug || ''))) return null;
  const b = await bucket(env, rgBucket(slug));
  return b && b.v === 1 && b.d && Object.prototype.hasOwnProperty.call(b.d, slug) ? b.d[slug] : null;
}
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : esc(d || ''); };
const money = (v, c) => v == null ? '' : (c === 'MYR' ? 'RM ' : c + ' ') + Math.round(v).toLocaleString('en-US');
const slugM = m => encodeURIComponent(String(m).toLowerCase().replace(/\s+/g, '-'));
const row = (k, v) => v ? '<tr><th scope="row">' + esc(k) + '</th><td>' + v + '</td></tr>' : '';
const months = (a, b) => { const x = new Date(a + 'T00:00:00Z'), y = new Date(b + 'T00:00:00Z'); return Math.round((y - x) / 2629800000); };
export function rgPage(x, slug) {
  const url = ORIGIN + '/projects/' + slug + '/', cur = x.cur || 'MYR';
  const st = x.st === 'abandoned' ? 'abandoned (KPKT list of abandoned projects)' : x.st === 'completed' ? 'completed' + (x.cert ? ', certificate of ' + (x.cert === 'CCC' ? 'completion and compliance (CCC)' : 'fitness for occupation (CFO)') : '') : esc(x.st || '');
  let gap = '';
  if (x.st === 'completed' && x.vp && x.done) {
    const g = months(x.vp, x.done);
    gap = g > 0 ? 'The completion certificate is dated ' + g + ' month' + (g === 1 ? '' : 's') + ' after the possession date in the sale and purchase agreement.' : g < 0 ? 'The completion certificate is dated ' + (-g) + ' month' + (g === -1 ? '' : 's') + ' before the possession date in the sale and purchase agreement.' : 'The completion certificate is dated in the same month as the possession date in the sale and purchase agreement.';
  }
  const quick = esc(x.n) + ' is a ' + (x.ty && x.ty.length ? esc(x.ty[0].replace(/ \(.*/, '')) + ' ' : 'housing ') + 'project in ' + esc(x.ar) + ' by ' + esc(String(x.dv || 'a developer not named on the register').replace(/\.$/, '')) + '. ' +
    'Malaysia\'s housing ministry (KPKT) lists it as ' + st + (x.done ? ' (' + fd(x.done) + ')' : '') + '. ' + gap;
  const types = (x.ty || []).map(esc).join(', ');
  const tbl = '<table class="kfacts"><tbody>' +
    row('Developer', esc(x.dv || '') + (x.dvp && x.dvp !== x.dv ? ' (part of ' + esc(x.dvp) + ')' : '')) + row('Location', esc(x.ar)) + row('Status on the register', st) +
    row('Units', x.u ? String(x.u) + (types ? ' (' + types + ')' : '') : types) + row('Listed prices', x.pmin ? money(x.pmin, cur) + (x.pmax && x.pmax !== x.pmin ? ' to ' + money(x.pmax, cur) : '') : '') +
    row('Advertising and sales permit', x.pm ? esc(x.pm) + (x.pa ? ' (' + fd(x.pa) + ' to ' + fd(x.pb) + ')' : '') : '') + row('Sale and purchase agreement', x.spa ? esc(x.spa) + ({ 'Jadual G': ' (statutory form for landed homes)', 'Jadual H': ' (statutory form for strata homes)', 'Jadual I': ' (statutory form, Sabah or Sarawak)', 'Jadual J': ' (statutory form, Sabah or Sarawak)' }[x.spa] || '') : '') +
    row('Possession date in the agreement', x.vp ? fd(x.vp) + (x.vpx ? ' (extended)' : '') : '') + row('Completion certificate', x.done ? fd(x.done) + (x.cert ? ' (' + esc(x.cert) + ')' : '') : '') +
    row('Construction progress', x.prog != null ? esc(String(x.prog)) + '% (KPKT 7(f) report)' : '') + '</tbody></table>';
  const flags = (x.fl || []).length ? '<div class="kflag" role="note"><h2>On the record</h2><ul>' + x.fl.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul></div>' : '';
  const src = '<h2>Sources</h2><ul class="ksrc">' + (x.src || []).map(s => '<li><a href="' + esc(s[1]) + '" rel="nofollow noopener">' + esc(s[0]) + '</a>, read ' + fd(x.rd) + '</li>').join('') + '</ul>';
  const mk = x.mk ? '<p>More projects in <a href="/m/' + slugM(x.mk) + '/">' + esc(x.mk) + '</a>. Buying off-plan there? <a href="/check/">Check a project before you pay</a>.</p>' : '';
  const body = '<article class="kprj kprj-rg"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Kolaboro</a> › <a href="/m/' + slugM(x.mk) + '/">' + esc(x.mk) + '</a> › <span>' + esc(x.n) + '</span></nav>' +
    '<h1>' + esc(x.n) + '</h1><p class="kq">' + quick + '</p>' + flags + '<h2>What the register says</h2>' + tbl +
    '<p class="kmeta">Read from the official register on ' + fd(x.rd) + '. Kolaboro copies these facts with their source and does not score or judge this project. Developers can send corrections to <a href="mailto:trust@kolaboro.com">trust@kolaboro.com</a>.</p>' + src + mk + '</article>';
  const nm = x.n.length > 34 ? x.n.slice(0, 33).trim() + '…' : x.n;
  const title = nm + (x.st === 'completed' ? ': delivery record' : x.st === 'abandoned' ? ': abandoned project' : ': project record') + ' | Kolaboro';
  const desc = (esc(x.n) + ' by ' + (x.dv || 'unknown developer') + ', ' + x.ar + ': ' + (x.st === 'completed' ? 'completed' + (x.done ? ' ' + fd(x.done) : '') : x.st) + (x.vp ? '; SPA possession date ' + fd(x.vp) : '') + '. Facts from KPKT TEDUH.').replace(/&amp;/g, '&').slice(0, 158);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Residence', '@id': url + '#place', name: x.n, url, address: { '@type': 'PostalAddress', addressLocality: x.ar, addressCountry: x.cc || 'MY' }, ...(x.dv ? { provider: { '@type': 'Organization', name: x.dv } } : {}), isBasedOn: (x.src || []).map(s => s[1]) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kolaboro', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: x.mk, item: ORIGIN + '/m/' + slugM(x.mk) + '/' }, { '@type': 'ListItem', position: 3, name: x.n, item: url }] }] };
  return { title, desc, canon: url, body, ld, lastmod: x.lm || x.rd || '2026-12-03', alt: () => url, enOnly: true };
}
