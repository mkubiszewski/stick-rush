// Where a frame goes. node .github/studio/profile.cjs [game folder] [out.json] [port]
// Software-rendered Chromium: script times compare builds with each other, frame pacing here says nothing about a phone.
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { writeFileSync } = require('node:fs')
const { spawn } = require('node:child_process')
const [folder = 'game', out = 'profile.json', port = '4175'] = process.argv.slice(2)
const { chromium } = createRequire(resolve('game/package.json'))('@playwright/test'), url = `http://127.0.0.1:${port}/?probe`
const SECONDS = +(process.env.SECONDS || 8)

/** In the page: wraps the parts of a frame with a clock and watches it for a while. */
async function watch(seconds) {
  const g = window.game, parts = { frame: [], sim: [], tick: [], render: [], gpu: [] }, gaps = [], undo = [], now = () => performance.now()
  const time = (o, k, name) => { const own = Object.hasOwn(o, k), f = o[k]; o[k] = function (...a) { const t = now(), r = f.apply(this, a); parts[name].push(now() - t); return r }; undo.push(() => { if (own) o[k] = f; else delete o[k] }) }
  time(g.loop.session, 'advance', 'sim'); time(g.loop.view, 'tick', 'tick'); time(g.loop.view, 'render', 'render'); time(g.app.renderer, 'render', 'gpu')
  const gl = g.app.renderer.gl; let draws = 0
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = gl[k]; if (f) { gl[k] = function (...a) { draws++; return f.apply(this, a) }; undo.push(() => { gl[k] = f }) } }
  const heap = () => performance.memory?.usedJSHeapSize ?? 0; let grown = 0, last = heap(), was = now(), frames = 0
  const end = was + seconds * 1000
  await new Promise(done => { const loop = () => { const t = now(), h = heap(); gaps.push(t - was); was = t; frames++; if (h > last) grown += h - last; last = h; t < end ? requestAnimationFrame(loop) : done() }; requestAnimationFrame(loop) })
  undo.forEach(f => f())
  const row = a => { const s = [...a].sort((p, q) => p - q), at = p => +(s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0).toFixed(3); return { n: s.length, p50: at(0.5), p95: at(0.95), p99: at(0.99), perSecond: +(a.reduce((x, y) => x + y, 0) / seconds).toFixed(1) } }
  const long = gaps.slice(1)
  return { scene: g.peek().scene, frames, dpr: devicePixelRatio, canvas: [g.app.canvas.width, g.app.canvas.height], drawsPerFrame: +(draws / frames).toFixed(1), heapKBPerSecond: Math.round(grown / 1024 / seconds), pacing: row(long), over20ms: long.filter(v => v > 20).length, over33ms: long.filter(v => v > 33.4).length, over50ms: long.filter(v => v > 50).length, ...Object.fromEntries(Object.entries(parts).filter(([, v]) => v.length).map(([k, v]) => [k, row(v)])) }
}
async function run() {
  const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { cwd: folder, stdio: 'ignore' })
  for (let i = 0; i < 80 && !(await fetch(url).then(r => r.ok, () => false)); i++) await new Promise(done => setTimeout(done, 250))
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'], executablePath: process.env.LOCAL_CHROMIUM || undefined })
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'pl-PL' }), begun = Date.now()
    await page.addInitScript(() => { let n = 7; const next = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0); Math.random = () => next() / 4294967296 })
    await page.goto(url); await page.waitForSelector('body[data-ready]', { timeout: 60000 })
    const report = { renderer: 'SwiftShader (software), headless Chromium, CPU of the runner', seconds: SECONDS, ready: Date.now() - begun }
    await page.waitForTimeout(2500); report.menu = await page.evaluate(watch, SECONDS)
    await page.evaluate(async () => {
      const g = window.game, Local = g.loop.session.constructor, s = g.sim.create({ roster: [{ name: 'A', fighter: 0 }, { name: 'B', fighter: 1 }], mode: 'duel', goal: 9, seed: 5, arena: g.sim.arenas.findIndex(a => a.name === 'Dojo') })
      await g.fight(new Local(g.sim, s, g.input, [{ bot: 2 }, { bot: 2 }]), () => undefined, null)
    })
    await page.waitForFunction(() => window.game.peek().state?.phase === 'fight' && window.game.peek().scene === 'match', null, { timeout: 60000 })
    await page.waitForTimeout(1000); report.fight = await page.evaluate(watch, SECONDS)
    writeFileSync(out, JSON.stringify(report, null, 1)); console.log(JSON.stringify(report, null, 1))
  } finally { await browser.close(); server.kill() }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
