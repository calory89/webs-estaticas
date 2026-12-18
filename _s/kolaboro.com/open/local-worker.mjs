// Kolaboro: run the edge worker on your own machine (p64, 18 Dec 2026).
// Until today the worker could only be tried by publishing it. This file starts the same code under workerd (Miniflare), with the
// site's files read from the checkout, so a change can be measured and compared with the published code before it is pushed.
// It found the causes of the slow home page (18 Dec 2026): a cold worker read 70 files (30 MB) to answer "/", and the open-data
// loader fetched and parsed the 12.5 MB dataset again every 60 seconds.
//
//   npm i miniflare@3          (once, in any folder; then run this file with node 20 or newer from that folder)
//   node local-worker.mjs cold <checkout> / /pricing/ /projects/           one fresh worker per path: time, bytes, files read, 2nd request
//   node local-worker.mjs dump <checkout> routes.txt out.json              every route once: status and body (nonces and clock times removed)
//   node local-worker.mjs diff a.json b.json                               routes whose status or body differ between two dumps
//   node local-worker.mjs serve <checkout>                                 keeps it running; prints the port. Ask it with the headers
//                                                                          "host: kolaboro.com" and "mf-original-url: https://kolaboro.com/<path>"
// <checkout> is the root of a checkout of the branch (the folder that holds _worker.js and _s). To compare two versions of the worker
// with the same site files, set WDIR to another _worker.js folder (for example one made with `git archive HEAD _worker.js | tar -x -C /tmp/base`).
// Requests the worker makes to other hosts are refused (503) and listed, except its own /data/ files, which are read from the checkout.
// No keys are needed and nothing is written anywhere but the out file.
import fs from 'node:fs'; import path from 'node:path';
const [mode, a1, ...rest] = process.argv.slice(2);
const MIME = { html: 'text/html; charset=utf-8', js: 'application/javascript', mjs: 'application/javascript', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', xml: 'application/xml', txt: 'text/plain; charset=utf-8', ico: 'image/x-icon', woff2: 'font/woff2', webmanifest: 'application/manifest+json', csv: 'text/csv', md: 'text/markdown; charset=utf-8', pdf: 'application/pdf', atom: 'application/atom+xml' };
const log = { out: [], assets: [] };
async function boot(ROOT) {
  const { Miniflare, Response: R } = await import('miniflare'); const WDIR = process.env.WDIR || path.join(ROOT, '_worker.js');
  // the Pages asset server, as far as the worker uses it: a folder answers with its index.html, x.html is also x, anything else is 404
  const assets = req => { const p = decodeURIComponent(new URL(req.url).pathname), f = path.join(ROOT, p);
    const done = (st, file, extra) => { log.assets.push([p, st, file ? fs.statSync(file).size : 0]); if (!file) return new R(st === 404 ? 'not found' : null, { status: st, headers: extra || {} }); const b = fs.readFileSync(file); return new R(req.method === 'HEAD' ? null : b, { status: st, headers: { 'content-type': MIME[(file.split('.').pop() || '').toLowerCase()] || 'application/octet-stream', etag: '"' + b.length.toString(16) + '-' + Math.round(fs.statSync(file).mtimeMs).toString(16) + '"' } }); };
    try { if (!f.startsWith(ROOT)) return done(404);
      if (p.endsWith('/')) return fs.existsSync(f + 'index.html') ? done(200, f + 'index.html') : done(404);
      if (fs.existsSync(f) && fs.statSync(f).isFile()) return p.endsWith('/index.html') ? done(308, null, { location: p.slice(0, -10) }) : p.endsWith('.html') ? done(308, null, { location: p.slice(0, -5) }) : done(200, f);
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) return fs.existsSync(f + '/index.html') ? done(308, null, { location: p + '/' }) : done(404);
      if (fs.existsSync(f + '.html')) return done(200, f + '.html'); } catch (e) {}
    return done(404); };
  const mods = fs.readdirSync(WDIR).filter(x => x.endsWith('.js')).map(x => ({ type: 'ESModule', path: path.join(WDIR, x) })).sort((x, y) => (x.path.endsWith('/index.js') ? -1 : 0) - (y.path.endsWith('/index.js') ? -1 : 0));
  const mf = new Miniflare({ modules: mods, modulesRoot: WDIR, compatibilityDate: '2025-01-01', compatibilityFlags: ['nodejs_compat'], bindings: { CF_PAGES_COMMIT_SHA: 'local' }, serviceBindings: { ASSETS: assets }, cache: true, cachePersist: false,
    outboundService: async req => { const u = new URL(req.url), f = path.join(ROOT, '_s/kolaboro.com', u.pathname); let st = 503;
      try { if (req.method === 'GET' && u.hostname === 'kolaboro.com' && /^\/data\/[\w./-]+\.(json|txt|csv)$/.test(u.pathname) && fs.existsSync(f)) { st = 200; return new R(fs.readFileSync(f), { headers: { 'content-type': 'application/json' } }); } return new R('refused by local-worker.mjs', { status: 503 }); } finally { log.out.push([req.method, req.url.slice(0, 140), st]); } } });
  await mf.ready; return mf;
}
const norm = t => t.replace(/ nonce="[A-Za-z0-9+/=]*"/g, '').replace(/'nonce-[A-Za-z0-9+/=]*'/g, '').replace(/"(generated_at|generated|now|time|timestamp|checked_at|ts|at|date|served_at)":\s*("[^"]*"|\d+)/g, '"$1":0').replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g, 'T').replace(/<lastBuildDate>[^<]*</g, '<').replace(/<updated>[^<]*</g, '<');
const ask = async (mf, p) => { log.out.length = 0; log.assets.length = 0; const t0 = Date.now(); const r = await mf.dispatchFetch('https://kolaboro.com' + p, { headers: { 'user-agent': 'Mozilla/5.0 Chrome/131 local-worker', accept: /^\/(api|k|data)\//.test(p) ? '*/*' : 'text/html' }, redirect: 'manual' }); const b = await r.text(); return { r, b, ms: Date.now() - t0 }; };
const end = async mf => { await Promise.race([mf.dispose(), new Promise(r => setTimeout(r, 4000))]); };
if (mode === 'cold') {
  for (const p of rest) { const mf = await boot(path.resolve(a1)), row = [];
    for (let i = 0; i < 2; i++) { const { r, b, ms } = await ask(mf, p); row.push(ms + ' ms, ' + r.status + ', ' + Math.round(b.length / 1024) + ' KB, ' + log.assets.length + ' files (' + Math.round(log.assets.reduce((s, a) => s + a[2], 0) / 1048576) + ' MB)' + (log.out.length ? ', ' + log.out.length + ' outside requests' : '') + (r.headers.get('x-fin-cache') ? ', finished copy ' + r.headers.get('x-fin-cache') : '')); }
    console.log(p.padEnd(40), '| cold:', row[0].padEnd(56), '| again:', row[1]); await end(mf); }
} else if (mode === 'dump') {
  const [routes, out] = rest, mf = await boot(path.resolve(a1)), res = {};
  for (const p of fs.readFileSync(routes, 'utf8').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'))) { try { const { r, b } = await Promise.race([ask(mf, p), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 30000))]); res[p] = [r.status, norm(b), b.length]; } catch (e) { res[p] = ['error: ' + e.message, '', 0]; } }
  fs.writeFileSync(out, JSON.stringify(res)); console.log('routes', Object.keys(res).length, '->', out); await end(mf);
} else if (mode === 'diff') {
  const A = JSON.parse(fs.readFileSync(a1, 'utf8')), B = JSON.parse(fs.readFileSync(rest[0], 'utf8')); let same = 0, diff = 0;
  for (const p of Object.keys(A)) { const x = A[p], y = B[p]; if (y && x[0] === y[0] && x[1] === y[1]) { same++; continue; } diff++; let i = 0; if (y) while (i < x[1].length && x[1][i] === y[1][i]) i++; console.log('DIFFERENT', p, x[0], y ? y[0] : 'missing', '| first difference at', i, JSON.stringify(x[1].slice(Math.max(0, i - 40), i + 80)), 'vs', JSON.stringify(y ? y[1].slice(Math.max(0, i - 40), i + 80) : '')); }
  console.log('same', same, 'different', diff); process.exitCode = diff ? 1 : 0;
} else if (mode === 'serve') {
  const mf = await boot(path.resolve(a1)); console.log('ready on port', (await mf.ready).port, '(send "host: kolaboro.com" and "mf-original-url: https://kolaboro.com/<path>")'); setInterval(() => {}, 1e6);
} else { console.log('usage: node local-worker.mjs cold|dump|serve <checkout> ...  |  node local-worker.mjs diff a.json b.json   (see the top of this file)'); }
if (mode === 'cold' || mode === 'dump' || mode === 'diff') process.exit(process.exitCode || 0);
