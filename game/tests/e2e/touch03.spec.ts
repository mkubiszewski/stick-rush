import { expect, test } from '@playwright/test'

interface Probe { game: { input: { touchBits: number }; duel(opts: object): void; touch: { arrange(name: string): void } } }

test('thumb precision and simultaneous fingers @phone', async ({ page }) => {
  test.skip(!test.info().project.use.hasTouch, 'touch project only')
  await page.goto('/?probe')
  await page.waitForSelector('body[data-ready]')
  await page.evaluate(() => (window as unknown as Probe).game.duel({ fighter: 0, foe: 1, arena: 16, level: 0 }))
  await page.waitForSelector('.act-hit')
  const cdp = await page.context().newCDPSession(page)
  const bits = () => page.evaluate(() => (window as unknown as Probe).game.input.touchBits)
  const send = (type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd', ...touchPoints: { id: number; x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const at = (x: number) => ({ id: 1, x, y: 255 })
  await send('touchStart', at(95))
  await send('touchMove', at(109))
  expect(await bits()).toBe(2)
  await send('touchMove', at(103))
  expect(await bits()).toBe(2)
  await send('touchMove', at(97))
  expect(await bits()).toBe(0)
  await send('touchMove', at(155))
  await send('touchStart', at(155), { id: 2, x: 65, y: 200 })
  expect(await bits()).toBe(2)
  await send('touchCancel')
  expect(await bits()).toBe(0)

  const fury = (await page.locator('.act-fury').boundingBox())!
  // Empty arena, 30 px beyond the Fury seal.
  await send('touchStart', { id: 1, x: fury.x - 30, y: fury.y + fury.height / 2 })
  expect(await bits()).toBe(0)
  await send('touchEnd')
  const hit = (await page.locator('.act-hit').boundingBox())!
  const attack = { id: 2, x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 }
  await send('touchStart', at(95))
  await send('touchMove', at(155))
  await send('touchStart', at(155), attack)
  expect(await bits()).toBe(34)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await send('touchMove', at(175), attack)
  expect(await bits()).toBe(0)
  await send('touchEnd')
})
