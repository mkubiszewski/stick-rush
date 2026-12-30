import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { Btn, createSimulation, type Simulation } from '../src/sim/adapter'
import { detMath } from '../src/sim/detmath'
import type { Inputs, SimState } from '../src/sim/types'

const { LEFT, RIGHT, JUMP, HIT, HEAVY, THROW } = Btn
const v1 = createSimulation(1), v2 = createSimulation(2)
const terrace = v2.arenas.findIndex((a) => a.name === 'Taras Wiatru')
function duel(sim: Simulation, arena = 0, gap = 300): SimState {
  const s = sim.create({ roster: [{ name: 'a' }, { name: 'b' }], mode: 'duel', goal: 3, seed: 5, arena })
  while (s.phase !== 'fight') sim.step(s, {})
  s.players.forEach((p, i) => Object.assign(p, { x: 330 + i * gap, gun: null, f: i ? -1 : 1 }))
  ;(s as unknown as { drop: number }).drop = 1e9
  for (let i = 0; i < 30; i++) sim.step(s, {})
  return s
}
const run = (sim: Simulation, s: SimState, n: number, b = 0, b1 = 0) => { for (let i = 0; i < n; i++) sim.step(s, { 0: { b }, 1: { b: b1 } }) }

describe('deterministic math', () => {
  it('matches the platform closely everywhere a match goes', () => {
    const m = detMath()
    for (let i = -4000; i < 4000; i++) {
      const x = i * 0.0137
      expect(Math.abs(m.sin(x) - Math.sin(x))).toBeLessThan(1e-9)
      expect(Math.abs(m.cos(x) - Math.cos(x))).toBeLessThan(1e-9)
      expect(Math.abs(m.atan2(x, 3 - x / 2) - Math.atan2(x, 3 - x / 2))).toBeLessThan(1e-9)
    }
  })
})

describe('adapter', () => {
  it('version 1 plays the legacy release', () => {
    const legacy = createRequire(import.meta.url)('../../brawl.js') as { create(o: object): SimState; step(s: SimState, i: Inputs): void }
    const o = { roster: [{ name: 'a' }, { name: 'b' }], mode: 'duel', goal: 3, seed: 9, arena: 0 }
    const a = legacy.create(o), b = v1.create(o)
    const keys = [RIGHT, RIGHT | JUMP, HIT, HEAVY, LEFT, THROW, 0]
    for (let t = 0; t < 900; t++) {
      const i = { 0: { b: keys[(t / 9 | 0) % 7]! }, 1: { b: keys[(t / 13 | 0) % 7]! } }
      legacy.step(a, i); v1.step(b, i)
    }
    expect(b.players.map((p) => [p.hp, Math.round(p.x), Math.round(p.y)])).toEqual(a.players.map((p) => [p.hp, Math.round(p.x), Math.round(p.y)]))
  })
  it('a saved state replays to the same hash', () => {
    const s = v2.create({ roster: [{ name: 'a' }, { name: 'b' }], mode: 'duel', goal: 3, seed: 3, arena: terrace })
    const at = (t: number): Inputs => ({ 0: { b: [RIGHT, HIT, HEAVY, THROW][(t / 7 | 0) % 4]! }, 1: { b: [LEFT, JUMP, HIT][(t / 11 | 0) % 3]! } })
    for (let t = 0; t < 400; t++) v2.step(s, at(t))
    const kept = v2.save(s)
    for (let t = 400; t < 900; t++) v2.step(s, at(t))
    for (let t = 400; t < 900; t++) v2.step(kept, at(t))
    expect(v2.hash(kept)).toBe(v2.hash(s))
  })
})

describe('controller v2', () => {
  it('starts within five ticks and stops dead within five', () => {
    const s = duel(v2, terrace, 500), p = s.players[0]!
    run(v2, s, 6, RIGHT); expect(p.vx).toBeGreaterThan(4.5)
    run(v2, s, 20, RIGHT); const x = p.x
    run(v2, s, 5); expect(p.vx).toBe(0); expect(p.x - x).toBeLessThan(12)
  })
  it('turns around without skating', () => {
    const s = duel(v2, terrace, 500), p = s.players[0]!
    run(v2, s, 20, RIGHT); run(v2, s, 4, LEFT); expect(p.vx).toBeLessThan(0)
  })
  it('a tap hops, a hold leaps, and the whole arc stays under a second', () => {
    const height = (hold: number): [number, number] => {
      const s = duel(v2, terrace, 500), p = s.players[0]!, y = p.y
      let top = 0, air = 0
      for (let t = 0; t < 90; t++) { v2.step(s, { 0: { b: t < hold ? JUMP : 0 } }); top = Math.max(top, y - p.y); if (p.ground < 0) air++ }
      return [top, air]
    }
    const [hop] = height(3), [leap, air] = height(40)
    expect(hop).toBeLessThan(85); expect(leap).toBeGreaterThan(125); expect(air).toBeLessThan(48)
  })
  it('momentum from the scarf outlives the stick in the air and dies under planted feet', () => {
    const s = duel(v2, terrace, 700), p = s.players[0]!
    Object.assign(p, { y: 300, vx: 13, vy: -6, ground: -1 })
    run(v2, s, 15); expect(p.vx).toBeGreaterThan(9)
    while (p.ground < 0) v2.step(s, {})
    run(v2, s, 14); expect(Math.abs(p.vx)).toBeLessThan(0.5)
  })
  it('nothing underfoot disappears on the reference arena', () => {
    expect(v2.arenas[terrace]!.solids.filter((q) => q[4] === 5)).toHaveLength(0)
  })
  it('bots still finish matches, and neither side of the table wins by itself', () => {
    let left = 0
    for (let m = 0; m < 12; m++) {
      const s = v2.create({ roster: [{ name: 'a', bot: true }, { name: 'b', bot: true }], mode: 'duel', goal: 2, seed: m * 77 + 1, arena: terrace })
      const minds = [{}, {}]
      let t = 0
      while (s.phase !== 'end' && t++ < 40000) v2.step(s, { 0: v2.think(s, 0, minds[0]!, 2), 1: v2.think(s, 1, minds[1]!, 2) })
      expect(s.phase).toBe('end')
      if (s.roster[0]!.wins > s.roster[1]!.wins) left++
    }
    expect(left).toBeGreaterThan(1); expect(left).toBeLessThan(11)
  })
})
