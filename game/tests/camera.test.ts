import { describe, expect, it } from 'vitest'
import { Loop, TICK } from '../src/game/loop'
import { createSimulation, type Simulation } from '../src/sim/adapter'
import { Camera } from '../src/view/camera'
import { stage } from './gait'

const sim: Simulation = createSimulation(2)
const duel = () => { const s = stage(sim, { ticks: 1 }); while (s.phase !== 'fight') sim.step(s, {}); return s }
const place = (s: ReturnType<typeof duel>, x: number, y: number, f = 600) => { Object.assign(s.players[0]!, { x, y: f }); Object.assign(s.players[1]!, { x: y, y: f }) }

describe('the camera', () => {
  it('does not breathe when two fighters circle each other', () => {
    const s = duel(), c = new Camera(); place(s, 600, 700); c.cut(s)
    const seen: number[] = []
    for (let t = 0; t < 400; t++) { const gap = 150 + 60 * Math.sin(t / 9); place(s, 640 - gap / 2, 640 + gap / 2); c.follow(s); if (t > 120) seen.push(c.h) }
    expect(Math.max(...seen) - Math.min(...seen)).toBeLessThan(6)
  })
  it('keeps both in the picture while they run apart and into the air', () => {
    const s = duel(), c = new Camera(); place(s, 600, 700); c.cut(s)
    for (let t = 0; t < 110; t++) {
      place(s, 600 - Math.min(400, t * 5.35), 700 + Math.min(400, t * 5.35)); s.players[1]!.y = 600 - Math.min(260, t * 6)
      c.follow(s); c.blend(1)
      for (const p of s.players) { expect(Math.abs(p.x - c.view.x)).toBeLessThan(c.view.h * c.aspect / 2); expect(p.y - 40).toBeGreaterThan(c.view.y - c.view.h / 2) }
    }
  })
  it('answers a blow in its direction, returns, and stands still for those who asked for it', () => {
    const s = duel(), c = new Camera(); place(s, 600, 700); c.cut(s)
    c.hit(9, 0.7, 0); let most = 0
    for (let t = 0; t < 60; t++) { c.follow(s); c.blend(1); if (t < 5) most = Math.max(most, c.view.sx) }
    expect(most).toBeGreaterThan(1); expect(most).toBeLessThan(14); expect(Math.abs(c.view.sx)).toBeLessThan(0.2)
    c.motion = 0; const h = c.h
    c.hit(14, 1, 1); for (let t = 0; t < 20; t++) { c.follow(s); c.blend(1); expect(Math.abs(c.view.sx) + Math.abs(c.view.sy)).toBe(0); expect(Math.abs(c.view.h - h)).toBeLessThan(6) }
  })
})

describe('a pause', () => {
  it('draws the picture once and then rests until something changes', () => {
    let drawn = 0, frame = (_: { elapsedMS: number }): void => undefined
    const s = duel(), loop = new Loop({ tick: () => undefined, render: () => { drawn++ } }, { add: (f: typeof frame) => { frame = f } } as never)
    loop.set({ sim, state: s, canPause: true, advance: () => { sim.step(s, {}); return true }, close: () => undefined } as never)
    for (let i = 0; i < 20; i++) frame({ elapsedMS: TICK })
    expect(drawn).toBe(20); loop.paused = true; const at = s.tick
    for (let i = 0; i < 120; i++) frame({ elapsedMS: TICK })
    expect(drawn - 20).toBeLessThan(9); expect(s.tick).toBe(at); expect(loop.still).toBe(false)
    frame({ elapsedMS: TICK }); expect(loop.still).toBe(true); loop.stir(); frame({ elapsedMS: TICK }); expect(loop.still).toBe(false)
    loop.paused = false; frame({ elapsedMS: TICK }); expect(loop.still).toBe(false); expect(s.tick).toBe(at + 1)
  })
})
