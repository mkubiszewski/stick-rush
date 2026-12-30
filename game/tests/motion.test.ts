import { describe, expect, it } from 'vitest'
import { Animator } from '../src/anim/animator'
import { Skeleton } from '../src/anim/skeleton'
import { Btn, createSimulation } from '../src/sim/adapter'
import { film, flip, measure, scenes, stage, type Scene, type Shot } from './gait'

/**
 * How bones move, in world units after inverse kinematics; a fighter is about 92 high and runs 5.35 a tick.
 * Every limit sits between what the old animation measured (in brackets) and what the new one does, so going back fails.
 * The whole table is in docs/MOTION.md.
 */
const LIMIT = {
  ankleY: 8, // one ankle up or down in a tick, on the ground [18.9 in a reversal, 15.1 in the reported stop]
  ankleX: 18, // along the ground; the swing leg of a run needs 12 to 16 [28.9]
  knee: 52, // degrees [85.8]
  drift: 4.6, // a sole that rests [6.6]
  hip: 4.2, // [7.7]
  head: 4.2, // degrees; the player looks at the rival, the head may not whip [5.6]
}
const sim = createSimulation(2), sizes: Record<number, number> = { 0: 1, 1: 1.1, 2: 0.94 }
const shoot = (name: string, fighter: number, dir: number, more: Partial<Scene> = {}): Shot[] => film(sim, { ...(dir > 0 ? scenes[name]! : flip(scenes[name]!)), fighter, foe: fighter ? 0 : 1, ...more })
const smooth = (shots: Shot[], size: number): void => {
  const m = measure(shots, size)
  for (const k of Object.keys(LIMIT) as (keyof typeof LIMIT)[]) expect(m[k], `${k} at ${m.worst}`).toBeLessThan(LIMIT[k])
  expect(m.reach).toBeLessThanOrEqual(1.0001)
}

describe('legs carry the body', () => {
  it('a runner who stops and is turned to the rival keeps both feet where they stand', () => {
    const f = shoot('repro', 0, 1), i = f.findIndex((q, n) => n > 0 && q.f !== f[n - 1]!.f)
    expect(i).toBe(21)
    smooth(f, 1)
    // The report was 15 units on this very tick.
    const a = f[i - 1]!, b = f[i]!, gap = (p: Shot['near'], q: Shot['near']) => Math.abs(q.y - p.y)
    expect(Math.min(Math.max(gap(a.near, b.far), gap(a.far, b.near)), Math.max(gap(a.near, b.near), gap(a.far, b.far)))).toBeLessThan(6)
  })
  for (const fighter of [0, 1, 2]) for (const dir of [1, -1]) it(`fighter ${fighter} ${dir > 0 ? 'right' : 'left'}: start, run, stop, step, reverse, leap, blow`, () => {
    for (const name of ['start', 'run', 'stop', 'tap', 'reverse', 'leapRun', 'jab', 'runJab']) smooth(shoot(name, fighter, dir), sizes[fighter]!)
  })
  for (const size of [0.76, 1.7]) it(`a body of size ${size} does not skate`, () => {
    for (const name of ['start', 'stop', 'reverse']) { const m = measure(shoot(name, 0, 1, { size }), size); expect(m.drift, name).toBeLessThan(LIMIT.drift); expect(m.ankleY, name).toBeLessThan(11); expect(m.reach, name).toBeLessThanOrEqual(1.0001) }
  })
  it('landing bends the knees in steps, not at once', () => {
    // [hips 10.5, knee 69.5]
    for (const dir of [1, -1]) { const m = measure(shoot('jump', 0, dir)); expect(m.hip).toBeLessThan(8); expect(m.knee).toBeLessThan(55); expect(m.ankleY).toBeLessThan(5) }
  })
  it('a body knocked down lies on the floor with its legs, not in it', () => {
    // A shoe dips 14 units while the body rolls to get up, in the old animation as well; what this guards against is legs folded into the floor.
    for (const who of [0, 1]) {
      const f = film(sim, { at: [600, 662], ticks: 190, fighter: who ? 0 : 1, foe: who, me: (t) => (t > 2 && t < 34 && t % 6 < 2 ? Btn.HIT : 0) }, 1), lying = f.filter((q) => q.clip === 'lying' || q.clip === 'splat')
      expect(lying.length).toBeGreaterThan(8)
      for (const q of f.filter((v) => v.grounded)) for (const y of [q.near.y, q.far.y, q.near.toe[1] - q.y, q.far.toe[1] - q.y]) expect(y, `${q.clip} t${q.tick}`).toBeLessThan(1)
      expect(Math.max(...lying.slice(6).map((q) => Math.abs(q.near.x - q.neck[0])))).toBeGreaterThan(45)
    }
  })
})

