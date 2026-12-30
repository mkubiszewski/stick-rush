import type { Body, SimState } from '../sim/types'
import { clips, manner, type ClipName } from './clips'
import { at, type Channel, type Clip, type Marks, N, sample } from './pose'

/** Ground covered by one full run cycle, both steps. The stance foot moves back exactly as fast as the ground does. */
export const STRIDE = 122
const WALK = 68
const RAD2 = 180 / Math.PI
/** Ground covered by one cycle of an unhurried walk. */
export const STROLL = 68
export interface Pick { name: ClipName; t: number; key: string; blend: number }
type Moves = Record<string, (number | string)[]>

/**
 * Chooses a clip from the state of the rules and evaluates it once per tick.
 * The screen is drawn between the last two evaluated poses, so any refresh rate sees smooth motion
 * and nothing here can change a hit.
 */
export class Animator {
  readonly prev = new Float32Array(N); readonly cur = new Float32Array(N); readonly out = new Float32Array(N)
  marks: Marks = { a: 'fist', b: 'fist', mood: 'calm' }
  name: ClipName = 'idle'
  private readonly raw = new Float32Array(N); private readonly off = new Float32Array(N); private readonly alt = new Float32Array(N)
  private readonly add = new Float32Array(N)
  private readonly m: (typeof manner)[string]; private readonly moves: Moves
  private age = 0; private phase = 0; private fade = 1; private fadeLen = 1; private lastKey = ''
  private wasGround = true; private wasF = 1; private wasV = 0; private stunFull = 1; private airJump = 0; private lean = 0; private wasJumps = 0
  private one: { name: ClipName; left: number } | null = null
  private foot = [{ on: false, x: 0, lift: 0, from: 0 }, { on: false, x: 0, lift: 0, from: 0 }]
  blink = 90
  /** The campaign may ask for a clip of its own; blows and falls always come first. */
  story: ((p: Body, tick: number, phase: number) => Pick | null) | null = null
  private stopped = 0

  constructor(id: string, moves: Moves) {
    this.m = manner[id] ?? manner.scarf!; this.moves = moves
    for (const k in this.m.add) this.add[at[k as Channel]] = this.m.add[k as Channel]!
  }
  /** Reactions that only an event can tell: a stopped blow, a pull, a landing Meteor. */
  play(name: ClipName, ticks: number): void { this.one = { name, left: ticks }; this.age = 0 }

