import { expect, type Page, test } from '@playwright/test'

/** The painted Dojo in a running game: it comes and goes with its arena, fails whole, and stays where the rules have the floor. */
interface Tex { destroyed: boolean; source: { destroyed: boolean } }
interface View {
  arena: number; prepare(sim: unknown, s: unknown): Promise<void>; toScreen(x: number, y: number): [number, number]
  stage: { theme: { id: string }; deck: { node: { toGlobal(p: { x: number; y: number }): { x: number; y: number } } } | null }
  backdrop: { shown: string; sky: { valley: { mesh: { texture: Tex } } } | null; sprites: { texture: Tex }[]; shelf: { size: number; warm(n: string): Promise<unknown> }; show(n: string): Promise<boolean> }
}
interface Sim { arenas: { name: string; decor?: string; theme: number }[]; create(o: object): { phase: string; map: number; walls: number[]; players: object[]; drop: number }; step(s: object, pads: object): void }
interface G { sim: Sim; view: View; loop: { paused: boolean; view: { tick(sim: Sim, s: object): void } }; app: { renderer: { gl: WebGL2RenderingContext } }; duel(o: object): void; peek(): { scene: string; state?: { phase: string; map: number } } }
const errors = new WeakMap<Page, string[]>()
const open = async (page: Page) => {
  const list: string[] = []; errors.set(page, list); page.on('pageerror', (e) => list.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()) })
  await page.goto('/?probe'); await page.waitForSelector('body[data-ready]', { timeout: 45_000 })
}
const fight = (page: Page, decor: string) => page.evaluate((d) => { const g = (window as unknown as { game: G }).game; g.duel({ fighter: 0, foe: 1, arena: g.sim.arenas.findIndex((a) => a.decor === d), level: 0 }) }, decor)
/** What is really on screen: the world, its floor and whether any picture in use has been thrown away. */
const seen = (page: Page) => page.evaluate(() => {
  const g = (window as unknown as { game: G }).game, v = g.view, b = v.backdrop, used = b.sky ? [b.sky.valley.mesh.texture] : b.sprites.map((s) => s.texture)
  return { scene: g.peek().scene, shown: b.shown, theme: v.stage.theme.id, deck: !!v.stage.deck, held: b.shelf.size, dead: used.some((t) => t.destroyed || !t.source || t.source.destroyed), decor: g.sim.arenas[v.arena]?.decor }
})
const dojo = { scene: 'match', shown: 'ash', theme: 'ash', deck: true, dead: false, decor: 'dojo' }, dock = { scene: 'match', shown: 'dusk', theme: 'dusk', deck: false, dead: false, decor: 'dock' }

test('the Dojo wears its painting and the next arena of the same light does not', async ({ page }) => {
  await open(page); await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(dojo)
  await fight(page, 'dock'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(dock)
  await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject({ ...dojo, held: 1 })
  expect(errors.get(page)).toEqual([])
})
test('changing arenas faster than they load ends on the last one, with one world in memory', async ({ page }) => {
  await open(page)
  for (const d of ['dojo', 'dock', 'forge', 'dojo', 'neon', 'dojo', 'dock', 'dojo', 'shrine', 'dojo']) { await fight(page, d); await page.waitForTimeout(30) }
  await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject({ ...dojo, held: 1 })
  expect(errors.get(page)).toEqual([])
})
test('the boards stay under the feet: contact line and floor of the rules within a pixel', async ({ page }) => {
  await open(page); await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(dojo)
  const off = await page.evaluate(async () => {
    const g = (window as unknown as { game: G }).game, v = g.view; let worst = 0
    for (let i = 0; i < 60; i++) { await new Promise(requestAnimationFrame); const p = v.stage.deck!.node.toGlobal({ x: 923, y: 674 }), [x, y] = v.toScreen(640, 600); worst = Math.max(worst, Math.abs(p.y - y), Math.abs(p.x - x)) }
    return worst
  })
  expect(off).toBeLessThan(1); expect(errors.get(page)).toEqual([])
})
test('with one layer missing the whole old hall comes back, and the painting returns with its file', async ({ page }) => {
  await page.route('**/ash-pine.webp', (r) => r.abort()); await open(page)
  await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject({ scene: 'match', shown: 'dusk', theme: 'dusk', deck: false, dead: false, decor: 'dojo' })
  await page.unroute('**/ash-pine.webp'); await fight(page, 'dojo')
  await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(dojo)
})
test('a Dojo that failed once stays the old hall until the next match, even when its files are back', async ({ page }) => {
  await page.route('**/ash-pine.webp', (r) => r.abort()); await open(page)
  const old = { scene: 'match', shown: 'dusk', theme: 'dusk', deck: false, dead: false, decor: 'dojo' }
  await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(old)
  await page.unroute('**/ash-pine.webp')
  // The same as coming back through a broken wall: the painting is warmed first, then the arena is entered again.
  await page.evaluate(async () => { const v = (window as unknown as { game: G }).game.view; await v.backdrop.shelf.warm('ash'); v.arena = -1 })
  await page.waitForTimeout(600); expect(await seen(page)).toMatchObject({ ...old, held: 1 })
})
test('a lost graphics context comes back with the painting', async ({ page }) => {
  await open(page); await fight(page, 'dojo'); await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject(dojo)
  // Bringing it back is allowed only once the page has heard of the loss, so each step waits for its event.
  const steps = await page.evaluate(async () => {
    const app = (window as unknown as { game: G }).game.app, gl = app.renderer.gl, x = gl.getExtension('WEBGL_lose_context')!, canvas = document.querySelector('canvas')!
    const heard = (name: string) => new Promise<string>((done) => { canvas.addEventListener(name, () => done(name), { once: true }); setTimeout(() => done('no ' + name), 15_000) })
    const lost = heard('webglcontextlost'); x.loseContext(); const first = await lost
    await new Promise((r) => setTimeout(r, 300)); while (gl.getError()); const back = heard('webglcontextrestored'); x.restoreContext(); return [first, 'error ' + gl.getError(), await back]
  })
  expect(steps).toEqual(['webglcontextlost', 'error 0', 'webglcontextrestored'])
  // The middle of the sky is warm paper, not the empty dark of a lost picture.
  const look = async () => {
    const shot = await page.screenshot({ clip: { x: 200, y: 60, width: 8, height: 8 } })
    const [r, g, b] = await page.evaluate(async (b64) => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d')!; x.drawImage(i, 0, 0); return [...x.getImageData(4, 4, 1, 1).data] }, shot.toString('base64'))
    return r! > 110 && r! > b! ? 'paper' : `${r} ${g} ${b}`
  }
  await expect.poll(look, { timeout: 15_000 }).toBe('paper')
})
test('the painted Dojo opens without a network, even when it was never visited before', async ({ page, context }) => {
  // The game registers it only over https; here the test does.
  await open(page); await page.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready })
  await page.waitForFunction(() => navigator.serviceWorker.ready.then((r) => r.active?.state === 'activated'))
  await page.reload(); await page.waitForSelector('body[data-ready]'); await context.setOffline(true)
  await page.reload(); await page.waitForSelector('body[data-ready]'); await fight(page, 'dojo')
  await expect.poll(() => seen(page), { timeout: 30_000 }).toMatchObject({ scene: 'match', shown: 'ash', theme: 'ash', deck: true, dead: false })
})
