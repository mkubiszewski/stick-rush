import { expect, it } from 'vitest'
import { Animator } from '../src/anim/animator'
import { Skeleton } from '../src/anim/skeleton'
import { at } from '../src/anim/pose'
import { Btn, createSimulation } from '../src/sim/adapter'
import { stage } from './gait'

const sim = createSimulation(2)
it.each(['scarf', 'bull'])('%s keeps both elbows below the shoulder in full stride', id => {
  const s = stage(sim, { fighter: id === 'bull' ? 1 : 0, foe: id === 'bull' ? 0 : 1, ticks: 80 })
  const a = new Animator(id, sim.moves), sk = new Skeleton(), p = s.players[0]!
  s.phase = 'fight'
  let low = Infinity, high = -Infinity, steps = 0
  for (let i = 0; i < 80; i++) {
    sim.step(s, { 0: { b: Btn.RIGHT }, 1: { b: 0 } })
    a.tick(s, p)
    if (i < 12 || a.name !== 'run') continue
    sk.solve(a.cur, id === 'bull' ? 1.5 : 1)
    for (const arm of [sk.armN, sk.armF]) {
      low = Math.min(low, arm[3]! - arm[1]!)
      high = Math.max(high, arm[4]! - arm[0]!)
    }
    steps++
  }
  expect(steps).toBeGreaterThan(24)
  expect(low).toBeGreaterThan(0)
  expect(high).toBeGreaterThan(14)
})

it.each(['jab1', 'jab2'])('%s recoils through the striking hand', k => {
  const s = stage(sim, { ticks: 10 }), p = s.players[0]!
  const a = new Animator('scarf', sim.moves), b = new Animator('scarf', sim.moves)
  s.phase = 'fight'
  for (let age = 0; age <= 6; age++) {
    p.act = { k, age, hits: [], hit: true, ang: 0 } as never
    if (age === 6) a.recoil(0.5, true)
    a.tick(s, p); b.tick(s, p)
  }
  const pull = (c: 'ax' | 'bx') => b.cur[at[c]]! - a.cur[at[c]]!
  expect(pull(k === 'jab1' ? 'ax' : 'bx')).toBeGreaterThan(1)
  expect(pull(k === 'jab1' ? 'bx' : 'ax')).toBeCloseTo(0)
})