  private pick(s: SimState, p: Body): Pick {
    const a = p.act, tick = this.age
    const r = (name: ClipName, t: number, key: string = name, blend = 5) => ({ name, t, key, blend })
    if (p.dead) return r('lying', p.ground >= 0 ? Math.min(18, tick) : 0, 'dead', 3)
    if (p.down) return r('lying', 44 - p.down, 'down', 3)
    if (p.held >= 0) return r('held', tick)
    if (p.stick) return r('splat', tick, 'splat', 1)
    if (p.stun > 0) {
      if (p.ground < 0) return r('thrown', tick, 'thrown', 3)
      const name: ClipName = p.stun > 34 && p.calm > 40 ? 'dizzy' : p.zone === 'gut' ? 'hitGut' : p.zone === 'leg' ? 'hitLeg' : 'hitHead'
      const span = clips[name].end
      return r(name, name === 'dizzy' ? tick : span * (1 - p.stun / this.stunFull), name + this.stunFull, 1)
    }
    if (a) {
      const m = this.moves[a.k], key = a.k
      if (a.k === 'swing') return r(p.vx * p.f > 2 ? 'swingF' : 'swingB', 0, 'swing' + (p.vx * p.f > 2), 9)
      if (a.k === 'slam') return r('slam', a.age, key, 2)
      if (a.k === 'hold') return r('hold', a.age, key, 3)
      if (a.k === 'leash') return r('leash', a.age, key, 3)
      if (a.k === 'whirl') return r('whirl', a.age, key, 5)
      if (a.k in clips && m) {
        const [w, e, end] = m as [number, number, number], g = a.age
        const t = a.k === 'scarf' ? (g < w ? g / w : 1 + Math.min(1.99, (g - w) / 14)) : g < w ? g / w : g <= e ? 1.06 + 0.94 * (g - w) / Math.max(1, e - w + 1) : 2 + (g - e) / Math.max(1, end - e)
        return r(a.k as ClipName, t, key, 2)
      }
    }
    const own = this.story?.(p, tick, this.phase)
    if (own) return own
    if (this.one && this.one.left > 0) return r(this.one.name, tick, 'one-' + this.one.name, 2)
    if (p.chase >= 0) return r('chase', tick, 'chase', 2)
    if (p.dash) return r(p.dashDir === p.f ? 'dash' : 'backdash', 9 - p.dash, 'dash' + p.dashDir * p.f, 2)
    if (p.guard) return r('guard', tick, 'guard', 3)
    if (p.ground < 0) {
      if (p.wall && p.vy > 0) return r('wall', tick, 'wall', 3)
      if (this.airJump) return r('flip', 18 - this.airJump, 'flip', 2)
      return p.vy < -2.4 ? r('rise', tick, 'rise', 3) : p.vy < 3 ? r('apex', tick, 'apex', 6) : r('fall', tick, 'fall', 7)
    }
    if (s.phase === 'intro' && s.round === 1) return r('intro', Math.max(0, 104 - s.wait * 0.62), 'intro', 4)
    if ((s.phase === 'end' || s.phase === 'outro') && s.won.includes(p.id)) return r('win', tick, 'win', 8)
    if (p.talk > 50) return r('taunt', 100 - p.talk, 'taunt', 6)
    const v = Math.abs(p.vx)
    if (v > 0.7 && p.run) return p.vx * p.f > 0 ? r('run', this.phase, 'run', 4) : r('walk', this.phase, 'walk', 4)
    if (v > 1.5) return r('skid', Math.min(4, tick), 'skid', 2)
    return p.hp < p.max * 0.22 ? r('tired', tick, 'tired', 10) : r(this.m.idle, tick, 'idle', 7)
  }

