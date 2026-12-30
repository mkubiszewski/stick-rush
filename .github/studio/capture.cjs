// Films a build of the game. node .github/studio/capture.cjs [game folder] [evidence folder] [port]
// menu, setup, stride and fight are pictures of a phone; live.webm is the same phone in real time; motion/ holds every tick of each situation.
// LIVE_ONLY=1 stops after the phone, DRILL_ONLY=1 skips it, FRAMES=cast,cast also writes every tick as a picture, ONLY=run,light and CAST=scarf narrow the drill.
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { mkdirSync, writeFileSync, readdirSync, renameSync } = require('node:fs')
const { spawn } = require('node:child_process')
const [folder = 'game', out = 'evidence', port = '4173'] = process.argv.slice(2)
const need = createRequire(resolve('game/package.json')), { chromium } = need('@playwright/test'), sharp = need('sharp')
const { situations, open, play } = require('./drill.cjs')
const only = process.env.ONLY?.split(','), url = `http://127.0.0.1:${port}/?probe`
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']

async function serve() {
  const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { cwd: folder, stdio: 'inherit' })
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error('Preview exited')
    if (await fetch(url).then(r => r.ok, () => false)) return server
    await new Promise(done => setTimeout(done, 250))
  }
  server.kill(); throw Error('Preview did not answer')
}
async function visit(browser, options) {
  const page = await browser.newPage({ locale: 'pl-PL', ...options }), errors = []
  page.on('pageerror', e => errors.push(e.message))
  // The same dice every time: exhibition, arenas and seeds repeat from run to run.
  await page.addInitScript(() => { let n = 7; const next = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0); Math.random = () => next() / 4294967296; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = next(); return a } })
  await page.goto(url); await page.waitForSelector('body[data-ready]', { timeout: 60000 })
  return { page, done: async () => { await page.close(); if (errors.length) throw Error(errors.join('\n')) } }
}
/** A preview of two fighters also says "fight". Only a match in which the player stands and may act counts. */
const playable = () => { const q = window.game.peek(), p = q.state?.players[0]; return q.scene === 'match' && q.state.phase === 'fight' && p.ground >= 0 && !p.stun && !p.down && !p.dead && !p.act && p.held < 0 && !q.state.freeze }

