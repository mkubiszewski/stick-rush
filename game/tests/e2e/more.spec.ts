import { expect, type Page, test } from '@playwright/test'

/** The campaign and everything a player does alone. Story content is not named here: only places by their ids. */
interface State { phase: string; tick: number; round: number; goal: number; players: { x: number; y: number; hp: number; stun: number; inv: number; vx: number }[]; roster: { wins: number; name: string; wear: number[] }[]; world?: { at: string } }
interface Session { state: State; sim: unknown; advance(): boolean }
interface Game {
  scene: string; loop: { session: Session | null; paused: boolean; view: { tick(sim: unknown, s: State): void }; onTick(s: Session): void }; input: { tapped: Set<string>; down: Set<string> }
  progress: { tour: number[]; school: boolean; road: { lvl: number; wear: number[] }; run: { t: number; log: number[] } | null; modes: { Course: { pack(r: object, name: string): string } } }
  climb(i: number): void; school(): void; yard(): void
}
declare global { interface Window { game: Game; saved?: string } }
const errors = new WeakMap<Page, string[]>()
const open = async (page: Page, path = '/?probe') => {
  if (!errors.has(page)) { const list: string[] = []; errors.set(page, list); page.on('pageerror', (e) => list.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()) }) }
  await page.goto(path); await page.waitForSelector('body[data-ready]', { timeout: 45_000 })
}
const at = (page: Page) => page.evaluate(() => { const g = window.game, s = g.loop.session?.state; return { scene: g.scene, phase: s?.phase, tick: s?.tick ?? 0, x: s?.players[0]?.x ?? 0, place: s?.world?.at } })
const scene = (page: Page, want: string) => expect.poll(async () => { const s = await at(page); return s.scene + ' ' + s.phase }, { timeout: 40_000 }).toBe(want)
/** Wins the running match with real strikes, in game time and not on the clock of a slow machine. */
const win = (page: Page) => page.evaluate(() => {
  const l = window.game.loop, q = l.session!, s = q.state; l.paused = true; s.roster[0]!.wins = s.goal - 1
  for (let i = 0; i < 3000 && s.phase !== 'end'; i++) {
    const [a, b] = s.players
    if (s.phase === 'fight' && i % 60 === 0) { a!.x = 600; a!.hp = 100; b!.hp = 0.5; Object.assign(b!, { x: 640, y: a!.y, stun: 60, inv: 0, vx: 0 }) }
    if (s.phase === 'fight' && i % 60 === 2) window.game.input.tapped.add('KeyK')
    if (q.advance()) { l.view.tick(q.sim, s); l.onTick(q) }
  }
  l.paused = false; return s.phase
})
test.afterEach(({ page }) => { expect(errors.get(page) ?? []).toEqual([]) })