describe('a stride', () => {
  it('answers the button in the same tick and never waits for a clip to end', () => {
    for (const fighter of [0, 1, 2]) { const f = shoot('reverse', fighter, 1); expect(f[0]!.clip).toBe('run'); const back = f.findIndex((q) => q.f < 0); expect(back).toBeLessThanOrEqual(31) }
  })
  it('keeps its rhythm: the feet take turns, evenly', () => {
    const f = shoot('run', 0, 1).slice(30), down = (q: Shot['near'], floor: number) => q.toe[1] > floor - 0.9 || q.heel[1] > floor - 0.9
    const hits: [number, string][] = []
    f.forEach((q, i) => { if (i) for (const k of ['near', 'far'] as const) if (down(q[k], q.y) && !down(f[i - 1]![k], q.y)) hits.push([i, k]) })
    expect(hits.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < hits.length; i++) { expect(hits[i]![1]).not.toBe(hits[i - 1]![1]); expect(hits[i]![0] - hits[i - 1]![0]).toBeGreaterThanOrEqual(10); expect(hits[i]![0] - hits[i - 1]![0]).toBeLessThanOrEqual(13) }
  })
  it('is not the same drawing at every speed', () => {
    const f = shoot('start', 0, 1), spread = (q: Shot) => Math.abs(q.near.x - q.far.x)
    expect(Math.max(...f.slice(14).map(spread))).toBeGreaterThan(Math.max(...f.slice(0, 5).map(spread)) + 6)
  })
  it('leans into a start and back against a stop', () => {
    for (const fighter of [0, 1]) { const f = shoot('stop', fighter, 1); expect(Math.max(...f.slice(2, 8).map((q) => q.torso))).toBeGreaterThan(f[23]!.torso); expect(Math.min(...f.slice(24, 34).map((q) => q.torso))).toBeLessThan(f[23]!.torso - 14) }
  })
  it('ends in a stance that stands still', () => {
    for (const fighter of [0, 1, 2]) for (const dir of [1, -1]) for (const name of ['stop', 'tap']) {
      const f = shoot(name, fighter, dir, { ticks: 90 }), a = f[60]!, b = f[89]!
      expect(b.clip).toMatch(/^idle/); expect(Math.abs(b.near.x - b.far.x)).toBeGreaterThan(14); expect(Math.abs(b.near.x - b.far.x)).toBeLessThan(48)
      expect(measure(f.slice(60)).ankleY).toBeLessThan(3); expect(Math.abs(a.hip[1] - b.hip[1])).toBeLessThan(3)
    }
  })
  it('breathes: a guard is alive and never far from itself', () => {
    const f = film(sim, { at: [500, 700], ticks: 300, foe: 1 }), ys = f.map((q) => q.neck[1]), range = Math.max(...ys) - Math.min(...ys)
    expect(range).toBeGreaterThan(0.6); expect(range).toBeLessThan(7); expect(measure(f).drift).toBeLessThan(0.6)
  })
})

describe('blows', () => {
  const swing = (k: string): { limb: number[]; w: number; e: number } => {
    const s = stage(sim, { ticks: 1 }), sk = new Skeleton(), limb: number[] = []
    while (s.phase !== 'fight') sim.step(s, {})
    for (let i = 0; i < 60; i++) sim.step(s, {})
    const p = s.players[0]!, a = new Animator('scarf', sim.moves), m = sim.moves[k] as number[]
    for (let i = 0; i < 40; i++) a.tick(s, p)
    for (let t = 0; t <= m[1]! + 6; t++) { p.act = { k, age: t, hits: [], hit: true, ang: 0 } as never; a.tick(s, p); sk.solve(a.cur, 1); limb.push(k === 'launch' ? -Math.min(sk.legN[5]!, sk.legF[5]!) : Math.max(sk.armN[4]!, sk.armF[4]!, sk.legN[4]! + 8, sk.legF[4]! + 8)) }
    return { limb, w: m[0]!, e: m[1]! }
  }
  // The launch lifts, so its height is what counts. The knee and the uppercut travel up as well, with nothing to compare them to.
  for (const k of ['jab1', 'jab2', 'hook', 'body', 'spin', 'axe', 'launch', 'sweep', 'back']) it(`${k} is out when the rules say it hits`, () => {
    const { limb, w } = swing(k), most = Math.max(...limb)
    expect(limb[w]! / most).toBeGreaterThan(0.97)
    expect(limb[Math.floor(w * 0.6)]! / most).toBeLessThan(0.95)
  })
  it('a chain of punches keeps the back foot planted', () => { for (const fighter of [0, 1, 2]) expect(measure(shoot('combo', fighter, 1), sizes[fighter]!).drift).toBeLessThan(1.5) }) // [5.6]
  it('a jab bends whoever it hits, light or heavy', () => {
    const give = (who: number, script: Scene['me']): number => { const f = film(sim, { at: [600, 662], ticks: 24, fighter: who ? 0 : 1, foe: who, me: script! }, 1), start = f[2]!; return Math.max(...f.slice(4, 24).filter((q) => q.grounded).map((q) => Math.abs(q.torso - start.torso))) }
    const jab = (t: number) => (t === 3 ? 32 : 0)
    expect(give(0, jab)).toBeGreaterThan(8); expect(give(1, jab)).toBeGreaterThan(3)
  })
})

describe('contacts for the sound', () => {
  const count = (script: (t: number) => number, ticks: number): { t: number; i: number }[] => {
    const s = stage(sim, { ticks }), a = new Animator('scarf', sim.moves), out: { t: number; i: number }[] = []
    while (s.phase !== 'fight') sim.step(s, {})
    s.players[0]!.x = 300; s.players[1]!.x = 1000
    for (let t = -40; t < ticks; t++) { sim.step(s, { 0: { b: t < 0 ? 0 : script(t) } }); a.tick(s, s.players[0]!); if (t >= 0) for (const q of a.contacts) out.push({ t, i: q.i }) }
    return out
  }
  it('come once per step, left and right in turn, and stop with the runner', () => {
    const c = count((t) => (t < 90 ? 2 : 0), 200), run = c.filter((q) => q.t > 10 && q.t < 90)
    expect(run.length).toBeGreaterThanOrEqual(5); expect(run.length).toBeLessThanOrEqual(9)
    for (let i = 1; i < run.length; i++) { expect(run[i]!.i).not.toBe(run[i - 1]!.i); expect(run[i]!.t - run[i - 1]!.t).toBeGreaterThan(6) }
    expect(c.filter((q) => q.t > 120).length).toBeLessThanOrEqual(2)
  })
})