  tick(s: SimState, p: Body): void {
    this.prev.set(this.cur)
    // A stop holds the drawing of the contact itself: the blow fully out, the other body already giving way.
    this.stopped = s.freeze && s.phase === 'fight' ? this.stopped + 1 : 0
    if (this.stopped > 2) return
    const grounded = p.ground >= 0
    if (p.stun > 0 && (p.stun >= this.stunFull || !this.lastKey.startsWith('hit'))) this.stunFull = Math.max(1, p.stun)
    if (!p.stun) this.stunFull = 1
    if (this.airJump) this.airJump--
    if (!grounded && p.jumps > this.wasJumps && p.jumps > 1 && !p.act) this.airJump = 18
    if (grounded) this.airJump = 0
    if (grounded && !this.wasGround && !p.stun && !p.down && Math.abs(p.vx) < 3) this.play('land', 11)
    else if (grounded && p.f !== this.wasF && Math.abs(p.vx) < 3 && !p.act) this.play('turn', 7)
    else if (grounded && !p.run && Math.abs(this.wasV) > 4 && !p.act) this.play('skid', 11)
    if (this.one && (--this.one.left <= 0 || p.act || !grounded || p.run && Math.abs(p.vx) > 3.4)) this.one = null

    const ahead = p.vx * p.f
    const size = p.st.size ?? 1, slow = this.name === 'stroll' || this.name === 'carryWalk'
    this.phase += grounded ? (slow ? ahead / STROLL : ahead > 0 ? ahead / STRIDE : ahead / WALK) / size : 0
    const c = this.pick(s, p)
    if (c.key !== this.lastKey) {
      // Start from whatever is on screen and let the difference die out: no pops, no waiting for a clip to end.
      this.age = 0; this.lastKey = c.key; this.fade = this.fadeLen = c.blend + 1
      if (c.key === 'run') this.phase = this.cur[at.nx]! > this.cur[at.fx]! ? 0.02 : 0.52
      this.eval(c.name, this.pick(s, p).t, p)
      for (let i = 0; i < N; i++) this.off[i] = this.cur[i]! - this.raw[i]!
      // Whole turns are the same pose.
      this.off[at.rot] = ((this.off[at.rot]! + 540) % 360 + 360) % 360 - 180
      if (p.f !== this.wasF) this.off.fill(0)
    } else this.eval(c.name, c.t, p)
    this.name = c.name; this.age++
    const k = this.fade > 0 ? (this.fade / this.fadeLen) ** 2 : 0
    if (this.fade > 0) this.fade--
    for (let i = 0; i < N; i++) this.cur[i] = this.raw[i]! + this.off[i]! * k
    this.plant(clips[c.name] as Clip, p, grounded)
    if (--this.blink < -5) this.blink = 110 + (s.tick * 7) % 130
    this.wasGround = grounded; this.wasF = p.f; this.wasV = p.vx; this.wasJumps = p.jumps
  }
  private eval(name: ClipName, t: number, p: Body): void {
    const r = this.raw
    this.marks = sample(clips[name] as Clip, t, r)
    if (name === 'run') {
      // Slow steps are short and low, a sprint leans in. The stance stays locked because stride scales with it.
      const v = Math.abs(p.vx) / (p.st.size ?? 1), k = Math.min(1, v / 4.2)
      if (k < 1) { sample(clips.idle, 0, this.alt); for (let i = 0; i < N; i++) if (i !== at.nx && i !== at.fx) r[i] = this.alt[i]! + (r[i]! - this.alt[i]!) * k }
      r[at.t] = r[at.t]! + Math.max(0, v - 5.3) * 3.2
    }
    if (name !== 'lying' && name !== 'sleep') for (let i = 0; i < N; i++) r[i] = r[i]! + this.add[i]!
    // Acceleration tips the body, whichever clip is on.
    const want = p.ground >= 0 && !p.stun ? Math.max(-7, Math.min(7, (p.vx - this.wasV) * p.f * 3.2)) : 0
    this.lean += (want - this.lean) * 0.25; r[at.t] = r[at.t]! + this.lean
    if (name === 'thrown') {
      // The body turns with the arc it flies.
      const v = Math.hypot(p.vx, p.vy)
      r[at.rot] = v > 3 ? Math.max(-150, Math.min(40, (Math.atan2(p.vy, -p.vx * p.f) * RAD2) * 0.45 - 42)) : -40
      r[at.y] = 6
    }
    if ((name === 'swingF' || name === 'swingB') && p.act) r[at.rot] = -p.act.ang * RAD2 * p.f * 0.92
  }
  /** Feet that stand stay where they are in the world and step only when the body has really moved on. */
  private plant(c: Clip, p: Body, grounded: boolean): void {
    const chans: [Channel, Channel][] = [['nx', 'ny'], ['fx', 'fy']], size = p.st.size ?? 1
    for (let i = 0; i < 2; i++) {
      const q = this.foot[i]!, [cx, cy] = chans[i]!, want = p.x + this.cur[at[cx]]! * p.f * size
      if (!c.plant || !grounded || this.cur[at[cy]]! < -2) { q.on = false; q.lift = 0; continue }
      if (!q.on) { q.on = true; q.x = want; q.lift = 0 }
      const gap = want - q.x, other = this.foot[1 - i]!
      if (!q.lift && Math.abs(gap) > 7 && (!other.lift || Math.abs(gap) > 22)) { q.lift = 6; q.from = q.x }
      if (q.lift) { q.lift--; const t = 1 - q.lift / 6; q.x = q.from + (want - q.from) * t * t * (3 - 2 * t); this.cur[at[cy]] = -Math.sin(t * Math.PI) * Math.min(7, 2 + Math.abs(want - q.from) * 0.2) }
      this.cur[at[cx]] = (q.x - p.x) * p.f / size
    }
  }
  blend(a: number): Float32Array {
    for (let i = 0; i < N; i++) this.out[i] = this.prev[i]! + (this.cur[i]! - this.prev[i]!) * a
    // A whole turn that has just wrapped must not be played backwards.
    if (Math.abs(this.cur[at.rot]! - this.prev[at.rot]!) > 180) this.out[at.rot] = this.cur[at.rot]!
    return this.out
  }
}