test('the campaign starts, can be walked, paused, left and picked up after a reload', async ({ page }) => {
  await open(page); await page.getByRole('button', { name: /^Kampania/ }).click()
  await page.getByRole('button', { name: 'Zacznij historię', exact: true }).click(); await expect.poll(async () => (await at(page)).scene, { timeout: 40_000 }).toBe('story')
  const place = (await at(page)).place; expect(place).toBeTruthy()
  // Scenes with talk pass on a key; walking is what must work once they are over.
  const moved = await page.evaluate(() => {
    const l = window.game.loop, q = l.session!, s = q.state, I = window.game.input; l.paused = true; let best = 0; const from = s.players[0]!.x
    for (let i = 0; i < 6000 && best < 200; i++) { I.down.clear(); if (s.phase === 'fight') I.down.add('KeyD'); if (i % 40 === 5) I.tapped.add('KeyJ'); if (q.advance()) l.view.tick(q.sim, s); best = Math.max(best, Math.abs(s.players[0]!.x - from)) }
    I.down.clear(); l.paused = false; return best
  })
  expect(moved).toBeGreaterThanOrEqual(200)
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeVisible()
  await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.waitForTimeout(300)
  await open(page); await page.getByRole('button', { name: /^Kampania/ }).click(); await page.getByRole('button', { name: 'Graj dalej' }).click()
  await expect.poll(async () => (await at(page)).scene, { timeout: 40_000 }).toBe('story'); expect((await at(page)).place).toBe(place)
})
test('a rival of the tournament falls: stars, points, next rival, the last blow again', async ({ page }) => {
  await open(page); await page.getByRole('button', { name: /^Trening/ }).click(); await page.getByRole('button', { name: /^Turniej/ }).click()
  await expect(page.locator('.rival:not([disabled])')).toHaveCount(1); await page.getByRole('button', { name: 'Zmierz się' }).click(); await scene(page, 'match fight')
  expect(await win(page)).toBe('end'); await expect(page.getByRole('button', { name: 'Następny rywal' })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText(/^\+\d+ punktów/)).toBeVisible(); expect(await page.evaluate(() => window.game.progress.tour[0])).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Ostatni cios' }).click(); await expect.poll(async () => (await at(page)).scene).toBe('replay'); await page.getByRole('button', { name: 'Zakończ powtórkę' }).click()
  await page.getByRole('button', { name: 'Następny rywal' }).click(); await scene(page, 'match fight'); expect(await page.evaluate(() => window.game.loop.session!.state.roster[1]!.name)).toBe('Kaptur')
  await open(page); await page.getByRole('button', { name: /^Trening/ }).click(); await page.getByRole('button', { name: /^Turniej/ }).click(); await expect(page.locator('.rival:not([disabled])')).toHaveCount(2)
})
test('the school teaches the first move with a real key', async ({ page }) => {
  await open(page); await page.evaluate(() => window.game.school()); await scene(page, 'match fight'); await expect(page.locator('.lesson b')).toHaveText('Zarzuć szarfę')
  await expect(async () => { await page.keyboard.press('KeyE', { delay: 50 }); await expect(page.locator('.lesson .did')).toHaveCount(1, { timeout: 1500 }) }).toPass({ timeout: 40_000 })
})
test('a run sent by someone opens the course with their ghost', async ({ page }) => {
  await open(page); const hash = await page.evaluate(() => window.game.progress.modes.Course.pack({ t: 20, log: Array.from({ length: 242 }, (_, i) => (i % 2 ? 599 : 340 + ((i / 2) * 4580) / 120)) }, 'Ada'))
  await page.goto('about:blank'); await open(page, '/?probe#' + hash); await expect(page.locator('.yard .time b')).toHaveText(/^Ada: 20,00/, { timeout: 40_000 }); expect(new URL(page.url()).hash).toBe('')
})
test('looks won in the first release are worn in the new one and stay after a reload', async ({ page }) => {
  await page.addInitScript(() => { localStorage['brawl.road'] = JSON.stringify({ xp: 10, lvl: 30, wear: [1, 0, 0], tasks: [0, 1, 2], got: [0, 0, 0], next: 3, done: 0, wins: [0, 0, 0, 0, 0, 0], matches: 40, extra: [] }) })
  await open(page); expect(await page.evaluate(() => [window.game.progress.road.lvl, window.game.progress.road.wear[0]])).toEqual([30, 1])
  await page.getByRole('button', { name: /^Szafa/ }).click(); await page.getByRole('button', { name: 'Kurtka lotnika' }).click(); await expect(page.locator('.look.on')).toHaveText(/Kurtka lotnika/)
  await open(page); const worn = await page.evaluate(() => window.game.progress.road.wear); expect(worn[3]).toBeGreaterThan(0)
  await page.evaluate(() => window.game.climb(0)); await scene(page, 'match fight'); expect(await page.evaluate(() => window.game.loop.session!.state.roster[0]!.wear)).toEqual(worn)
})
test('outfits and the music of the story are fetched only when needed', async ({ page }) => {
  const sw = await (await page.request.get('/sw.js')).text(), [now = '', later = ''] = sw.split('const later')
  expect(now).not.toMatch(/fighter-\w+-\d\.webp|audio\/tale-/); expect(later).toMatch(/fighter-scarf-1\.webp/); expect(later).toMatch(/audio\/tale-/)
})
test('a choice made right before the page closes is kept', async ({ page }) => {
  type Kept = { game: { store: { profile: { bestChain: number }; saveProfile(): Promise<void> } } }
  await open(page)
  for (const n of [3, 4, 5]) {
    // The page stays busy until it is gone, as on a slow phone: an answer from the database can no longer reach it.
    await page.evaluate((v) => { const { store } = (window as unknown as Kept).game; store.profile.bestChain = v; void store.saveProfile(); location.reload(); const t = performance.now(); while (performance.now() - t < 60); }, n).catch(() => undefined)
    await page.waitForTimeout(200); await page.waitForSelector('body[data-ready]', { timeout: 45_000 }); expect(await page.evaluate(() => (window as unknown as Kept).game.store.profile.bestChain)).toBe(n)
  }
})
