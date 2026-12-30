// Offline play. The prefix matches the first release, so its old cache is cleaned when this version takes over the same address.
const prefix = `stick-rush:${self.registration.scope}:`, version = prefix + '__VERSION__'
const assets = [/* files */].map((f) => new URL(f, self.registration.scope).href)
self.addEventListener('install', (e) => e.waitUntil(caches.open(version).then((c) => c.addAll(assets.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(prefix) && n !== version).map((n) => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url); url.search = ''; url.hash = ''
  const key = url.href === new URL('index.html', self.registration.scope).href ? assets[0] : url.href
  if (assets.includes(key)) e.respondWith(caches.match(key, { cacheName: version }).then((r) => r || fetch(e.request)))
})
