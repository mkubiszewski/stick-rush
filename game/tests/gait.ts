import { Animator } from '../src/anim/animator'
import { Cues } from '../src/view/cues'
import { Skeleton } from '../src/anim/skeleton'
import { Btn, type Simulation } from '../src/sim/adapter'
import type { Body, SimState } from '../src/sim/types'

/** Same order as the fighter list in the rules. */
const fighterIds = ['scarf', 'bull', 'fox', 'crane', 'spark', 'wall']
/**
 * Films the bones, not the picture: where every joint is in the world after inverse kinematics, tick by tick.
 * The same film is taken of the old and the new animation, so a number means the same thing before and after.
 */
export interface Foot { x: number; y: number; angle: number; heel: [number, number]; toe: [number, number] }
export interface Shot { tick: number; clip: string; f: number; x: number; y: number; vx: number; grounded: boolean; act: string; age: number; stun: number; frozen: boolean
  near: Foot; far: Foot; kneeN: number; kneeF: number; reachN: number; reachF: number; hip: [number, number]; neck: [number, number]; head: number; torso: number; fistN: [number, number]; fistF: [number, number]
  /** Shoulder to wrist of both arms, and the share of the weight over the back foot: 0 over the front one, 1 over the back one. */
  armN: number; armF: number; back: number }
export type Script = (tick: number, s: SimState) => number
export interface Scene { fighter?: number; foe?: number; size?: number; ticks: number; wait?: number; at?: [number, number]; seed?: number; arena?: string; me?: Script; other?: Script }

/** Sole of the drawn foot, from its artwork: heel and toe from the ankle, in world units. */
const SOLE = { heel: -4.2, toe: 8.6, down: 3.4 }
const { LEFT, RIGHT, JUMP, HIT, HEAVY } = Btn
export const mirror = (b: number): number => (b & ~(LEFT | RIGHT)) | (b & LEFT ? RIGHT : 0) | (b & RIGHT ? LEFT : 0)

export function stage(sim: Simulation, o: Scene): SimState {
  const s = sim.create({ roster: [{ name: 'a', fighter: o.fighter ?? 0 }, { name: 'b', fighter: o.foe ?? 1 }], mode: 'duel', goal: 3, seed: o.seed ?? 5, arena: sim.arenas.findIndex((a) => a.name === (o.arena ?? 'Dojo')) })
  ;(s as unknown as { drop: number }).drop = 1e9
  return s
}
function foot(leg: Float32Array, angle: number, p: Body, size: number, wide: number): Foot {
  const X = (x: number) => p.x + x * p.f * size, Y = (y: number) => p.y + y * size, c = Math.cos(angle), n = Math.sin(angle)
  const at = (u: number): [number, number] => [X(leg[4]! + (u * c - SOLE.down * n) * wide ** 0.45), Y(leg[5]! + u * n * wide ** 0.45 + SOLE.down * c)]
  return { x: X(leg[4]!), y: leg[5]! * size, angle, heel: at(SOLE.heel), toe: at(SOLE.toe) }
}
export const bend = (q: Float32Array): number => { const a = Math.atan2(q[3]! - q[1]!, q[2]! - q[0]!), b = Math.atan2(q[5]! - q[3]!, q[4]! - q[2]!); return Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) * 180 / Math.PI }

/** Where the middle of the body stands between the front ankle and the back one. */
const weight = (sk: Skeleton): number => { const front = Math.max(sk.legN[4]!, sk.legF[4]!), back = Math.min(sk.legN[4]!, sk.legF[4]!); return (front - (sk.hipX * 0.6 + sk.neckX * 0.4)) / Math.max(1, front - back) }

