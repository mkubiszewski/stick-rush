import type { Body, SimState } from '../sim/types'
import { clips, manner, type ClipName, type Temper } from './clips'
import { BLOW } from './kick'
import { Feet, type Ground, type Want } from './feet'
import { at, type Channel, type Clip, type Lead, type Marks, N, sample } from './pose'
import { bones, YAW } from './skeleton'
import { Rest, Spring } from './spring'

/** Ground covered by one full run cycle at full speed, both steps. The stance foot moves back exactly as fast as the ground does. */
export const STRIDE = 122
/** Full speed of the rules, where the run was drawn. */
const FULL = 5.35
const WALK = 56
/** Harm from which a blocked blow counts as a heavy one: jabs and body blows do 6 to 8, hooks, kicks and launchers more. */
const HEAVY = 9
/** Share of a turn done in one tick: the body is seen from the front for about four. */
const TURN = 0.2
const RAD2 = 180 / Math.PI
/** Ground covered by one cycle of an unhurried walk. */
export const STROLL = 68
export interface Pick { name: ClipName; t: number; key: string; blend: number }
type Moves = Record<string, (number | string)[]>

/** In a stride the arms and the head answer the hips a moment later. */
const GAIT: Lead = [0, 0, -0.015, -0.025, -0.035, -0.05]
/** Clips in which the soles carry nobody, even close to the ground. */
const adrift = new Set<ClipName>(['sleep', 'held', 'thrown', 'splat', 'slam', 'chase', 'flip', 'dangle', 'flail', 'climb'])
const gaits = new Set<ClipName>(['run', 'walk', 'stroll', 'carryWalk'])
const standing = new Set<ClipName>(['idle', 'idleHeavy', 'tired'])
const reeling = new Set<ClipName>(['hitHead', 'hitGut', 'hitLeg', 'hitBack'])
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v))
/** Channels that point along x, and pairs that change sides when a body turns round. */
const along: Channel[] = ['x', 'rot', 't', 'c', 'h', 'nx', 'na', 'fx', 'fa']
const sides: [Channel, Channel][] = [['nx', 'fx'], ['ny', 'fy'], ['na', 'fa'], ['ax', 'bx'], ['ay', 'by']]

/**
 * Chooses a clip from the state of the rules and evaluates it once per tick.
 * The screen is drawn between the last two evaluated poses, so any refresh rate sees smooth motion
 * and nothing here can change a hit.
 *
 * Four layers, each owning its own kind of continuity: the clip (what is drawn), the remainder of the last movement (`Rest`),
 * weight (springs that answer what happens to the body) and the feet, which live in the world and not under the hips.
 */
export class Animator {
  readonly prev = new Float32Array(N); readonly cur = new Float32Array(N); readonly out = new Float32Array(N)
  marks: Marks = { a: 'fist', b: 'fist', mood: 'calm' }
  name: ClipName = 'idle'
  private readonly raw = new Float32Array(N); private readonly alt = new Float32Array(N); private readonly add = new Float32Array(N)
  /** The pose before weight and feet, and where it was a tick ago. */
  private readonly base = new Float32Array(N); private readonly was = new Float32Array(N)
  private readonly rest = new Rest(N); readonly feet = new Feet()
  private readonly m: Temper; private readonly moves: Moves
  private age = 0; private phase = 0; private pace = 0.6; private lastKey = ''; private fresh = true
  private wasGround = true; private wasF = 1; private wasV = 0; private wasFall = 0; private wasX = 0; private stunFull = 1; private airJump = 0; private wasJumps = 0
  private one: { name: ClipName; left: number } | null = null
  private readonly lean: Spring; private readonly dip: Spring; private readonly nod: Spring; private readonly arm = new Spring(0.55, 0.62)
  private readonly rearArm = new Spring(0.55, 0.62)
  private drop = 0; private hips = 0; private crossed = false; private impact = 1; private force = 1; private behind = false; private miss = false
  private time = 0; private shift = 0; private nextShift = 150; private fidget = 0; private look = 0
  private readonly wants: [Want, Want] = [{ x: 0, y: 0, a: 0, down: true }, { x: 0, y: 0, a: 0, down: true }]
  private readonly ground: Ground = { x: 0, vx: 0, f: 1, size: 1, big: 1, drift: 0, on: true, still: false, gait: false, quick: false, slack: 9, pace: 0.4 }
  /** 1 on the tick a body turned round, dying out over a few. Only the drawing takes time: rules, feet and hands already face the new way. */
  turned = 0
  /** How much of a turn is left between the last tick and this one. */
  facing(a: number): number { return Math.max(0, this.turned - a * TURN) }
  blink = 90
  /** The campaign may ask for a clip of its own; blows and falls always come first. */
  story: ((p: Body, tick: number, phase: number) => Pick | null) | null = null
  private stopped = 0
  /** Two blows on the same guard are two reactions, and the second starts from wherever the first has got to. */
  private serial = 0

