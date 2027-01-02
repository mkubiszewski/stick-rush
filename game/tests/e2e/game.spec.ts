import { expect, type Page, test } from '@playwright/test'

interface Probe { peek(): { scene: string; state: { phase: string; tick: number; round: number; map: number; seed: number; players: { x: number; y: number; hp: number; vx: number; dead: boolean }[]; roster: { wins: number; fighter: number }[] }; session: { stats?: { desync: number; rollbacks: number; rtt: number }; ticks?: number }; particles: number }; duel(o: object): void; meet(t: object, seat: number): void; party(o: object): void; store: { profile: { wins: number; losses: number; name: string } } }
const errors = new WeakMap<Page, string[]>()
const open = async (page: Page, path = '/?probe') => {
  const list: string[] = []; errors.set(page, list)
  page.on('pageerror', (e) => list.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()) })
  await page.goto(path); await page.waitForSelector('body[data-ready]', { timeout: 45_000 })
}
const peek = (page: Page) => page.evaluate(() => { const q = (window as unknown as { game: Probe }).game.peek(); return { scene: q.scene, phase: q.state?.phase, tick: q.state?.tick, round: q.state?.round, x: q.state?.players[0]?.x ?? 0, y: q.state?.players[0]?.y ?? 0, foeHp: q.state?.players[1]?.hp ?? 0, map: q.state?.map } })
/** Waits in game time, not on the clock: a machine that draws in software runs the game slower than real time. */
const ticks = async (page: Page, n: number) => { const from = (await peek(page)).tick!; await expect.poll(async () => (await peek(page)).tick, { timeout: 30_000, intervals: [30] }).toBeGreaterThanOrEqual(from + n) }
/** Looks often: the opponent does not wait for a test that notices the bell a second late. */
const fighting = (page: Page) => expect.poll(async () => { const s = await peek(page); return s.scene + s.phase }, { timeout: 30_000, intervals: [30] }).toBe('matchfight')
test.afterEach(({ page }) => { expect(errors.get(page) ?? []).toEqual([]) })

