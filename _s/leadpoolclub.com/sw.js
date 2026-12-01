// Kill switch: the old service worker cached "/" forever, so after a deploy browsers loaded an old page
// whose files no longer exist. This version clears every cache, unregisters itself and reloads open tabs.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const tabs = await self.clients.matchAll({ type: 'window' });
    tabs.forEach((c) => { try { c.navigate(c.url); } catch (e) {} });
  })());
});
self.addEventListener('fetch', () => {}); // no caching: always network