  constructor(id: string, moves: Moves) {
    const m = this.m = manner[id] ?? manner.scarf!; this.moves = moves
    for (const k in m.add) this.add[at[k as Channel]] = m.add[k as Channel]!
    const q = m.mass ** -0.35
    this.lean = new Spring(0.36 * q, 0.6); this.dip = new Spring(0.46 * q, 0.62); this.nod = new Spring(0.4 * q, 0.5)
    this.time = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 997
  }
  /** How fast the body was falling a tick ago, 0 on the ground. */
  get aloft(): number { return this.wasGround ? 0 : Math.max(0.01, this.wasFall) }
  /** Feet that touched the ground this tick, for sound and dust. */
  get contacts(): Feet['landed'] { return this.feet.landed }
  /** Reactions that only an event can tell: a stopped blow, a pull, a landing Meteor. */
  play(name: ClipName, ticks: number): void { this.one = { name, left: ticks }; this.age = 0; this.serial++ }
  /** A blow arrived. `push` is the way it drives the body on screen, `power` 0…1. */
  struck(push: number, power: number, f: number): void {
    const k = power / Math.sqrt(this.m.mass)
    this.force = clamp(0.5 + power * 0.75 / this.m.mass ** 0.3, 0.45, 1.2); this.behind = push * f > 0
    this.lean.v += push * f * (3 + 9 * k); this.nod.v += push * f * (2 + 8 * k); this.dip.v += 0.6 + 1.6 * k
  }
  /** A blow stopped by the guard. Jabs shake the arms, everything heavier drives the whole body onto its back leg. */
  held(push: number, harm: number): void {
    const heavy = harm >= HEAVY
    this.play(heavy ? 'blockedHeavy' : 'blocked', heavy ? 25 : 15)
    this.lean.v += push * this.wasF * (heavy ? 4.5 : 2.2); this.dip.v += heavy ? 1.6 : 0.7
  }
  /** What the striker feels: a body gives way, a guard throws the arm back. */
  recoil(power: number, stopped: boolean): void {
    const hand = this.name === 'jab2' ? this.rearArm : this.arm
    hand.v -= stopped ? 3.4 : 0.9 + power
    this.lean.v -= stopped ? 2.6 : 0.5
    this.miss = false
  }

