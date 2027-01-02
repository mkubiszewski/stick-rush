import { expect, test } from '@playwright/test'
import type { Simulation } from '../../src/sim/adapter'
import type { Hud } from '../../src/ui/hud'

test('life and pause remain reachable across roster sizes and phone safe areas', async ({ page }) => {
  await page.goto('/?probe')
  await page.waitForSelector('body[data-ready]', { timeout: 60_000 })
  for (const width of [640, 844]) {
    await page.setViewportSize({ width, height: 360 })
    for (const mode of ['duel', 'lab', 'mix']) {
      const result = await page.evaluate(mode => {
        const { hud, sim, faces } = (window as unknown as { game: { hud: Hud; sim: Simulation; faces: string[] } }).game
        const roster = Array.from({ length: mode === 'mix' ? 4 : 2 }, (_, fighter) => ({ name: 'ŁowcaNadJeziorem', fighter }))
        const s = sim.create({ roster, mode, seed: 5, goal: 5, arena: sim.arenas.findIndex(a => a.name === 'Dojo') })
        s.phase = 'fight'
        s.players[0]!.hp = s.players[0]!.max / 2
        hud.node.style.setProperty('--sl', '34px')
        hud.node.style.setProperty('--sr', '12px')
        hud.build(sim, s, faces, [])
        hud.show(true)
        hud.tick(s, sim)
        const bars = Array.from(hud.node.querySelectorAll('.bar.hp'), el => el.getBoundingClientRect())
        const pause = hud.node.querySelector('button')!.getBoundingClientRect()
        return {
          count: bars.length,
          fits: bars.every((b, i) => b.width > 40 && b.left >= 34 && b.right <= innerWidth - 12 &&
            (i === 0 || b.left > bars[i - 1]!.right) && (b.bottom <= pause.top || b.right <= pause.left || b.left >= pause.right)),
          target: Math.min(pause.width, pause.height),
          hp: hud.node.querySelector<HTMLElement>('.bar.hp i')!.style.transform,
        }
      }, mode)
      expect(result.count).toBe(mode === 'mix' ? 4 : 2)
      expect(result.fits, mode + ' at ' + width).toBe(true)
      expect(result.target).toBeGreaterThanOrEqual(44)
      expect(result.hp).toMatch(/^scaleX\(0\.50*\)$/)
    }
  }
})

test('thumb targets stay inside the safe area at both scale limits @phone', async ({ page }) => {
  test.skip(!test.info().project.use.hasTouch, 'touch project only')
  await page.goto('/?probe')
  await page.waitForSelector('body[data-ready]')
  type Probe = { game: { duel(opts: object): void; touch: { arrange(name: string): void } } }
  await page.evaluate(() => (window as unknown as Probe).game.duel({ fighter: 0, foe: 1, arena: 16, level: 0 }))
  await page.waitForSelector('.act-hit')
  for (const plan of ['full', 'simple', 'lefty']) {
    await page.evaluate(p => (window as unknown as Probe).game.touch.arrange(p), plan)
    for (const scale of ['0.8', '1.3']) {
      const boxes = await page.locator('.touch').evaluate((node, value) => {
        node.style.setProperty('--ts', value)
        node.style.setProperty('--sl', '44px')
        node.style.setProperty('--sr', '44px')
        node.style.setProperty('--sb', '21px')
        return [...node.querySelectorAll('.act')].map(b => b.getBoundingClientRect().toJSON()).filter(b => b.width)
      }, scale)
      for (const b of boxes) {
        expect(b.width).toBeGreaterThanOrEqual(44)
        expect(b.left).toBeGreaterThanOrEqual(44)
        expect(b.right).toBeLessThanOrEqual(740 - 44)
        expect(b.bottom).toBeLessThanOrEqual(360 - 21)
        for (const q of boxes) if (b !== q) {
          expect(Math.hypot(b.x - q.x + (b.width - q.width) / 2, b.y - q.y + (b.height - q.height) / 2)).toBeGreaterThan((b.width + q.width) / 2)
        }
      }
    }
  }
})
