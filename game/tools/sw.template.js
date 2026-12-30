// Offline play. The prefix matches the first release, so its old cache is cleaned when this version takes over the same address.
const prefix = `stick-rush:${self.registration.scope}:`, version = prefix + '__VERSION__'
const full = (f) => new URL(f, self.registration.scope).href, assets = [/* files */].map(full)
// Large files that not everyone needs (outfits, the music of the story) are kept from their first use on.
const later = new Set([/* later */].map(full))
const keep = async (request, key) => {
  const c = await caches.open(version), had = await c.match(key); if (had) return had
  const r = await fetch(request); if (r.status === 200) c.put(key, r.clone()).catch(() => undefined)
  return r
}
self.addEventListener('install', (e) => e.waitUntil(caches.open(version).then((c) => c.addAll(assets.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(prefix) && n !== version).map((n) => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url); url.search = ''; url.hash = ''
  const key = url.href === new URL('index.html', self.registration.scope).href ? assets[0] : url.href
  if (later.has(key)) e.respondWith(keep(e.request, key))
  else if (assets.includes(key)) e.respondWith(caches.match(key, { cacheName: version }).then((r) => r || fetch(e.request)))
})