test('menu to a duel with the keyboard alone, move, strike, pause and leave', async ({ page }) => {
  await open(page)
  await page.keyboard.press('ArrowDown'); await expect(page.locator('.item').first()).toBeFocused()
  await page.keyboard.press('Enter'); await expect(page.getByRole('heading', { name: 'Walcz' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Do walki' })).toBeFocused(); await page.keyboard.press('Enter')
  await fighting(page)
  const from = await peek(page); await page.keyboard.down('KeyD'); await ticks(page, 21); await page.keyboard.up('KeyD')
  expect((await peek(page)).x).toBeGreaterThan(from.x + 25)
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeVisible()
  const held = (await peek(page)).tick; await page.waitForTimeout(300); expect((await peek(page)).tick).toBe(held)
  await page.getByRole('button', { name: 'Ustawienia' }).click(); await expect(page.getByText('Muzyka')).toBeVisible()
  await page.getByRole('button', { name: 'Wróć' }).click(); await page.getByRole('button', { name: 'Wróć do gry' }).click()
  await expect.poll(async () => (await peek(page)).tick).toBeGreaterThan(held!)
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0)
  const back = (await peek(page)).tick!; await expect.poll(async () => (await peek(page)).tick).toBeGreaterThan(back)
  await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Zakończ walkę' }).click()
  await expect(page.getByRole('button', { name: /Wróć do walki/ })).toBeVisible()
})
test('an interrupted duel survives a reload', async ({ page }) => {
  await open(page); await page.evaluate(() => (window as unknown as { game: Probe }).game.duel({ fighter: 3, foe: 2, arena: 16, level: 0 })); await fighting(page)
  await page.waitForTimeout(500); const was = await peek(page)
  await page.evaluate(() => dispatchEvent(new Event('pagehide'))); await page.waitForTimeout(250)
  await page.reload(); await page.waitForSelector('body[data-ready]'); await page.getByRole('button', { name: /Wróć do walki/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible(); const now = await peek(page)
  expect(now.map).toBe(was.map); expect(now.tick!).toBeGreaterThanOrEqual(was.tick!)
})
test('saves of the first release are read and left as they were', async ({ page }) => {
  await page.addInitScript(() => { localStorage['brawl.name'] = '"Ania"'; localStorage['brawl.fighter'] = '4'; localStorage['brawl.world'] = '{"ch":3}'; localStorage['brawl.volume'] = '{"music":0.2,"fx":0.4}' })
  await open(page)
  const got = await page.evaluate(async () => { const g = (window as unknown as { game: Probe & { store: { settings: { music: number } } } }).game; const db = await new Promise<IDBDatabase>((ok) => { const r = indexedDB.open('stick-rush'); r.onsuccess = () => ok(r.result) }); const kept = await new Promise((ok) => { const r = db.transaction('legacy').objectStore('legacy').get('brawl.world'); r.onsuccess = () => ok(r.result) }); return { name: g.store.profile.name, music: g.store.settings.music, kept, still: localStorage['brawl.world'] as string } })
  expect(got).toEqual({ name: 'Ania', music: 0.2, kept: '{"ch":3}', still: '{"ch":3}' })
})
test('a whole match ends with a result and starts again', async ({ page }) => {
  await open(page); await page.evaluate(() => (window as unknown as { game: Probe }).game.duel({ fighter: 0, foe: 1, arena: 16, level: 1 })); await fighting(page)
  // Nobody waits for a full match here: the opponent is simply worn down each round.
  for (let i = 0; i < 12; i++) {
    await page.evaluate(() => { const s = (window as unknown as { game: Probe }).game.peek().state, w = s as unknown as { roster: { wins: number }[]; phase: string }; if (w.phase === 'fight') { w.roster[0]!.wins = 2; s.players[1]!.hp = 1; s.players[1]!.x = s.players[0]!.x + 50 } })
    await page.keyboard.press('KeyJ', { delay: 60 }); await ticks(page, 20).catch(() => undefined)
    if (['outro', 'end'].includes((await peek(page)).phase!)) break
  }
  await expect(page.getByRole('heading', { name: 'Zwycięstwo' })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Jeszcze raz' }).click(); await fighting(page)
})
test('four seats, weapons and cards: a brawl runs through several rounds', async ({ page }) => {
  await open(page); await page.evaluate(() => (window as unknown as { game: Probe }).game.party({ mode: 'mix', seats: [0, 1, 2, 4].map((fighter) => ({ by: 'bot', fighter })) })); await fighting(page)
  await page.evaluate(() => { const g = (window as unknown as { game: Probe }).game; setInterval(() => { const s = g.peek().state; if (s?.phase === 'fight') s.players.slice(1).forEach((p) => { p.hp = Math.min(p.hp, 3) }) }, 200) })
  await expect.poll(async () => (await peek(page)).round, { timeout: 110_000 }).toBeGreaterThanOrEqual(2)
})
/** The same interface the internet link uses, carried by a channel between tabs that is late and loses packets. */
const join = (page: Page, line: string, seat: number) => page.evaluate(([line, seat]) => {
  const ch = new BroadcastChannel(line), link = { onMessage: (_: unknown) => undefined, onClose: (_: string) => undefined, close: () => { ch.postMessage({ seat, d: 'bye' }) }, send(d: unknown) { if (Math.random() > 0.08) setTimeout(() => { try { ch.postMessage({ seat, d }) } catch { /* closed */ } }, 25 + Math.random() * 30) } }
  ch.onmessage = (e: MessageEvent<{ seat: number; d: unknown }>) => { if (e.data.seat === seat) return; if (e.data.d === 'bye') link.onClose('left'); else link.onMessage(e.data.d) }
  ;(window as unknown as { game: Probe }).game.meet(link, seat)
}, [line, seat] as const)
const net = (p: Page) => p.evaluate(() => { const s = (window as unknown as { game: Probe }).game.peek().session; return { ...s.stats!, ticks: s.ticks! } })
test('two browsers meet in a room, play one duel over rollback, stay identical and come back', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, locale: 'pl-PL' }), a = await ctx.newPage(), b = await ctx.newPage()
  await Promise.all([open(a), open(b)]); await join(a, 'one', 0); await join(b, 'one', 1)
  await expect(b.getByRole('status').filter({ hasText: 'Gospodarz rozpoczyna mecz' })).toBeVisible({ timeout: 20_000 }); await a.getByRole('button', { name: 'Do walki' }).click(); await Promise.all([fighting(a), fighting(b)])
  for (let i = 0; i < 6; i++) { await a.keyboard.press(i % 2 ? 'KeyJ' : 'KeyK'); await b.keyboard.down('ArrowLeft'); await ticks(b, 16); await b.keyboard.up('ArrowLeft'); await b.keyboard.press('KeyW') }
  await Promise.all([ticks(a, 90), ticks(b, 90)])
  const [x, y] = await Promise.all([net(a), net(b)])
  expect(x.desync + y.desync).toBe(0); expect(x.rollbacks + y.rollbacks).toBeGreaterThan(3); expect(Math.min(x.ticks, y.ticks)).toBeGreaterThan(180)
  await b.keyboard.press('Escape'); await b.getByRole('button', { name: 'Zakończ walkę' }).click()
  await expect(a.getByRole('heading', { name: 'Pokój' })).toBeVisible({ timeout: 20_000 })
  for (const p of [a, b]) expect(errors.get(p)).toEqual([])
  await ctx.close()
})
test('three people and a bot share one brawl', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 }, locale: 'pl-PL' }), [a, b, c] = await Promise.all([ctx.newPage(), ctx.newPage(), ctx.newPage()]) as [Page, Page, Page]
  await Promise.all([a, b, c].map((p) => open(p))); await join(a, 'l1', 0); await join(b, 'l1', 1); await join(a, 'l2', 0); await join(c, 'l2', 1)
  await expect(a.locator('.seat span')).toHaveCount(2, { timeout: 20_000 }); await a.locator('.steps').last().getByRole('button', { name: '1' }).click()
  await a.getByRole('button', { name: 'Do walki' }).click(); await Promise.all([a, b, c].map(fighting)); await Promise.all([a, b, c].map((p) => ticks(p, 120)))
  const q = await Promise.all([a, b, c].map(net)); expect(q.map((s) => s.desync)).toEqual([0, 0, 0])
  expect(await b.evaluate(() => (window as unknown as { game: Probe }).game.peek().state.roster.length)).toBe(4)
  // One of them closes the game: the other two play on.
  await c.keyboard.press('Escape'); await c.getByRole('button', { name: 'Zakończ walkę' }).click()
  await expect(b.locator('.toast')).toBeVisible({ timeout: 20_000 }); await Promise.all([a, b].map((p) => ticks(p, 60))); expect((await net(a)).desync + (await net(b)).desync).toBe(0)
  for (const p of [a, b, c]) expect(errors.get(p)).toEqual([])
  await ctx.close()
})
test('the first release ships beside the new one', async ({ page }) => {
  const r = await page.request.get('/classic/index.html'); expect(r.ok()).toBe(true)
  const sw = await (await page.request.get('/sw.js')).text(); expect(sw).toContain('fighter-scarf.webp'); expect(sw).not.toContain('classic/')
})
test('touch: stick and buttons drive the fighter @phone', async ({ page }) => {
  test.skip(!test.info().project.use.hasTouch, 'touch project only')
  await open(page); await page.evaluate(() => (window as unknown as { game: Probe }).game.duel({ fighter: 0, foe: 1, arena: 16, level: 0 })); await fighting(page)
  await expect(page.locator('.act-hit')).toBeVisible()
  // The opponent sleeps, and the page itself notes the highest point: a hop is shorter than the gap between two looks on a slow machine.
  await page.evaluate(() => {
    type Body = { y: number; stun: number }; const w = window as unknown as { game: { loop: { session: { state: { players: Body[] }; advance: () => unknown } } }; peak: number }, s = w.game.loop.session, step = s.advance.bind(s)
    w.peak = 1e9; s.advance = () => { s.state.players[1]!.stun = 60; const r = step(); w.peak = Math.min(w.peak, s.state.players[0]!.y); return r }
  })
  const from = await peek(page), cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 130, y: 250, id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 175, y: 250, id: 1 }] })
  await ticks(page, 21); expect((await peek(page)).x).toBeGreaterThan(from.x + 20)
  const box = (await page.locator('.act-jump').boundingBox())!
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 175, y: 250, id: 1 }, { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 2 }] })
  await expect.poll(() => page.evaluate(() => (window as unknown as { peak: number }).peak)).toBeLessThan(from.y - 15); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  for (const b of await page.locator('.act').all()) { const r = (await b.boundingBox())!; expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(42) }
})
test('touch: left-handed and simple layouts reach every move @phone', async ({ page }) => {
  test.skip(!test.info().project.use.hasTouch, 'touch project only')
  await open(page); await page.evaluate(() => (window as unknown as { game: Probe }).game.duel({ fighter: 0, foe: 1, arena: 16, level: 0 })); await fighting(page)
  type G = { game: { input: { touchBits: number }; touch: { arrange(p: string): void } } }
  const cdp = await page.context().newCDPSession(page), touch = (type: string, touchPoints: { x: number; y: number; id: number }[]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints }), bits = () => page.evaluate(() => (window as unknown as G).game.input.touchBits)
  const plan = (p: string) => page.evaluate((q) => (window as unknown as G).game.touch.arrange(q), p), spot = async (b: string) => { const r = (await page.locator('.act-' + b).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 } }
  const inside = async () => { for (const b of await page.locator('.act:visible').all()) { const r = (await b.boundingBox())!; expect(r.x).toBeGreaterThanOrEqual(0); expect(r.y).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(740); expect(r.y + r.height).toBeLessThanOrEqual(360) } }
  await plan('lefty'); await inside(); const hit = await spot('hit'); expect(hit.x).toBeLessThan(370)
  await touch('touchStart', [hit]); expect(await bits()).toBe(32); await touch('touchEnd', [])
  await touch('touchStart', [{ x: 600, y: 250, id: 1 }]); await touch('touchMove', [{ x: 650, y: 250, id: 1 }]); expect(await bits()).toBe(2); await touch('touchEnd', [])
  await plan('simple'); await inside(); await expect(page.locator('.act:visible')).toHaveCount(4); const h = await spot('hit')
  await touch('touchStart', [h]); expect(await bits()).toBe(32); await touch('touchMove', [{ ...h, y: h.y - 40 }]); expect(await bits()).toBe(512); await touch('touchEnd', [])
  await touch('touchStart', [{ x: 130, y: 250, id: 1 }]); await touch('touchMove', [{ x: 130, y: 205, id: 1 }]); expect(await bits() & 16).toBe(16); await touch('touchEnd', []); expect(await bits()).toBe(0)
})