async function live(browser) {
  const size = { width: 844, height: 390 }, { page, done } = await visit(browser, { recordVideo: { dir: out, size }, viewport: size, hasTouch: true, isMobile: true })
  const shot = name => page.screenshot({ path: `${out}/${name}.png` }), tap = name => page.getByRole('button', { name }).tap(), film = page.video()
  await shot('menu'); await tap(/^Walcz/); await shot('setup'); await tap(/^Do walki/)
  await page.waitForFunction(playable, null, { timeout: 60000 })
  // From here the rival stands still, so the clip shows the player's hands and nothing else. Same path, same keyboard, known seed.
  await page.evaluate(() => {
    const g = window.game, s = g.sim.create({ roster: [{ name: 'A', fighter: 0 }, { name: 'B', fighter: 1 }], mode: 'duel', goal: 3, seed: 5, arena: g.sim.arenas.findIndex(a => a.name === 'Dojo') })
    s.drop = 1e9; const Local = g.loop.session.constructor
    return g.fight(new Local(g.sim, s, g.input, [{ device: 'me' }, { idle: true, mode: 'still' }]), () => undefined, null)
  })
  await page.waitForFunction(playable, null, { timeout: 60000 })
  const at = () => page.evaluate(() => window.game.peek().state.players[0].x), before = await at()
  // Which side a fighter starts on belongs to the rules, so the keys are chosen by it.
  const [on, off] = await page.evaluate(() => { const [p, q] = window.game.peek().state.players; return q.x > p.x }) ? ['KeyD', 'KeyA'] : ['KeyA', 'KeyD']
  await page.keyboard.down(on)
  await page.waitForFunction(x => { const p = window.game.peek().state.players[0]; return p.run && Math.abs(p.x - x) > 30 && p.ground >= 0 }, before, { timeout: 20000 })
  await shot('stride')
  const hold = async (key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key) }
  await page.keyboard.up(on); await page.waitForTimeout(700)
  await hold(off, 500); await hold(on, 500); await page.waitForTimeout(600); await hold('KeyW', 220); await page.waitForTimeout(1300)
  await page.keyboard.down(on); await page.waitForFunction(() => { const [p, q] = window.game.peek().state.players; return Math.abs(q.x - p.x) < 80 }, null, { timeout: 30000 }); await page.keyboard.up(on)
  await page.waitForFunction(playable, null, { timeout: 20000 })
  await page.keyboard.down('KeyJ'); await page.waitForFunction(() => window.game.peek().state.players[0].act, null, { timeout: 20000 }); await shot('fight'); await page.keyboard.up('KeyJ')
  for (let i = 0; i < 6; i++) await hold('KeyJ', 110)
  await page.waitForTimeout(1500); await hold('KeyK', 120); await page.waitForTimeout(1800)
  const report = { from: before, to: await at() }
  await done(); renameSync(await film.path(), `${out}/live.webm`); return report
}
/** Playwright brings a small ffmpeg along; it is enough for a video that keeps to the tick. */
function encoder() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || `${process.env.HOME}/.cache/ms-playwright`, dir = readdirSync(root).find(n => n.startsWith('ffmpeg'))
  return dir && `${root}/${dir}/ffmpeg-linux`
}
function ffmpeg(args, frames = []) {
  const run = spawn(encoder(), ['-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] })
  // If the encoder gives up, its exit code says so; the broken pipe itself is not news.
  run.stdin.on('error', () => undefined)
  for (const f of frames) run.stdin.write(f)
  run.stdin.end()
  return new Promise((done, fail) => run.on('close', c => c ? fail(Error('ffmpeg ' + c)) : done()))
}
/** Real time at sixty pictures a second, then the same pictures shown two and four times longer. */
async function movies(dir, frames) {
  await ffmpeg(['-f', 'image2pipe', '-avioflags', 'direct', '-c:v', 'mjpeg', '-framerate', '60', '-i', 'pipe:0', '-an', '-c:v', 'vp8', '-qmin', '0', '-qmax', '30', '-crf', '8', '-deadline', 'realtime', '-cpu-used', '6', '-b:v', '4M', `${dir}/1x.webm`], frames)
  for (const [name, slow] of [['half', 2], ['quarter', 4]]) await ffmpeg(['-itsscale', String(slow), '-i', `${dir}/1x.webm`, '-c', 'copy', `${dir}/${name}.webm`])
}
/** Twelve moments of a situation side by side, cut out around both fighters. */
async function sheet(file, shots, size) {
  const n = 12, w = 220, h = 220, cells = []
  for (let i = 0; i < n; i++) {
    const s = shots[Math.round(i * (shots.length - 1) / (n - 1))], k = s.scale, cw = Math.round(150 * k), left = Math.max(0, Math.min(size[0] - cw, Math.round(s.me[0] - cw * 0.42))), top = Math.max(0, Math.min(size[1] - cw, Math.round(s.me[1] - cw * 0.86)))
    cells.push({ input: await sharp(Buffer.from(s.jpg, 'base64')).extract({ left, top, width: Math.min(cw, size[0]), height: Math.min(cw, size[1]) }).resize(w, h).png().toBuffer(), left: (i % 6) * w, top: (i / 6 | 0) * h })
  }
  await sharp({ create: { width: w * 6, height: h * 2, channels: 3, background: '#222' } }).composite(cells).png().toFile(file)
}
async function drill(browser, name, mine, foe, clean) {
  const size = [960, 540], { page, done } = await visit(browser, { viewport: { width: 960, height: 540 } }), dir = `${out}/motion/${name}`
  mkdirSync(dir, { recursive: true })
  const gate = await page.evaluate(open, [mine, foe, clean]), all = [], log = {}
  for (const [key, o] of Object.entries(situations)) {
    if (only && !only.includes(key)) continue
    const shots = await page.evaluate(play, [o, size]), frames = shots.map(s => Buffer.from(s.jpg, 'base64'))
    await sheet(`${dir}/${key}.png`, shots, size)
    if (process.env.FRAMES === '1' || process.env.FRAMES?.split(',').includes(name)) { mkdirSync(`${dir}/${key}`, { recursive: true }); frames.forEach((f, i) => writeFileSync(`${dir}/${key}/${String(i).padStart(3, '0')}.jpg`, f)) }
    all.push(...frames); log[key] = shots.map(({ jpg, ...rest }) => rest)
  }
  writeFileSync(`${dir}/ticks.json`, JSON.stringify({ gate, situations: log }))
  // The page would go on drawing while the film is encoded.
  await done(); if (!process.env.STILLS) await movies(dir, all)
  return gate
}
async function run() {
  mkdirSync(out, { recursive: true })
  const server = await serve(); let browser
  try {
    browser = await chromium.launch({ args, executablePath: process.env.LOCAL_CHROMIUM || undefined })
    const report = { live: process.env.DRILL_ONLY ? null : await live(browser) }
    const casts = process.env.LIVE_ONLY ? [] : [['scarf', 0, 1, false], ['heavy', 1, 0, false], ['scarf-no-effects', 0, 1, true]].filter(c => !process.env.CAST || process.env.CAST.split(',').includes(c[0]))
    const drills = Object.fromEntries((await Promise.all(casts.map(c => drill(browser, ...c)))).map((gate, i) => [casts[i][0], gate]))
    writeFileSync(`${out}/capture.json`, JSON.stringify({ ...report, ...drills }, null, 1)); console.log('capture', JSON.stringify({ ...report, ...drills }))
  } finally { await browser?.close(); server.kill() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
