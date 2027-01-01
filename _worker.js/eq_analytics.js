// eq_analytics.js (20-dic-2026): the same work as the analytics-all Worker, done here for the hosts of this project.
// Why: analytics-all runs in front of every zone, so each visit to these hosts was billed twice (analytics-all + this Pages
// Worker). Copied unchanged from analytics-all (version of 13-nov-2026); analytics-all skips these hosts through Worker routes
// without a script (claude-ops jobs/cf_eq_routes.py). If analytics-all changes, change this copy too.
// (from analytics-all) injects the portfolio-wide GA4 + Microsoft Clarity into every HTML page of every Equinox domain.
// 11-nov-2026: ademas hace de puente hacia las claves nuevas de Supabase (ver SB_NEW mas abajo).
const GA = 'G-FJKJE77K4V';
const CLARITY = 'z4eqcmaic7';
const GA_SNIP = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script><script>window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config','${GA}');</script>`;
const CL_SNIP = `<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");</script>`;

/* ---- Supabase: puente a las claves nuevas (11-nov-2026) ----
   Las webs llevan en su JavaScript la clave publica ANTIGUA (un JWT «anon»). Para poder apagar las claves
   antiguas sin rehacer 40 webs, este worker (que ya pasa por delante de todas) la cambia por la publica NUEVA:
   1. En las peticiones al proxy /__sb/ de cada web: cabecera apikey (y Authorization si lleva la misma clave).
      Tambien en las llamadas a funciones: comprobado que una funcion con «verify JWT» acepta la clave nueva.
   2. En el JavaScript y el HTML de las webs que llaman directamente a supabase.co (lista SB_JS_HOSTS).
   Solo se cambia un JWT de Supabase con role=anon de un proyecto de SB_NEW; cualquier otro token se deja igual.
   Es un puente: lo correcto es poner la clave nueva en el codigo de cada web cuando se vuelva a publicar.
   Quitar este bloque DESPUES de apagar las claves antiguas rompe las webs que no se hayan actualizado. */
const SB_NEW = { 'oykcsmextclpdnugixqz': 'sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X',   // ecobeachcity (casi todas las webs)
  'gmdalfsvtfhzepyrdmjj': 'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz',                    // LeadPoolClub
  'mfyfqtlozspmiautbgef': 'sb_publishable_m3p4bAQ2IufrhXsRR_-tpA_r-HbC4Vd' };                  // BestSalesClosers
const SB_JS_HOSTS = new Set(['ecobeachcity.com', 'ranking.land', 'sumbapadel.com', 'sumbatennis.com', 'sumbaweddings.com', 'kolaboro.com',
  'globalpadeltour.com', '52startupsin52weeks.com', 'carlosdeory.com', 'longevityisland.org', 'luxurybeachresidence.com',
  'happylowcost.com', 'leadpoolclub.com', 'monkeyranking.com', 'publicscores.com', 'founderspassport.com', 'persohna.com', 'realhunt.co',
  'reelrole.com', 'bestsalesclosers.com', 'top3hotels.com']);
const JWT_HEAD = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.';
const JWT_RX = /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;
function sbNewKey(tok) {
  try {
    if (!tok || tok.indexOf(JWT_HEAD) !== 0) return null;
    const p = tok.split('.')[1];
    const j = JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/')));
    if (j && j.iss === 'supabase' && j.role === 'anon' && SB_NEW[j.ref]) return SB_NEW[j.ref];
  } catch (e) {}
  return null;
}
function sbSwap(req, u) {
  const h = new Headers(req.headers);
  const ak = h.get('apikey') || '';
  const au = (h.get('authorization') || '').replace(/^Bearer\s+/i, '');
  let ch = false, url = req.url;
  const nk = sbNewKey(ak);
  if (nk) { h.set('apikey', nk); ch = true; if (au === ak) h.set('authorization', 'Bearer ' + nk); }
  else if (!ak && au) { const n2 = sbNewKey(au); if (n2) { h.set('apikey', n2); h.set('authorization', 'Bearer ' + n2); ch = true; } }
  const qk = u.searchParams.get('apikey');
  if (qk) { const n3 = sbNewKey(qk); if (n3) { const u2 = new URL(req.url); u2.searchParams.set('apikey', n3); url = u2.toString(); ch = true; } }
  return ch ? new Request(url, new Request(req, { headers: h })) : req;
}
function sbText(t) {
  return t.indexOf(JWT_HEAD) < 0 ? t : t.replace(JWT_RX, m => sbNewKey(m) || m);
}