export function film(sim: Simulation, o: Scene, who = 0): Shot[] {
  const s = stage(sim, o), anims = s.players.map((p) => new Animator(fighterIds[s.roster[p.id]!.fighter] ?? 'scarf', sim.moves)), sk = new Skeleton(), cues = new Cues(), out: Shot[] = []
  // The same call the picture makes when a guard holds.
  const guard = (e: { t: string; a?: number }) => { const by = e.t === 'block' && s.players.find((p) => p.act?.hits?.includes(e.a ?? -1) && !p.act.hit); if (by) anims[e.a!]!.held(by.f, sim.moves[by.act!.k]![5] as number) }
  const idle = () => 0, step = (a: number, b: number) => { sim.step(s, { 0: { b: a }, 1: { b } }); cues.take(s, guard); s.players.forEach((p, i) => anims[i]!.tick(s, p)) }
  if (o.size) for (const p of s.players) p.st.size = o.size
  if (o.wait) for (let i = 0; i < o.wait; i++) step(0, 0)
  else { while (s.phase !== 'fight') step(0, 0); if (o.at) s.players.forEach((p, i) => { p.x = o.at![i]! }); for (let i = 0; i < 40; i++) step(0, 0) }
  for (let t = 0; t < o.ticks; t++) {
    step((o.me ?? idle)(t, s), (o.other ?? idle)(t, s))
    const p = s.players[who]!, a = anims[who]!, size = p.st.size ?? 1, wide = ['bull', 'wall'].includes(fighterIds[s.roster[p.id]!.fighter] ?? '') ? 1.5 : 1
    sk.solve(a.cur, wide)
    const near = foot(sk.legN, sk.footN, p, size, wide), far = foot(sk.legF, sk.footF, p, size, wide), X = (x: number) => p.x + x * p.f * size
    const reach = (q: Float32Array) => Math.hypot(q[4]! - q[0]!, q[5]! - q[1]!) / 37.8
    out.push({ tick: t, clip: a.name, f: p.f, x: p.x, y: p.y, vx: p.vx, grounded: p.ground >= 0, act: p.act?.k ?? '', age: p.act?.age ?? 0, stun: p.stun, frozen: s.freeze > 0, near, far,
      kneeN: bend(sk.legN), kneeF: bend(sk.legF), reachN: reach(sk.legN), reachF: reach(sk.legF), hip: [X(sk.hipX), sk.hipY * size], neck: [X(sk.neckX), sk.neckY * size], head: sk.head * p.f * 180 / Math.PI, torso: sk.torso * p.f * 180 / Math.PI,
      fistN: [X(sk.armN[4]!), sk.armN[5]! * size], fistF: [X(sk.armF[4]!), sk.armF[5]! * size],
      armN: Math.hypot(sk.armN[4]! - sk.armN[0]!, sk.armN[5]! - sk.armN[1]!), armF: Math.hypot(sk.armF[4]! - sk.armF[0]!, sk.armF[5]! - sk.armF[1]!), back: weight(sk) })
  }
  return out
}

