const prefix = `stick-rush:${self.registration.scope}:`
const version = prefix + '84'
const assets = [
  './', 'brawl.html', 'lang.js', 'lang-en.js', 'brawl-gear.js', 'brawl-maps.js', 'brawl.js', 'brawl-bot.js', 'brawl-pose.js', 'brawl-decor.js', 'brawl-impact.js', 'brawl-light.js', 'brawl-view.js', 'brawl-sound.js', 'brawl-net.js', 'brawl-input.js', 'brawl-solo.js', 'brawl-app.js', 'peerjs.min.js', 'privacy.html', 'icon-mask.png',
  'fonts/OFL.txt', 'look.js', 'silk.js', 'logo.js', 'menu-stage.js', 'brawl-clip.js', 'scarf-cloth.js', 'look.css', 'brawl.css', 'fonts/marcellus.woff2', 'fonts/marcellus-ext.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-500-ext.woff2', 'fonts/barlow-700.woff2', 'fonts/barlow-700-ext.woff2',
  'saga-cast.js', 'saga-minds.js', 'saga-toys.js', 'brawl-road.js', 'brawl-course.js', 'brawl-replay.js', 'saga.js', 'figure.js', 'saga-paint.js', 'saga-life.js', 'title.js', 'saga-view.js', 'saga-music.js', 'saga-ui.js',
  'tale/ch1-en.js', 'tale/ch2-en.js', 'tale/ch3-en.js', 'tale/ch4-en.js', 'tale/ch5-en.js', 'tale/ch6-en.js', 'tale/ch7-en.js', 'tale/ch8-en.js', 'tale/ch9-en.js', 'tale/s1-en.js', 'tale/s2-en.js', 'tale/s3-en.js', 'tale/s4-en.js', 'tale/s5-en.js', 'tale/s6-en.js', 'tale/s7-en.js', 'saga-props.js', 'saga-sound.js', 'tale/dream.js', 'tale/dream-view.js', 'tale/ch1.js', 'tale/ch1-view.js', 'tale/ch2.js', 'tale/ch2-view.js', 'tale/ch3.js', 'tale/ch3-view.js', 'tale/ch4.js', 'tale/ch4-view.js', 'tale/ch5.js', 'tale/ch5-view.js', 'tale/ch6.js', 'tale/ch6-view.js', 'tale/ch7.js', 'tale/ch7-view.js', 'tale/ch8.js', 'tale/ch8-view.js', 'tale/ch9.js', 'tale/ch9-view.js', 'tale/s1.js', 'tale/s1-view.js', 'tale/s2.js', 'tale/s2-view.js', 'tale/s3.js', 'tale/s3-view.js', 'tale/s4.js', 'tale/s4-view.js', 'tale/s5.js', 'tale/s5-view.js', 'tale/s6.js', 'tale/s7.js', 'tale/s6-view.js', 'tale/s7-view.js', 'saga-after.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'nightfall.mp3', 'hit1.wav', 'hit2.wav', 'hit3.wav'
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
