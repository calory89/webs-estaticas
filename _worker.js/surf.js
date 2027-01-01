// surfranking.com (1-ene-2027). The site is published as folders named like files (spot/x.html/index.html), so
// every page used to answer on "/spot/x.html/" and its relative links and stylesheet broke. This module:
//  1) serves each page on its own address, without the trailing slash (the canonical one);
//  2) serves the spot pages kept in packs (_s/surfranking.com/_pk/<id % 220>.json, built by surf/gen.py);
//  3) sends the es/fr/pt pages that were never published to the English page.
const PACKS = 220, MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const LM = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], pt: ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], fr: ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'] };
const go = (to, s) => new Response(null, { status: s, headers: { location: to, 'cache-control': 'public, max-age=3600' } });
export async function surf(req, u, env, pre) {
  const p = u.pathname; let m;
  if (/^\/_pk(\/|$)/.test(p)) return new Response('Not found', { status: 404 });
  if (/^\/[^\\]+\.(html|xml)\/$/.test(p) && !p.startsWith('//')) return go(p.slice(0, -1) + u.search, 301);
  if (!/\.(html|xml)$/.test(p)) return null;
  const a = await env.ASSETS.fetch(new Request(new URL(pre + p + '/', u), { headers: req.headers }));
  if (a.status === 304) return a;
  if (a.status === 200) {
    const h = new Headers(a.headers); h.set('content-type', p.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'text/html; charset=utf-8');
    return new Response(req.method === 'HEAD' ? null : a.body, { status: 200, headers: h });
  }
  if ((m = /^\/spot\/([a-z0-9-]*?-?(\d{1,5}))\.html$/.exec(p))) {
    const k = await env.ASSETS.fetch(new Request(new URL(pre + '/_pk/' + (+m[2] % PACKS) + '.json', u)));
    if (k.status !== 200) return null;
    const d = await k.json(), html = Object.hasOwn(d, m[1]) ? d[m[1]] : null;
    if (html) return new Response(req.method === 'HEAD' ? null : html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    const same = Object.keys(d).find((x) => x.endsWith('-' + m[2]));
    return same ? go('/spot/' + same + '.html', 301) : null;
  }
  if ((m = /^\/(es|fr|pt)\/(spot|country)\/([\w-]+\.html)$/.exec(p))) return go('/' + m[2] + '/' + m[3], 302);
  if ((m = /^\/(es|fr|pt)\/best\/([a-z]+)\.html$/.exec(p))) { const i = LM[m[1]].indexOf(m[2]); return i < 0 ? null : go('/best/' + MONTHS[i] + '.html', 302); }
  return null;
}