export interface Measure { ankleY: number; ankleX: number; knee: number; drift: number; hip: number; head: number; reach: number; bounce: number; worst: string }
/** Largest change in one tick of everything an eye would notice. Feet are matched by place, because a turn makes the near leg the far one. */
export function measure(shots: Shot[], size = 1): Measure {
  const m: Measure = { ankleY: 0, ankleX: 0, knee: 0, drift: 0, hip: 0, head: 0, reach: 0, bounce: 0, worst: '' }
  let lo = 1e9, hi = -1e9
  for (let i = 1; i < shots.length; i++) {
    const a = shots[i - 1]!, b = shots[i]!
    m.reach = Math.max(m.reach, b.reachN, b.reachF)
    if (!a.grounded || !b.grounded) continue
    lo = Math.min(lo, b.hip[1] / size); hi = Math.max(hi, b.hip[1] / size)
    const far = (p: Foot, q: Foot) => Math.hypot(q.x - p.x, q.y - p.y), straight = far(a.near, b.near) + far(a.far, b.far), crossed = far(a.near, b.far) + far(a.far, b.near)
    const swap = a.f !== b.f && crossed < straight, pairs: [Foot, Foot, number][] = swap ? [[a.near, b.far, b.kneeF - a.kneeN], [a.far, b.near, b.kneeN - a.kneeF]] : [[a.near, b.near, b.kneeN - a.kneeN], [a.far, b.far, b.kneeF - a.kneeF]]
    for (const [p, q, k] of pairs) {
      const dy = Math.abs(q.y - p.y) / size
      if (dy > m.ankleY) { m.ankleY = dy; m.worst = `t${b.tick} ${a.clip}→${b.clip} f${a.f}→${b.f}` }
      m.ankleX = Math.max(m.ankleX, Math.abs(q.x - p.x) / size); m.knee = Math.max(m.knee, Math.abs(k))
    }
    m.hip = Math.max(m.hip, Math.abs(b.hip[1] - a.hip[1]) / size)
    if (a.f === b.f) m.head = Math.max(m.head, Math.abs(b.head - a.head))
  }
  m.bounce = hi - lo; m.drift = drift(shots) / size
  return m
}
/** How far the part of a sole that rests on the ground slid. A foot rests when the same end of it is down in both ticks. */
export function slide(p: Foot, q: Foot, floor: number): number {
  const down = (v: [number, number]) => v[1] > floor - 0.9
  const heel = down(p.heel) && down(q.heel) ? Math.abs(q.heel[0] - p.heel[0]) : Infinity, toe = down(p.toe) && down(q.toe) ? Math.abs(q.toe[0] - p.toe[0]) : Infinity
  return Math.min(heel, toe)
}
/** The worst slide inside a contact. The tick a foot arrives and the tick it leaves are not resting yet, so four ticks in a row have to touch. */
function drift(shots: Shot[]): number {
  let worst = 0
  for (let i = 3; i < shots.length; i++) {
    const four = shots.slice(i - 3, i + 1)
    if (four.some((q) => !q.grounded || q.f !== four[0]!.f)) continue
    for (const k of ['near', 'far'] as const) {
      const d = [1, 2, 3].map((j) => slide(four[j - 1]![k], four[j]![k], four[j]!.y))
      if (d.every((v) => v < Infinity)) worst = Math.max(worst, d[1]!)
    }
  }
  return worst
}

/** What a player does in the first ten seconds, once to the right and once to the left. */
export const scenes: Record<string, Scene> = {
  // The report that started this: release while running, and the rules turn the body to face the rival.
  repro: { arena: 'Taras Wiatru', wait: 201, ticks: 60, me: (t) => (t < 21 ? RIGHT : 0) },
  start: { at: [300, 1000], ticks: 26, me: () => RIGHT },
  run: { at: [250, 1000], ticks: 90, me: () => RIGHT },
  stop: { at: [300, 1000], ticks: 60, me: (t) => (t < 24 ? RIGHT : 0) },
  tap: { at: [400, 1000], ticks: 40, me: (t) => (t < 3 ? RIGHT : 0) },
  reverse: { at: [400, 1100], ticks: 90, me: (t) => (t < 30 ? RIGHT : t < 60 ? LEFT : RIGHT) },
  jump: { at: [400, 1100], ticks: 90, me: (t) => (t > 4 && t < 18 ? JUMP : 0) },
  leapRun: { at: [250, 1100], ticks: 100, me: (t) => RIGHT | (t > 20 && t < 34 ? JUMP : 0) },
  jab: { at: [600, 760], ticks: 50, me: (t) => (t === 3 ? HIT : 0) },
  combo: { at: [600, 664], ticks: 110, me: (t) => (t > 2 && t < 40 && t % 6 < 2 ? HIT : 0) },
  heavy: { at: [600, 760], ticks: 80, me: (t) => (t === 3 ? HEAVY : 0) },
  runJab: { at: [350, 1000], ticks: 90, me: (t) => (t < 24 ? RIGHT : t === 25 ? HIT : 0) },
}
export const flip = (o: Scene): Scene => ({ ...o, ...(o.at ? { at: [1280 - o.at[0], 1280 - o.at[1]] as [number, number] } : {}), me: (t, s) => mirror((o.me ?? (() => 0))(t, s)) })
