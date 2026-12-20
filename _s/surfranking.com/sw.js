// surfranking.com registers /sw.js on every visit, but the file did not exist (404 and an error in the console).
// This worker caches nothing and intercepts nothing: the site keeps working exactly as before.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
