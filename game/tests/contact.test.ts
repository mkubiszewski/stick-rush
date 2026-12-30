import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Animator } from '../src/anim/animator'
import { clips } from '../src/anim/clips'
import { BLOW } from '../src/anim/kick'
import { N, sample } from '../src/anim/pose'
import { Skeleton } from '../src/anim/skeleton'
import { Btn, createSimulation } from '../src/sim/adapter'
import type { SimState } from '../src/sim/types'
import { bend, film, flip, measure, type Scene, scenes, type Shot, stage } from './gait'

const sim = createSimulation(2)
const names = ['scarf', 'bull', 'fox', 'crane', 'spark', 'wall']
const jabs = (t: number) => (t > 2 && t < 34 && t % 6 < 2 ? Btn.HIT : 0)

/** Children are never beaten down by a chain, so the rules are handed the throw itself. */
const floored = (t: number, s: SimState) => { if (t === 3) Object.assign(s.players[1]!, { kd: 1, vy: -9, vx: 5 * s.players[0]!.f, ground: -1, stun: 60 }); return 0 }

/** Every move from guard to guard: the largest change of a knee in one tick. */
function worstKnee(id: string, k: string): number {
  const s = stage(sim, { ticks: 1 }), sk = new Skeleton(), p = s.players[0]!, a = new Animator(id, sim.moves), end = sim.moves[k]![2] as number
  while (s.phase !== 'fight') sim.step(s, {})
  for (let i = 0; i < 60; i++) sim.step(s, {})
  for (let i = 0; i < 40; i++) a.tick(s, p)
  let last = [0, 0], worst = 0
  for (let t = 0; t <= end + 24; t++) {
    p.act = t <= end ? { k, age: t, hits: [], hit: true, ang: 0 } as never : null
    a.tick(s, p); sk.solve(a.cur, 1)
    const now = [bend(sk.legN), bend(sk.legF)]
    if (t) worst = Math.max(worst, Math.abs(now[0]! - last[0]!), Math.abs(now[1]! - last[1]!))
    last = now
  }
  return worst
}

describe('a kick', () => {
  // Before the sprint: launch 53, spin 131, axe 65, knee 40, upper 84, sweep 76, air 125, air2 97, drop 84, flash 43. After its first half launch had grown to 65.
  const limits: Record<string, number> = { jab1: 25, jab2: 30, hook: 25, body: 25, back: 45, launch: 38, axe: 30, spin: 45, sweep: 38, knee: 25, upper: 30, flash: 35, air: 40, air2: 48, drop: 55, hammer: 40, fury: 40 }
  for (const [k, max] of Object.entries(limits)) it(`${k} never folds or throws open a knee faster than ${max} degrees a tick`, () => { for (const id of ['scarf', 'bull', 'fox']) expect(worstKnee(id, k), id).toBeLessThan(max) })
  it('the heavy one is drawn up, thrown out and drawn back, in that order', () => {
    for (const [fighter, foe] of [[0, 1], [1, 0], [2, 1]] as const) for (const o of [scenes.heavy!, flip(scenes.heavy!)]) {
      const f = film(sim, { ...o, fighter, foe }).filter((q) => q.act === 'launch'), age = (n: number) => f.find((q) => q.age === n)!
      const [w, e] = sim.moves.launch as number[]
      const fold = f.filter((q) => q.age < w!), out = f.filter((q) => q.age >= w! && q.age <= e!), back = f.filter((q) => q.age > e! && q.age < e! + 16)
      const kick = (q: Shot) => Math.min(q.near.y, q.far.y), knee = (q: Shot) => (q.near.y < q.far.y ? q.kneeN : q.kneeF)
      expect(Math.max(...fold.map((q) => Math.max(q.kneeN, q.kneeF)))).toBeGreaterThan(95) // drawn up
      expect(Math.min(...out.map(knee))).toBeLessThan(50) // straight when it lands
      expect(kick(age(w!))).toBeLessThan(-22) // and high on the very first tick that may hit
      expect(Math.max(...back.map(knee))).toBeGreaterThan(80) // folded again before it is put down
      expect(measure(f).knee).toBeLessThan(38)
    }
  })
})

