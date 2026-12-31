// Looks at the Dojo in a real duel. node .github/studio/arena.cjs [game folder] [out folder] [port]
// Five screens; the middle, both walls, a jump, a fall, a block, the widest and the closest frame. Also measures that the drawn
// contact line of the boards is where the rules have the floor, that no edge of the painting is in the picture, and what is held in memory.
// SIZES=844x390,1280x720 and ONLY=middle,left narrow it. FILM=1 also writes every scene of a screen as one video, normal and four times slower. HUD=1 keeps the bars, CALM=1 is the calm setting, CLEAN=1 leaves out effects.
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { mkdirSync, writeFileSync, readdirSync } = require('node:fs')
const { spawn } = require('node:child_process')
const [folder = 'game', out = 'arena', port = '4177'] = process.argv.slice(2)
const { chromium } = createRequire(resolve('game/package.json'))('@playwright/test'), url = `http://127.0.0.1:${port}/?probe`
const { open } = require('./drill.cjs')
const sizes = (process.env.SIZES || '844x390,1280x720,1024x768,936x390,740x360').split(',').map(s => s.split('x').map(Number)), only = process.env.ONLY?.split(',')
// Where both stand, what they press by tick, how long, and whether the picture must be opened to its widest.
const scenes = {
  middle: { x: [560, 720], ticks: 60 },
  close: { x: [610, 670], ticks: 130 },
  left: { x: [140, 210], ticks: 90 },
  right: { x: [1070, 1140], ticks: 90 },
  run: { x: [330, 900], ticks: 46, me: `t => 2` },
  reverse: { x: [330, 900], ticks: 38, me: `t => t < 26 ? 2 : 1` },
  jump: { x: [560, 700], ticks: 26, me: `t => t > 2 && t < 18 ? 16 : 0` },
  heavy: { x: [609, 671], ticks: 24, me: `t => t > 3 && t < 7 ? 512 : 0` },
  block: { x: [609, 671], ticks: 34, me: `t => t > 15 && t < 19 ? 512 : 0`, foe: `t => 64` },
  fall: { x: [609, 671], ticks: 74, foe: `t => t > 2 && t < 34 && t % 6 < 2 ? 32 : 0` },
  rise: { x: [609, 671], ticks: 108, foe: `t => t > 2 && t < 34 && t % 6 < 2 ? 32 : 0` },
  splat: { x: [300, 1000], ticks: 12, wall: true },
  widest: { x: [130, 1150], ticks: 150 },
  highest: { x: [150, 1130], ticks: 90, lift: true },
}
/** In the page: sets one scene up and plays it by hand. */
function stage([o, calm, film]) {
  const shots = [], c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight
  const g = window.game, d = window.drill, [p, q] = d.state.players, me = o.me ? (0, eval)(o.me) : () => 0, foe = o.foe ? (0, eval)(o.foe) : () => 0
  d.reset(100); g.view.camera.motion = calm ? 0 : 1; d.state.walls = [2, 2]
  Object.assign(p, { x: o.x[0], f: 1 }); Object.assign(q, { x: o.x[1], f: -1 }); g.view.camera.cut(d.state)
  if (o.wall) Object.assign(p, { vx: -16, vy: -5, y: p.y - 60, ground: -1, stun: 30, kd: 1, x: 170 })
  for (let i = 0; i < o.ticks; i++) { if (o.lift) Object.assign(p, { y: 130, vy: 0, vx: 0 }); d.step(me(i), foe(i)); g.loop.view.render(1, 1, d.state); if (film && i % 2) { g.app.render(); c.getContext('2d').drawImage(g.app.canvas, 0, 0, c.width, c.height); shots.push(c.toDataURL('image/jpeg', 0.9).split(',')[1]) } }
  g.app.render()
  const v = g.view, deck = v.stage.deck, k = innerHeight / v.camera.view.h, floor = v.toScreen(640, 600)[1], out = { frame: [v.camera.view.x - innerWidth / k / 2, v.camera.view.y - v.camera.view.h / 2, innerWidth / k, v.camera.view.h].map(Math.round), players: d.state.players.map(b => [Math.round(b.x), Math.round(b.y)]), walls: [...d.state.walls], shots }
  if (deck) {
    const at = deck.node.toGlobal({ x: 923, y: 674 }), sky = v.backdrop.sky, box = s => { const b = s.getBounds(); return [b.x, b.y, b.x + b.width, b.y + b.height].map(n => +n.toFixed(1)) }
    out.contact = +Math.abs(at.y - floor).toFixed(3)
    const [a, b, c, e] = box(sky.valley.mesh), t = box(sky.temple), f = box(deck.planks ?? deck.node)
    const uv = sky.valley.uv; out.view = [uv[0], uv[1], uv[2], uv[5]].map(n => +n.toFixed(4)); if (uv[0] < 0 || uv[1] < 0 || uv[2] > 1 || uv[5] > 1) out.beyond = true; out.valley = [a, b, c, e]; out.temple = t
    out.open = [out.beyond && 'beyond the painting', a > 0.5 && 'valley left', b > 0.5 && 'valley top', c < innerWidth - 0.5 && 'valley right', e < Math.min(innerHeight, v.toScreen(0, deck.back)[1]) && 'valley bottom', t[2] < innerWidth - 0.5 && 'temple right', f[0] > 0 && 'deck left', f[2] < innerWidth && 'deck right', f[3] < innerHeight && 'deck bottom'].filter(Boolean)
  }
  return out
}
/** Playwright brings a small ffmpeg along. Every second tick is filmed, so thirty pictures are one second. */
async function movie(size, shots) {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || `${process.env.HOME}/.cache/ms-playwright`, tool = `${root}/${readdirSync(root).find(n => n.startsWith('ffmpeg'))}/ffmpeg-linux`
  const run = (args, feed = []) => new Promise((done, fail) => { const p = spawn(tool, ['-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); p.stdin.on('error', () => undefined); for (const f of feed) p.stdin.write(f); p.stdin.end(); p.on('close', c => c ? fail(Error('ffmpeg ' + c)) : done()) })
  await run(['-f', 'image2pipe', '-avioflags', 'direct', '-c:v', 'mjpeg', '-framerate', '30', '-i', 'pipe:0', '-an', '-c:v', 'vp8', '-qmin', '0', '-qmax', '34', '-crf', '10', '-deadline', 'realtime', '-cpu-used', '6', '-b:v', '3M', `${out}/${size}.webm`], shots.map(s => Buffer.from(s, 'base64')))
  await run(['-itsscale', '4', '-i', `${out}/${size}.webm`, '-c', 'copy', `${out}/${size}-quarter.webm`])
}
async function look(browser, [width, height]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: +(process.env.DPR || 1), locale: 'pl-PL' }), errors = [], log = {}, film = []
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => { let n = 7; const next = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0); Math.random = () => next() / 4294967296; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = next(); return a } })
  await page.goto(url); await page.waitForSelector('body[data-ready]', { timeout: 60000 })
  await page.evaluate(open, [0, 1, !!process.env.CLEAN])
  if (process.env.HUD) await page.evaluate(() => document.querySelectorAll('#ui *').forEach(e => { e.style.visibility = '' }))
  for (const [name, o] of Object.entries(scenes)) {
    if (only && !only.includes(name)) continue
    const { shots, ...said } = await page.evaluate(stage, [o, !!process.env.CALM, !!process.env.FILM]); log[name] = said; film.push(...shots)
    await page.screenshot({ path: `${out}/${width}x${height}-${name}.png` })
  }
  await page.close(); if (film.length) await movie(`${width}x${height}`, film)
  if (errors.length) log.errors = errors
  return [`${width}x${height}`, log]
}
async function run() {
  mkdirSync(out, { recursive: true })
  const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { cwd: folder, stdio: 'ignore' })
  for (let i = 0; i < 80 && !(await fetch(url).then(r => r.ok, () => false)); i++) await new Promise(done => setTimeout(done, 250))
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], executablePath: process.env.LOCAL_CHROMIUM || undefined })
  try {
    const all = Object.fromEntries(await Promise.all(sizes.map(s => look(browser, s)))), bad = []
    for (const [size, log] of Object.entries(all)) { if (log.errors) bad.push(size + ': ' + log.errors.join(' | ')); for (const [name, r] of Object.entries(log)) if (r.contact > 1 || r.open?.length) bad.push(`${size} ${name}: contact ${r.contact}, open ${r.open}`) }
    writeFileSync(`${out}/arena.json`, JSON.stringify(all, null, 1)); console.log(bad.length ? 'arena: ' + bad.join('\n') : `arena: ${sizes.length} screens in order`)
    if (bad.length) process.exitCode = 1
  } finally { await browser.close(); server.kill() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
