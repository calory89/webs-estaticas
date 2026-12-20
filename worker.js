// withouttaxes.com: static files are served by Cloudflare directly (free); this code only runs for paths with no file.
const R = {"paises":"/es/countries/","comparar":"/es/compare/","herramientas":"/es/tools/","herramientas/residencia-fiscal":"/es/tools/tax-residency/","herramientas/impuesto-salida":"/es/tools/exit-tax/","herramientas/contador-dias":"/es/tools/day-counter/","metodologia":"/es/method/","glosario":"/es/glossary/","quienes-somos":"/es/about/","aviso-legal":"/es/legal/","privacidad":"/es/privacy/","pais/emiratos-arabes":"/es/country/united-arab-emirates/","pais/paraguay":"/es/country/paraguay/","pais/georgia":"/es/country/georgia/","pais/panama":"/es/country/panama/","pais/bulgaria":"/es/country/bulgaria/","pais/andorra":"/es/country/andorra/","pais/malasia":"/es/country/malaysia/","pais/chipre":"/es/country/cyprus/","pais/uruguay":"/es/country/uruguay/","pais/costa-rica":"/es/country/costa-rica/","pais/bahrein":"/es/country/bahrain/","pais/oman":"/es/country/oman/","pais/catar":"/es/country/qatar/","pais/portugal":"/es/country/portugal/","pais/hungria":"/es/country/hungary/","pais/malta":"/es/country/malta/","pais/tailandia":"/es/country/thailand/","pais/montenegro":"/es/country/montenegro/","pais/mauricio":"/es/country/mauritius/","pais/grecia":"/es/country/greece/","pais/italia":"/es/country/italy/","pais/singapur":"/es/country/singapore/","pais/monaco":"/es/country/monaco/","pais/bahamas":"/es/country/bahamas/","pais/islas-caiman":"/es/country/cayman-islands/"};
const T = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'application/javascript; charset=utf-8', json: 'application/json; charset=utf-8', xml: 'application/xml; charset=utf-8', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', webmanifest: 'application/manifest+json', pdf: 'application/pdf', csv: 'text/csv; charset=utf-8' };
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'www.withouttaxes.com') return Response.redirect('https://withouttaxes.com' + u.pathname + u.search, 301);
    const k = u.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    if ((req.method === 'GET' || req.method === 'HEAD') && R[k]) return new Response(null, { status: 301, headers: { location: R[k], 'cache-control': 'public, max-age=86400' } });
    if (u.pathname === '/api/lead.php') {
      const J = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
      if (req.method !== 'POST') return J({ ok: false }, 405);
      let b = {}; try { b = await req.json(); } catch (e) { return J({ ok: false }, 400); }
      if (b.website) return J({ ok: true });
      const em = String(b.email || '').trim().slice(0, 200);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return J({ ok: false }, 400);
      const rec = { t: new Date().toISOString(), email: em, source: String(b.source || '').slice(0, 60), country: (req.cf && req.cf.country) || null };
      try { await env.KV.put('wt:lead:' + Date.now() + ':' + Math.random().toString(36).slice(2, 8), JSON.stringify(rec)); } catch (e) { return J({ ok: false }, 503); }
      return J({ ok: true });
    }
    const a = await env.ASSETS.fetch(req);
    if (a.status === 404) {
      const nf = await env.ASSETS.fetch(new Request(new URL('/404.html', u)));
      return new Response(nf.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600' } });
    }
    if (a.status !== 200) return a;
    // the files were uploaded without a type: set it from the extension (an address without one is a page)
    const h = new Headers(a.headers);
    const ext = (u.pathname.match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
    if (!h.get('content-type')) h.set('content-type', T[ext] || (ext ? 'application/octet-stream' : 'text/html; charset=utf-8'));
    h.set('cache-control', !ext || ext === 'html' || ext === 'xml' || ext === 'json' || ext === 'txt' ? 'public, max-age=600' : ext === 'js' && u.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=2592000');
    h.set('x-content-type-options', 'nosniff');
    return new Response(a.body, { status: 200, headers: h });
  }
};