/** How deep the drawn heel and toe of either foot go below the floor, in body units. */
const depth = (q: Shot, size: number) => Math.max(...[q.near, q.far].flatMap((v) => [v.heel[1], v.toe[1]]).map((y) => (y - q.y) / size))

describe('a pose', () => {
  it('has a number in every channel at every moment of every clip', () => {
    const v = new Float32Array(N)
    for (const [name, c] of Object.entries(clips)) for (let i = 0; i <= 60; i++) { sample(c, c.end * i / 60, v, BLOW); expect(v.every(Number.isFinite), `${name} at ${i}/60`).toBe(true) }
  })
})

describe('the floor', () => {
  for (const size of [0.76, 1, 1.7]) it(`carries a fallen body of size ${size} from the bounce to the guard`, () => {
    for (let who = 0; who < 6; who++) for (const left of [false, true]) {
      const o: Scene = { at: [600, 600 + 62 * Math.min(1, size)], ticks: 190, size, foe: who, fighter: who === 1 ? 0 : 1, me: size < 1 ? floored : jabs }, f = film(sim, left ? flip(o) : o, 1), down = f.filter((q) => q.clip === 'lying')
      expect(down.length, `${names[who]} falls`).toBeGreaterThan(30)
      for (const q of f) if (q.grounded) expect(depth(q, size), `${names[who]} ${q.clip} t${q.tick}`).toBeLessThan(1)
      const m = measure(down, size); expect(m.knee).toBeLessThan(40); expect(m.hip).toBeLessThan(8)
    }
  })
  it('holds a body that rolls away or jumps up early', () => {
    for (const button of [Btn.LEFT, Btn.RIGHT, Btn.JUMP, Btn.GUARD | Btn.LEFT]) for (const foe of [0, 1]) for (const at of [12, 20, 27]) {
      let since = 0
      const f = film(sim, { at: [600, 662], ticks: 190, foe, fighter: 1 - foe, me: jabs, other: (_, s) => { since = s.players[1]!.down ? since + 1 : 0; return since === at ? button : 0 } }, 1)
      for (const q of f) if (q.grounded) expect(depth(q, 1), `${names[foe]} ${button} ${q.clip} t${q.tick}`).toBeLessThan(2.2)
    }
  })
  it('is never lower than a sole in anything a player does on it', () => {
    for (const [name, o] of Object.entries(scenes)) for (const [fighter, foe] of [[0, 1], [1, 0], [2, 1]] as const) for (const q of film(sim, { ...o, fighter, foe })) if (q.grounded) expect(depth(q, 1), `${name} ${q.clip} t${q.tick}`).toBeLessThan(2.2)
  })
})

describe('a guard that holds', () => {
  const block = (button: number, fighter: number, left = false) => { const o: Scene = { at: [600, 662], ticks: 75, foe: fighter, fighter: fighter === 1 ? 0 : 1, me: (t) => (t > 20 && t < 24 ? button : 0), other: () => Btn.GUARD }; return film(sim, left ? flip(o) : o, 1) }
  /** What the body gave: arms shorter, trunk back, hips lower and further over the back leg. */
  const gave = (f: Shot[]) => {
    const rest = f[18]!, hit = f.slice(20, 60), most = (v: (q: Shot) => number) => Math.max(...hit.map(v))
    return { arms: most((q) => rest.armN - q.armN), trunk: most((q) => (rest.torso - q.torso) * q.f), low: most((q) => q.hip[1] - rest.hip[1]), back: most((q) => (rest.hip[0] - rest.x - q.hip[0] + q.x) * q.f) }
  }
  for (const fighter of [0, 1, 2]) it(`${names[fighter]} takes a jab in the arms and a kick in the whole body`, () => {
    for (const left of [false, true]) {
      const jab = block(Btn.HIT, fighter, left), kick = block(Btn.HEAVY, fighter, left), a = gave(jab), b = gave(kick)
      expect(jab.some((q) => q.clip === 'blocked')).toBe(true); expect(kick.some((q) => q.clip === 'blockedHeavy')).toBe(true)
      expect(a.arms).toBeGreaterThan(3); expect(a.trunk).toBeGreaterThan(6); expect(a.low).toBeGreaterThan(2); expect(a.back).toBeGreaterThan(4)
      expect(b.arms).toBeGreaterThan(a.arms + 1); expect(b.trunk).toBeGreaterThan(a.trunk * 1.4); expect(b.low).toBeGreaterThan(a.low * 1.4); expect(b.back).toBeGreaterThan(a.back * 1.5)
      for (const f of [jab, kick]) {
        const m = measure(f.slice(15)), end = f.at(-1)!
        expect(m.knee).toBeLessThan(20); expect(m.drift).toBeLessThan(1); expect(m.hip).toBeLessThan(4.5)
        expect(end.clip).toBe('guard'); expect(Math.abs(end.armN - f[18]!.armN)).toBeLessThan(1); expect(Math.abs(end.torso - f[18]!.torso)).toBeLessThan(2)
      }
    }
  })
})

