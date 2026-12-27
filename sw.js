const prefix = `stick-rush:${self.registration.scope}:`
const version = prefix + '58'
const assets = [
  './', 'brawl.html', 'brawl-gear.js', 'brawl-maps.js', 'brawl.js', 'brawl-bot.js', 'brawl-pose.js', 'brawl-decor.js', 'brawl-impact.js', 'brawl-view.js', 'brawl-sound.js', 'brawl-net.js', 'brawl-input.js', 'brawl-solo.js', 'brawl-app.js', 'peerjs.min.js', 'privacy.html', 'icon-mask.png',
  'fonts/OFL.txt', 'look.js', 'look.css', 'front.css', 'brawl.css', 'fonts/marcellus.woff2', 'fonts/marcellus-ext.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-500-ext.woff2', 'fonts/barlow-700.woff2', 'fonts/barlow-700-ext.woff2',
  'saga-story.js', 'saga-data.js', 'saga-more.js', 'brawl-road.js', 'brawl-replay.js', 'saga.js', 'figure.js', 'saga-paint.js', 'saga-life.js', 'title.js', 'saga-view.js', 'saga-music.js', 'saga-ui.js',
  'pvp.html', 'ring.js', 'pvp.js', 'ring-view.js', 'arena.js', 'technique.js', 'scenery.js', 'sound.js', 'combat.js', 'path.js', 'highlights.js', 'SPOILERS.js', 'narrative.js', 'manifest.webmanifest',
  'fight.js', 'icon-192.png', 'icon-512.png', 'nightfall.mp3', 'hit1.wav', 'hit2.wav', 'hit3.wav'
].map(file => new URL(file, self.registration.scope).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})))
  ).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === new URL('index.html', self.registration.scope).href ? assets[0] : url.href
  if (!assets.includes(key)) return
  event.respondWith(caches.match(key, {cacheName: version}).then(response =>
    response || fetch(event.request)
  ))
})