/* pie-journal: inicio (claude-ops data/journal/pie.py) */
const EQ_JR = {"aibeachcity.com":"en","bestsalesclosers.com":"en","beyondsoma.com":"en","biohackingisland.com":"en","blacknomadcard.com":"en","collectivecolab.com":"en","createats.com":"en","equinoxinvestmentgroup.com":"en","fitnessbeachcity.com":"en","founderspassport.com":"en","gayrail.com":"en","grownomads.com":"en","happysocialclub.com":"en","jobersity.com":"es","jurimatch.com":"en","kindaoclub.com":"en","kingofstreets.com":"es","klipstay.com":"en","lacliniqueswiss.com":"en","landbanky.com":"en","landstockmarket.com":"en","leadpoolclub.com":"en","levelshotels.com":"en","monkeyranking.com":"en","nomadsseasons.com":"en","publicscores.com":"es","reelrole.com":"en","sevenfounders.com":"en","sovereign195.com":"en","sportpassportclub.com":"en","surfranking.com":"en","thecigaretteindex.com":"en","thecoreisland.com":"en","theglampings.com":"en","thenomaduniversity.com":"en","thestartupisland.com":"en","usersland.com":"en","voyanoble.com":"en","walkwar.com":"en","yogaecocity.com":"en"};
const EQ_JRH = {"en": "<p id=\"eq-jr\" style=\"margin:0;padding:14px 20px;text-align:center;font:14px/1.5 system-ui,sans-serif;color:#767676\"><a href=\"/journal/\" style=\"color:inherit\">Journal</a></p><script>(function(){function f(){var p=document.getElementById('eq-jr'),b=document.body,l=document.querySelectorAll('footer'),x=l[l.length-1]||document.querySelector('main')||b;if(!p)return;p.style.color=getComputedStyle(x).color;if(/flex|grid/.test(getComputedStyle(b).display)&&getComputedStyle(b).flexDirection!='column'){p.style.position='absolute';p.style.left=p.style.right=p.style.bottom=0;return}for(;x;x=x.parentElement){var g=getComputedStyle(x);if(g.backgroundImage!='none'){p.style.background=g.backgroundImage;return}if(!/, 0\\)$|transparent/.test(g.backgroundColor)){p.style.background=g.backgroundColor;return}}}f();addEventListener('load',function(){f();setTimeout(f,1500)})})()</script>", "es": "<p id=\"eq-jr\" style=\"margin:0;padding:14px 20px;text-align:center;font:14px/1.5 system-ui,sans-serif;color:#767676\"><a href=\"/journal/\" style=\"color:inherit\">Revista</a></p><script>(function(){function f(){var p=document.getElementById('eq-jr'),b=document.body,l=document.querySelectorAll('footer'),x=l[l.length-1]||document.querySelector('main')||b;if(!p)return;p.style.color=getComputedStyle(x).color;if(/flex|grid/.test(getComputedStyle(b).display)&&getComputedStyle(b).flexDirection!='column'){p.style.position='absolute';p.style.left=p.style.right=p.style.bottom=0;return}for(;x;x=x.parentElement){var g=getComputedStyle(x);if(g.backgroundImage!='none'){p.style.background=g.backgroundImage;return}if(!/, 0\\)$|transparent/.test(g.backgroundColor)){p.style.background=g.backgroundColor;return}}}f();addEventListener('load',function(){f();setTimeout(f,1500)})})()</script>"};
const jrPie = u => u.pathname === '/' ? EQ_JRH[EQ_JR[u.hostname.replace(/^www\./, '')]] || '' : '';
/* pie-journal: fin */
/* año del pie al día: claude-ops data/anio/anio.py */
const YR_SNIP = "<script id=\"eq-yr\">(function(){var Y=new Date().getFullYear();if(Y<2027)return;var R=/((?:\\u00a9|\\(c\\))[\\s.,:]*(?:copyright)?[\\s.,:]*(?:(?:19|20)\\d\\d\\s*[-\\u2013\\u2014]\\s*)?)(20\\d\\d)(?!\\d|\\s*[-\\u2013\\u2014]\\s*\\d)/i,F='footer,[class*=\"footer\" i],[id*=\"footer\" i]',X='script,style,noscript,textarea,pre,code,figure,figcaption,article,blockquote,[contenteditable],[class*=\"leaflet\"],[class*=\"maplibre\"],[class*=\"mapbox\"],.gm-style';function f(){var b=document.body;if(!b)return;var w=document.createTreeWalker(b,4),n,p='',pe=null,l=null,k=0;function s(o){if(+o[0].data.substr(o[1],4)<Y)o[0].data=o[0].data.slice(0,o[1])+Y+o[0].data.slice(o[1]+4)}while(n=w.nextNode()){var d=n.data,e=n.parentElement;if(!e)continue;if(d.indexOf('20')>=0){var q=pe===e?p:'',m=R.exec(q+d),i=m?m.index+m[1].length-q.length:-1;if(i>=0&&!e.closest(X)){var o=[n,i];if(e.closest(F)){k=1;s(o)}else l=o}}if(pe===e)p=(p+d).slice(-30);else{pe=e;p=d.slice(-30)}}if(!k&&l)s(l)}function g(){try{f()}catch(e){}}function t(){setTimeout(g,300);setTimeout(g,2500)}if(document.readyState==='complete')t();else addEventListener('load',t);setTimeout(g,6000);addEventListener('click',t,{passive:true});addEventListener('popstate',t)})()<\/script>";
export function eqReq(req) {
  const u = new URL(req.url);
  return u.pathname.startsWith('/__sb/') ? sbSwap(req, u) : req;
}
export async function eqRes(req, res) {
  const u = new URL(req.url);
  if (u.pathname.startsWith('/__sb/')) return res;
    if (req.method !== 'GET') return res;
    const ct = res.headers.get('content-type') || '';
    if (res.status === 200 && (ct.includes('javascript') || ct.includes('text/html')) && SB_JS_HOSTS.has(u.hostname.replace(/^www\./, ''))
        && +(res.headers.get('content-length') || 0) < 12000000) {
      const t = await res.text(), t2 = sbText(t);
      const h2 = new Headers(res.headers); h2.delete('content-length'); h2.delete('content-encoding');
      if (t2 !== t) h2.set('x-eq-sbkey', '1');
      res = new Response(t2, { status: res.status, statusText: res.statusText, headers: h2 });
    }
    if (!ct.includes('text/html') || res.status === 204 || res.status === 304) return res;
    const st = { cl: false, ga: false, done: false, bd: false, buf: '' };
    const out = new HTMLRewriter()
      .on('script', {
        element(e) { st.buf = ''; const s = e.getAttribute('src') || ''; if (s.includes('clarity.ms')) st.cl = true; if (s.includes(GA)) st.ga = true; },
        text(t) { /* 11-nov-2026: el texto de un <script> llega por trozos (~3 KB). Se une a la cola del trozo anterior para no perder una marca partida justo en el corte (pasaba en 370 paginas de supportnear.com). */ const x = st.buf + t.text; st.buf = t.lastInTextNode ? '' : x.slice(-40); if (x.includes('clarity.ms/tag') || x.includes('"clarity"') || x.includes("'clarity'")) st.cl = true; if (x.includes(GA)) st.ga = true; }
      })
      .on('head', {
        element(e) {
          e.onEndTag(end => {
            if (st.done) return; st.done = true;
            end.before(st.ga ? '' : GA_SNIP, { html: true });
          });
        }
      })
      .on('body', {
        element(e) {
          e.onEndTag(end => {
            if (st.bd) return; st.bd = true;
            const jr = jrPie(u); if (jr) end.before(jr, { html: true });
            end.before(YR_SNIP, { html: true });
            if (!st.cl) end.before(CL_SNIP.replace('<script>(function', '<script>if(!window.clarity)(function'), { html: true });
          });
        }
      })
      .transform(res);
    const h = new Headers(out.headers); h.set('x-eq-analytics', '1');
    return new Response(out.body, { status: out.status, statusText: out.statusText, headers: h });
}
