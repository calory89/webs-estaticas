// LeadPool Club, My leads: offline shell (tanda 41, 16-dic-2026). Caches only the page and its static files, never lead data or API answers.
const C = 'lp-my-v6';
const FILES = ['/my-leads/', '/my-leads/index.html', '/lp-t.css?v=6', '/lp-sb.js?v=3', '/favicon.svg?v=3', '/lp-tech.js?v=4', '/my-leads/manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('lp-my-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const ok = (u.origin === location.origin && (u.pathname.startsWith('/my-leads/') || /^\/(lp-panel|lp-sb|lp-tech)\.js$/.test(u.pathname) || /^\/lp-t\.css$/.test(u.pathname) || u.pathname.startsWith('/fonts/') || u.pathname === '/favicon.svg')) || (u.hostname === 'cdn.jsdelivr.net' && (u.pathname.includes('@supabase') || u.pathname.includes('/npm/')));
  if (!ok) return;
  e.respondWith(fetch(e.request).then((r) => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: u.pathname === '/my-leads/' || u.pathname === '/my-leads/index.html' })));
});