  private pick(s: SimState, p: Body): Pick {
    const a = p.act, tick = this.age
    const r = (name: ClipName, t: number, key: string = name, blend = 5) => ({ name, t, key, blend })
    if (p.dead) return r('lying', p.ground >= 0 ? Math.min(18, tick) : 0, 'dead', 3)
    if (p.down) return r('lying', 44 - p.down, 'down', 3)
    if (p.held >= 0) return r('held', tick)
    if (p.stick) return r('splat', tick, 'splat', 1)
    if (p.stun > 0) return this.reel(p, tick)
    if (a) { const blow = this.blow(p, a, tick); if (blow) return blow }
    const own = this.story?.(p, tick, this.phase)
    if (own) return own
    if (this.one && this.one.left > 0) return r(this.one.name, tick, 'one-' + this.one.name + this.serial, 2)
    if (p.chase >= 0) return r('chase', tick, 'chase', 2)
    if (p.dash) return r(p.dashDir === p.f ? 'dash' : 'backdash', 9 - p.dash, 'dash' + p.dashDir * p.f, 2)
    if (p.guard) return r('guard', tick, 'guard', 3)
    if (p.ground < 0) return this.air(p, tick)
    if (s.phase === 'intro' && s.round === 1) return r('intro', Math.max(0, 104 - s.wait * 0.62), 'intro', 4)
    if ((s.phase === 'end' || s.phase === 'outro') && s.won.includes(p.id)) return r('win', tick, 'win', 8)
    if (p.talk > 50) return r('taunt', 100 - p.talk, 'taunt', 6)
    return this.afoot(p, tick)
  }
  private reel(p: Body, tick: number): Pick {
    if (p.ground < 0) return { name: 'thrown', t: tick, key: 'thrown', blend: 3 }
    const name: ClipName = p.stun > 34 && p.calm > 40 ? 'dizzy' : this.behind ? 'hitBack' : p.zone === 'gut' ? 'hitGut' : p.zone === 'leg' ? 'hitLeg' : 'hitHead'
    return { name, t: name === 'dizzy' ? tick : clips[name].end * (1 - p.stun / this.stunFull), key: name + this.stunFull, blend: 1 }
  }
  private blow(p: Body, a: NonNullable<Body['act']>, tick: number): Pick | null {
    const m = this.moves[a.k], g = a.age, own = (name: ClipName, blend: number): Pick => ({ name, t: g, key: a.k, blend })
    if (a.k === 'swing') return { name: p.vx * p.f > 2 ? 'swingF' : 'swingB', t: 0, key: 'swing' + (p.vx * p.f > 2), blend: 9 }
    if (a.k === 'slam') return own('slam', 2)
    if (a.k === 'hold' || a.k === 'leash') return own(a.k, 3)
    if (a.k === 'whirl') return own('whirl', 5)
    if (!(a.k in clips) || !m) return null
    const [w, e, end] = m as [number, number, number]
    // A blow that met nothing carries the body on and comes back late; one that landed is already on its way home.
    const back = Math.max(0, (g - e) / Math.max(1, end - e)), home = this.miss ? back ** 1.35 : back ** 0.85
    const t = a.k === 'scarf' ? (g < w ? g / w : 1 + Math.min(1.99, (g - w) / 14)) : g < w ? g / w : g <= e ? 1.06 + 0.94 * (g - w) / Math.max(1, e - w + 1) : 2 + home
    void tick
    return { name: a.k as ClipName, t, key: a.k, blend: 2 }
  }
  private air(p: Body, tick: number): Pick {
    if (p.wall && p.vy > 0) return { name: 'wall', t: tick, key: 'wall', blend: 3 }
    if (this.airJump) return { name: 'flip', t: 18 - this.airJump, key: 'flip', blend: 2 }
    return p.vy < -2.4 ? { name: 'rise', t: tick, key: 'rise', blend: 3 } : p.vy < 3 ? { name: 'apex', t: tick, key: 'apex', blend: 6 } : { name: 'fall', t: tick, key: 'fall', blend: 7 }
  }
  private afoot(p: Body, tick: number): Pick {
    const v = Math.abs(p.vx), ahead = p.vx * p.f
    // The body still slides the old way while the legs already push the new one.
    if (p.run === p.f && ahead < -0.6) return { name: 'pivot', t: Math.min(5, tick), key: 'pivot', blend: 3 }
    if (v > 0.7 && p.run) return ahead > 0 ? { name: 'run', t: this.phase, key: 'run', blend: 4 } : { name: 'walk', t: this.phase, key: 'walk', blend: 4 }
    if (v > 1.5) return { name: 'skid', t: Math.min(4, tick), key: 'skid', blend: 2 }
    return p.hp < p.max * 0.22 ? { name: 'tired', t: tick, key: 'tired', blend: 10 } : { name: this.m.idle, t: tick, key: 'idle', blend: 9 }
  }