describe('letting go of the run at any moment', () => {
  // The reviewer's sweep: release after 10 to 40 ticks. Candidate of the first half: median 4.13, worst 5.21, knee 39.47.
  const sweep = (fighter: number, left: boolean, size: number) => {
    const all: { y: number; knee: number; drift: number; at: string }[] = []
    for (let n = 10; n <= 40; n++) { const o: Scene = { ...scenes.repro!, ticks: 80, size, fighter, foe: fighter ? 0 : 1, me: (t) => (t < n ? Btn.RIGHT : 0) }, m = measure(film(sim, left ? flip(o) : o).slice(n - 1), size); all.push({ y: m.ankleY, knee: m.knee, drift: m.drift, at: `${n}: ${m.worst}` }) }
    return all.sort((a, b) => a.y - b.y)
  }
  it('the case that was reported stays as good as it was accepted', () => { const f = sweep(0, false, 1); expect(f[15]!.y).toBeLessThan(4.13); expect(f[30]!.y, f[30]!.at).toBeLessThan(5.21); expect(Math.max(...f.map((q) => q.knee))).toBeLessThan(39.47) })
  for (const size of [0.76, 1, 1.7]) for (let fighter = 0; fighter < 6; fighter++) it(`${names[fighter]} of size ${size}, both ways`, () => {
    for (const left of [false, true]) {
      const f = sweep(fighter, left, size)
      expect(f[15]!.y).toBeLessThan(size < 1 ? 6 : 4.6); expect(f[30]!.y, f[30]!.at).toBeLessThan(size < 1 ? 7.5 : 5.6); expect(Math.max(...f.map((q) => q.knee))).toBeLessThan(50)
    }
  })
})

describe('turning round', () => {
  it('has its own drawings of the head, the trunk and the hips for every fighter', () => {
    for (const id of [...names, 'pal']) {
      const { frames, size } = JSON.parse(readFileSync(new URL(`../public/assets/fighter-${id}.json`, import.meta.url), 'utf8')) as { frames: Record<string, unknown>; size: [number, number] }
      for (const part of ['chestQ', 'hipsQ', 'headQ_calm', 'headQ_fierce', 'headQ_hurt']) expect(frames[part], `${id} ${part}`).toBeDefined()
      expect(Math.max(...size)).toBeLessThanOrEqual(2048)
    }
  })
  it('passes the viewer in a few pictures and never holds back a blow', () => {
    for (const id of ['scarf', 'bull', 'fox']) {
      const s = stage(sim, { ticks: 1 }), p = s.players[0]!, a = new Animator(id, sim.moves), sk = new Skeleton()
      while (s.phase !== 'fight') sim.step(s, {})
      for (let i = 0; i < 60; i++) { sim.step(s, {}); a.tick(s, p) }
      p.f = p.f > 0 ? -1 : 1
      const seen: number[] = [], hit = sim.moves.jab1![0] as number
      let reach = 0
      for (let t = 0; t <= hit; t++) { p.act = { k: 'jab1', age: t, hits: [], hit: true, ang: 0 } as never; a.tick(s, p); seen.push(a.facing(0)); sk.solve(a.cur, 1); reach = Math.max(sk.armN[4]!, sk.armF[4]!) }
      expect(seen[0]).toBe(1); for (let i = 1; i < seen.length; i++) expect(seen[i]!).toBeLessThan(seen[i - 1]! || 1)
      expect(seen.filter((v) => v > 0).length).toBeGreaterThanOrEqual(4) // more than a flip
      expect(a.facing(1)).toBe(0) // and over when the fist arrives
      expect(reach, id).toBeGreaterThan(24)
    }
  })
})