  /** `drift` is how far a moving floor carried the body this tick. */
  tick(s: SimState, p: Body, drift = 0): void {
    this.prev.set(this.cur); this.time++
    this.turned = Math.max(0, this.turned - TURN)
    // A stop holds the drawing of the contact itself: the blow fully out, the other body already giving way.
    this.stopped = s.freeze && s.phase === 'fight' ? this.stopped + 1 : 0
    if (this.stopped > 2) { this.feet.landed.length = 0; return }
    if (Math.abs(p.x - this.wasX) > 90) this.fresh = true
    const grounded = p.ground >= 0
    this.heed(p, grounded)
    this.advance(p, grounded)
    const flip = p.f !== this.wasF && !this.fresh
    if (flip) this.turn()
    const c = this.pick(s, p)
    if (c.key !== this.lastKey || flip) {
      if (c.key !== this.lastKey) this.enter(c, p)
      this.eval(c.name, c.key === this.lastKey ? c.t : this.pick(s, p).t, p, s)
      this.lastKey = c.key; this.leave(c, flip)
      this.stance(c.name, p); this.stand(p, c.name, grounded, drift)
      if (this.fresh) for (const i of [0, 1]) this.feet.place(i, this.ground, this.wants[i]!)
      else for (const i of [0, 1]) this.feet.carry(i, this.ground, this.wants[i]!)
    } else { this.eval(c.name, c.t, p, s); this.stand(p, c.name, grounded, drift) }
    this.name = c.name; this.age++
    this.settle(); this.weigh(p, grounded); this.plant(p)
    if (this.fresh) { this.prev.set(this.cur); this.fresh = false }
    if (--this.blink < -5) this.blink = 110 + (s.tick * 7) % 130
    this.wasGround = grounded; this.wasF = p.f; this.wasV = p.vx; this.wasJumps = p.jumps; this.wasX = p.x; this.wasFall = grounded ? 0 : p.vy
  }
  /** What has just happened to the body: a landing, a stop, a blow that found nobody. */
  private heed(p: Body, grounded: boolean): void {
    if (p.stun > 0 && (p.stun >= this.stunFull || !this.lastKey.startsWith('hit'))) this.stunFull = Math.max(1, p.stun)
    if (!p.stun) { this.stunFull = 1; this.behind = false }
    if (this.airJump) this.airJump--
    if (!grounded && p.jumps > this.wasJumps && p.jumps > 1 && !p.act) this.airJump = 18
    if (grounded) this.airJump = 0
    if (p.act) { if (p.act.hit) this.miss = false; else if (p.act.age <= 1) this.miss = true }
    if (grounded && !this.wasGround && !p.stun && !p.down) this.touchdown(p)
    else if (grounded && !p.run && Math.abs(this.wasV) > 4 && !p.act && this.one?.name !== 'land') this.play('skid', 14)
    if (this.one && (--this.one.left <= 0 || p.act || !grounded || p.run && Math.abs(p.vx) > 1)) this.one = null
  }
  private touchdown(p: Body): void {
    this.impact = clamp(this.wasFall / 14, 0.35, 1.1)
    // Running on, only the hips tell how high it was.
    if (p.run || Math.abs(p.vx) > 3) this.dip.v += 3.4 * this.impact
    else this.play('land', 13)
  }
  /** Length of a run cycle: short quick steps at first, long ones at speed. */
  private stride(p: Body): number { return STRIDE * this.m.stride * clamp(0.5 + 0.5 * Math.abs(p.vx) / (p.st.size ?? 1) / FULL, 0.5, 1.22) }
  private advance(p: Body, grounded: boolean): void {
    if (!grounded) return
    const ahead = p.vx * p.f, slow = this.name === 'stroll' || this.name === 'carryWalk'
    this.phase += (slow ? ahead / STROLL : ahead > 0 ? ahead / this.stride(p) : ahead / WALK) / (p.st.size ?? 1)
  }
  /** Turning round changes the side the body is seen from. Everything on screen stays where it is, limbs swap near for far. */
  private turn(): void {
    for (const v of [this.base, this.was, this.prev]) {
      for (const [a, b] of sides) { const q = v[at[a]]!; v[at[a]] = v[at[b]]!; v[at[b]] = q }
      for (const c of along) v[at[c]] = -v[at[c]]!
      // Hands cross the chest folded, not at arm's length.
      v[at.ax] = -v[at.ax]! * 0.3; v[at.bx] = -v[at.bx]! * 0.3
    }
    for (const q of [this.lean, this.nod]) { q.x = -q.x; q.v = -q.v }
    this.arm.clear(); this.rearArm.clear(); this.feet.turn(); this.turned = 1; this.crossed = !this.crossed; this.hips = -this.hips; this.look = -this.look
  }
  /** A body that was turning in the air is described again as one that leans: same picture, but its feet are over the floor and not under the hips. */
  private unroll(p: Body): void {
    for (const v of [this.base, this.was, this.prev]) {
      const deg = ((v[at.rot]! + 540) % 360 + 360) % 360 - 180, c = Math.cos(deg / RAD2), s = Math.sin(deg / RAD2), hx = v[at.x]!, hy = v[at.y]! - bones.hip
      const spin = (X: number, Y: number, ox: number, oy: number) => { const dx = v[X]! - ox, dy = v[Y]! - oy; v[X] = ox + dx * c - dy * s; v[Y] = oy + dx * s + dy * c }
      spin(at.nx, at.ny, hx, hy + 3.4); spin(at.fx, at.fy, hx, hy + 3.4); spin(at.ax, at.ay, 0, 0); spin(at.bx, at.by, 0, 0)
      v[at.t] = v[at.t]! + deg; v[at.h] = v[at.h]! + deg * 0.45; v[at.na] = v[at.na]! + deg; v[at.fa] = v[at.fa]! + deg; v[at.rot] = 0
    }
    const v = this.prev, w = (x: Channel, y: Channel, a: Channel): Want => ({ x: v[at[x]]!, y: v[at[y]]!, a: v[at[a]]!, down: false })
    Object.assign(this.ground, { x: this.wasX, f: p.f, size: p.st.size ?? 1 })
    this.feet.place(0, this.ground, w('nx', 'ny', 'na')); this.feet.place(1, this.ground, w('fx', 'fy', 'fa'))
  }
  private enter(c: Pick, p: Body): void {
    if (c.name === 'lying' && Math.abs(this.base[at.rot]!) > 1) this.unroll(p)
    this.age = 0; this.pace = 3.4 / (c.blend + 1)
    if (c.name === 'run' || c.name === 'walk') this.phase = this.match(c.name, p)
  }
  /** The moment of a gait that looks most like the legs right now, so a run starts from the foot that stands. */
  private match(name: 'run' | 'walk', p: Body): number {
    const size = p.st.size ?? 1, k = name === 'run' ? this.stride(p) / STRIDE : 1, q = this.alt
    const nx = (this.feet.x(0) - p.x) * p.f / size, fx = (this.feet.x(1) - p.x) * p.f / size, ny = this.feet.y(0) / size, fy = this.feet.y(1) / size
    // A foot on the ground decides: it cannot go anywhere, the one in the air can.
    const wn = ny > -3 ? 2.6 : 0.7, wf = fy > -3 ? 2.6 : 0.7
    // A sole on the ground may leave it at the back of a stride, never slide forward in front of the body.
    const up = (x: number, d: number, y: number) => Math.abs(d) * (y > -3 && x > 0 ? 6 : 0.8)
    let best = 0, least = Infinity
    for (let i = 0; i < 24; i++) {
      sample(clips[name] as Clip, i / 24, q)
      const cost = wn * Math.abs(q[at.nx]! * k - nx) + wf * Math.abs(q[at.fx]! * k - fx) + up(q[at.nx]!, q[at.ny]! * k - ny, ny) + up(q[at.fx]!, q[at.fy]! * k - fy, fy)
      if (cost < least) { least = cost; best = i / 24 }
    }
    return best
  }
  /** Starts from whatever is on screen, speed included, and lets the difference die out: no pops, no waiting for a clip to end. */
  private leave(c: Pick, flip: boolean): void {
    if (this.fresh) { this.rest.clear(); this.base.set(this.raw); this.was.set(this.raw); return }
    for (let i = 0; i < N; i++) { this.rest.x[i] = this.base[i]! - this.raw[i]!; this.rest.v[i] = (this.base[i]! - this.was[i]!) * 0.8 }
    // Whole turns are the same pose.
    this.rest.x[at.rot] = ((this.rest.x[at.rot]! + 540) % 360 + 360) % 360 - 180
    if (flip) this.pace = Math.max(0.5, Math.min(this.pace, 0.75))
    void c
  }
  /** Standing, either leg may lead. The one already in front does, unless a kick asks for a certain leg. */
  private stance(name: ClipName, p: Body): void {
    if (!(clips[name] as Clip).plant) { this.crossed = false; return }
    const r = this.raw, X = (i: number) => (this.feet.x(i) - p.x) * p.f / (p.st.size ?? 1)
    const own = Math.abs(X(0) - r[at.nx]!) + Math.abs(X(1) - r[at.fx]!), other = Math.abs(X(0) - r[at.fx]!) + Math.abs(X(1) - r[at.nx]!)
    this.crossed = other + (this.crossed ? -8 : 8) < own
  }
  private settle(): void {
    this.was.set(this.base)
    for (let i = 0; i < N; i++) this.base[i] = this.raw[i]! + this.rest.step(i, this.pace)
  }
  private eval(name: ClipName, t: number, p: Body, s: SimState): void {
    const r = this.raw, blow = !!p.act && name in this.moves
    this.marks = sample(clips[name] as Clip, t * (standing.has(name) ? this.m.cadence : 1), r, blow ? BLOW : gaits.has(name) ? GAIT : undefined)
    if (name === 'run') this.stretch(p)
    if (name !== 'lying' && name !== 'sleep') for (let i = 0; i < N; i++) r[i] = r[i]! + this.add[i]!
    if (name === 'lying') r[at.y] = r[at.y]! - (this.m.foot - 1) * 14 * Math.min(1, Math.max(0, (36 - t) / 10))
    if (standing.has(name)) this.live(s, p); else this.shift *= 0.9
    if (reeling.has(name) || name === 'land') this.soften(reeling.has(name) ? this.force : 0.35 + 0.65 * this.impact)
    if (name === 'blocked' || name === 'blockedHeavy') this.soften(this.m.mass ** -0.25, 'guard')
    if (blow && this.miss && t > 1.4) this.overreach(t)
    if (name === 'thrown') {
      // The body turns with the arc it flies.
      const v = Math.hypot(p.vx, p.vy)
      r[at.rot] = v > 3 ? clamp((Math.atan2(p.vy, -p.vx * p.f) * RAD2) * 0.45 - 42, -150, 40) : -40
      r[at.y] = 6
    }
    if ((name === 'swingF' || name === 'swingB') && p.act) r[at.rot] = -p.act.ang * RAD2 * p.f * 0.92
  }
  /** Slow steps are short and low, a sprint reaches out and leans in; a heavy body lifts its feet less and rolls its shoulders more. */
  private stretch(p: Body): void {
    const r = this.raw, v = Math.abs(p.vx) / (p.st.size ?? 1), k = Math.min(1, v / 4.4), long = this.stride(p) / STRIDE, m = this.m
    if (k < 1) { sample(clips[m.idle] as Clip, 0, this.alt); for (const c of ['y', 't', 'c', 'h', 'sh', 'ax', 'ay', 'bx', 'by'] as const) r[at[c]] = this.alt[at[c]]! + (r[at[c]]! - this.alt[at[c]]!) * k }
    for (const c of ['nx', 'fx'] as const) r[at[c]] = r[at[c]]! * long
    for (const c of ['ny', 'fy'] as const) r[at[c]] = r[at[c]]! * m.lift * (0.45 + 0.55 * k)
    r[at.sh] = r[at.sh]! * m.roll; r[at.pv] = r[at.pv]! * m.roll; r[at.y] = 5.4 + (r[at.y]! - 5.4) * m.bob
    r[at.t] = r[at.t]! + Math.max(0, v - 5.5) * 3
  }
  /** Reactions grow with the blow and shrink with the mass that takes it. */
  private soften(k: number, rest: ClipName = this.m.idle): void { sample(clips[rest] as Clip, 0, this.alt); for (let i = 0; i < N; i++) this.raw[i] = this.alt[i]! + (this.raw[i]! - this.alt[i]!) * k }
  private overreach(t: number): void {
    const r = this.raw, k = Math.sin(Math.min(1, (t - 1.4) / 1.6) * Math.PI), w = Math.sqrt(this.m.mass)
    r[at.t] = r[at.t]! + 8 * k * w; r[at.c] = r[at.c]! + 5 * k; r[at.x] = r[at.x]! + 3.5 * k * w; r[at.y] = r[at.y]! + 2 * k; r[at.ay] = r[at.ay]! + 5 * k; r[at.h] = r[at.h]! - 6 * k
  }
  /** A body that waits: breath, weight going from leg to leg, hands that remember the guard, eyes on the rival. No two of these share a rhythm. */
  private live(s: SimState, p: Body): void {
    const r = this.raw, t = this.time, m = this.m, w = m.sway
    const slow = Math.sin(t * 0.021 * m.cadence) + 0.6 * Math.sin(t * 0.0137 + 1.7), quick = Math.sin(t * 0.047 + 0.8) * Math.sin(t * 0.0193)
    r[at.x] = r[at.x]! + slow * 1.5 * w; r[at.y] = r[at.y]! + Math.abs(slow) * 0.5; r[at.t] = r[at.t]! + slow * 0.9 * w; r[at.sh] = r[at.sh]! + slow * 0.09 * w; r[at.pv] = r[at.pv]! - slow * 0.14 * w
    r[at.ax] = r[at.ax]! + quick * 1.3; r[at.ay] = r[at.ay]! + Math.sin(t * 0.033 + 2) * 0.9; r[at.bx] = r[at.bx]! - quick * 0.9; r[at.by] = r[at.by]! + Math.sin(t * 0.029 + 4) * 0.8
    if (--this.nextShift <= 0) { this.nextShift = 110 + (this.time * 37) % 170; this.shift = this.shift > 0 ? -5 * m.sway : 5 * m.sway; this.fidget = 12 }
    if (this.fidget > 0) { const k = Math.sin((this.fidget-- / 12) * Math.PI); r[at.y] = r[at.y]! + 1.6 * k; r[at.ay] = r[at.ay]! - 3 * k; r[at.by] = r[at.by]! - 1.6 * k }
    r[at.nx] = r[at.nx]! + this.shift; r[at.fx] = r[at.fx]! + this.shift * 0.7
    let near: Body | null = null
    for (const o of s.players) if (o !== p && !o.dead && o.team !== p.team && (o.x - p.x) * p.f > 0 && (!near || Math.abs(o.x - p.x) < Math.abs(near.x - p.x))) near = o
    const to = near ? clamp(Math.atan2(near.y - p.y, Math.abs(near.x - p.x) + 40) * RAD2 * 0.6, -24, 20) : 0
    this.look += (to - this.look) * 0.09; r[at.h] = r[at.h]! + this.look
  }
  private stand(p: Body, name: ClipName, grounded: boolean, drift: number): void {
    const r = this.raw, g = this.ground, c = clips[name] as Clip, sole = grounded && !adrift.has(name) && Math.abs(r[at.rot]!) < 8 && Math.abs(this.rest.x[at.rot]!) < 20, gait = gaits.has(name)
    Object.assign(g, { x: p.x, vx: p.vx, f: p.f, size: p.st.size ?? 1, big: this.m.foot, drift, on: sole, gait, quick: gait || name === 'pivot' || !!p.act, still: standing.has(name) && this.age > 14, slack: c.plant ? standing.has(name) && this.age > 14 ? 4.2 : 8 : 16, pace: gait ? 0.3 : p.act ? this.pace : 0.42 })
    const a = this.crossed ? 1 : 0, set = (w: Want, x: Channel, y: Channel, q: Channel) => { w.x = r[at[x]]!; w.y = r[at[y]]!; w.a = r[at[q]]!; w.down = sole && w.y > -0.6 }
    set(this.wants[a]!, 'nx', 'ny', 'na'); set(this.wants[1 - a]!, 'fx', 'fy', 'fa')
  }
  /** Mass: speeding up tips the body forward, stopping tips it back past the feet, and it takes a moment to come to rest. */
  private weigh(p: Body, grounded: boolean): void {
    const c = this.cur, push = grounded && !p.stun ? clamp((p.vx - this.wasV) * p.f, -2.4, 2.4) : 0
    c.set(this.base)
    const lean = this.lean.step(push * 5.2), dip = this.dip.step(), nod = this.nod.step(-push * 2.2), arm = this.arm.step(), rear = this.rearArm.step()
    c[at.t] = c[at.t]! + lean; c[at.x] = c[at.x]! + lean * 0.24; c[at.y] = c[at.y]! + Math.max(-3, dip) + Math.abs(lean) * 0.1; c[at.h] = c[at.h]! + nod - lean * 0.45; c[at.c] = c[at.c]! + nod * 0.4
    c[at.ax] = c[at.ax]! + arm * 2.2; c[at.ay] = c[at.ay]! - arm * 0.5 + dip * 0.35
    c[at.bx] = c[at.bx]! + rear * 2.2; c[at.by] = c[at.by]! - rear * 0.5 + dip * 0.35
    this.open(c)
  }
  /** Seen from the front in the middle of a turn, shoulders and hips are as wide apart as they get. */
  private open(c: Float32Array): void {
    if (!this.turned) return
    const k = Math.sin(this.turned * Math.PI)
    c[at.sh] = c[at.sh]! + (-1.25 - c[at.sh]!) * k; c[at.pv] = c[at.pv]! + (-0.7 - c[at.pv]!) * k
  }
  /** Feet take their places in the world and the hips come down to whatever leg has to reach further. */
  private plant(p: Body): void {
    const c = this.cur, g = this.ground, size = g.size, feet = this.feet
    // The hip of the leading leg comes forward, whichever leg that is.
    this.hips += ((this.crossed ? -1.5 : 0) - this.hips) * 0.2; c[at.pv] = c[at.pv]! + this.hips
    feet.step(this.wants, g)
    let need = g.on ? feet.sink(c[at.x]!, c[at.y]!, c[at.pv]! * YAW, g) : 0
    if (need > 7) { const back = (feet.x(0) - feet.x(1)) * p.f < 0 ? 0 : 1; if (g.gait) feet.release(back, this.wants[back]!, g); need = 7 }
    this.drop = need > this.drop ? Math.min(need, this.drop + 1.8) : this.drop + (need - this.drop) * 0.3
    c[at.y] = c[at.y]! + this.drop
    c[at.nx] = (feet.x(0) - p.x) * p.f / size; c[at.ny] = feet.y(0) / size; c[at.fx] = (feet.x(1) - p.x) * p.f / size; c[at.fy] = feet.y(1) / size
    c[at.na] = feet.pitch(0); c[at.fa] = feet.pitch(1)
  }
  blend(a: number): Float32Array {
    for (let i = 0; i < N; i++) this.out[i] = this.prev[i]! + (this.cur[i]! - this.prev[i]!) * a
    // A whole turn that has just wrapped must not be played backwards.
    if (Math.abs(this.cur[at.rot]! - this.prev[at.rot]!) > 180) this.out[at.rot] = this.cur[at.rot]!
    return this.out
  }
}
