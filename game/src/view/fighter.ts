import { Container, Sprite, type Texture } from 'pixi.js'
import { Animator } from '../anim/animator'
import { type ClipName, clips } from '../anim/clips'
import { Cloth } from '../anim/cloth'
import { Figure, type FighterSheet } from '../anim/figure'
import { type Clip, type Mood, sample } from '../anim/pose'
import type { Skeleton } from '../anim/skeleton'
import { Spring } from '../anim/spring'
import type { Body, FxEvent, SimState } from '../sim/types'
import { type Atlas, GEAR, KIT, kit } from './atlas'
import type { Particles } from './particles'
import type { Ribbons } from './ribbon'
import type { Theme } from './themes'

/** What a body needs to know about the place it stands in. */
export interface Ground { readonly theme: Pick<Theme, 'ambient' | 'rim' | 'shadow' | 'wind' | 'dust' | 'glow' | 'stone' | 'ground'>; under(x: number, y: number): number; /** How far a moving floor went this tick. */ drift?(ride: number): number }

const TRAIL = 9
const guns = new Set(['pistol', 'uzi', 'shotgun', 'rail', 'rocket', 'grenade', 'hole', 'chicken', 'gust', 'frost', 'flame'])
/** Strikes that leave a sweep of colour, and how wide it is. Quick jabs stay crisp and tight. */
const sweeps: Record<string, number> = { jab2: 5.5, hook: 9.5, spin: 12, knee: 7.5, upper: 11, axe: 13, launch: 12, sweep: 11, flash: 13, drop: 11, back: 12, air: 7.5, air2: 8.5, slam: 14, katana: 16, hammer: 18 }
const heavySweeps = new Set(['hook', 'spin', 'upper', 'axe', 'launch', 'sweep', 'flash', 'drop', 'back', 'slam', 'katana', 'hammer'])
/** Trails won on the road: ribbon, colour of the crumbs, what they are and how they fall. The order is the order of the wardrobe. */
const styles: [number, number, string, number][] = [[0xf5d694, 0, 'spark', 0], [0xff7a2a, 0xffb050, 'spark', -0.06], [0x7fd8ff, 0xd8f6ff, 'spark', 0.05], [0xff9ccf, 0xffb6d8, 'leaf1', 0.04], [0xa594ff, 0xe6e0ff, 'spark', 0], [0xf0b420, 0xffe890, 'spark', 0.1], [0xffffff, 0xffffff, 'spark', 0.05], [0x3a1f5c, 0x4a3070, 'puff1', -0.05]]
const hue = (t: number): number => { const c = (k: number) => Math.round(150 + 105 * Math.cos(6.283 * (t + k))); return (c(0) << 16) | (c(0.33) << 8) | c(0.67) }
type Limb = 'armN' | 'armF' | 'legN' | 'legF'
type FlashTone = 'hit' | 'block' | 'parry' | 'armor'
const limbs: Limb[] = ['armN', 'armF', 'legN', 'legF']

const NONE: Animator['contacts'] = []
/** One fighter on screen: poses, cloth, scarf rope, weapon, shadow and the sweep behind a blow. */
export class FighterView {
  readonly node = new Container(); readonly shadow: Sprite
  readonly anim: Animator; readonly figure: Figure
  readonly color: number
  /** What the story shows on this face while the clip has nothing stronger to say. */
  feel: Mood | null = null
  private readonly weapon = new Sprite()
  private readonly cloths: { scarf?: Cloth; tail?: Cloth; band?: Cloth; sash?: Cloth }
  private readonly clothList: Cloth[] = []
  private readonly clothSlot: { scarf: Cloth | null; tail?: Cloth; band?: Cloth; sash?: Cloth } = { scarf: null }
  private readonly at = { x: 0, y: 0 }
  private x = 0; private y = 0; private px = 0; private py = 0
  private readonly skirt = new Spring(0.32, 0.45)
  private readonly squash = new Spring(0.46, 0.62)
  private flash = 0; private flashTone: FlashTone = 'hit'
  private hitDir = 1; private hitWeight = 1; private freezePhase = 0
  private swung = false; private hush = 0; private time = 0; private fresh = true
  private readonly tx: Record<Limb, Float32Array>; private readonly ty: Record<Limb, Float32Array>; private readonly speed: Record<Limb, number> = { armN: 0, armF: 0, legN: 0, legF: 0 }
  private lead: Limb = 'armN'; private hot = 0; private trailKey = ''
  private readonly atlas: Atlas; private gunKey = ''
  /** Trail of blows chosen by the player, see `styles`. */
  style = 0
  /** The move whose fist or foot cuts the air this tick, empty otherwise. */
  swing = ''
  /** Non-zero when a stunned fighter skids hard across the deck this tick. */
  skid = 0
  /** A memory of a run rather than a person. */
  pale = false
  p!: Body

  constructor(atlas: Atlas, private readonly id: string, art: { texture: Texture; sheet: FighterSheet }, moves: Record<string, (number | string)[]>) {
    this.atlas = atlas; this.anim = new Animator(id, moves); this.figure = new Figure(art.texture, art.sheet)
    this.color = parseInt(art.sheet.scarf.slice(1), 16)
    this.shadow = kit(atlas, 'shadow'); this.weapon.visible = false
    this.node.addChild(this.weapon, this.figure.mesh)
    this.cloths = { ...(art.sheet.dye ? {} : { scarf: id === 'scarf' ? new Cloth(67, 12, 0.23) : new Cloth(58, 12, 0.3), sash: new Cloth(15, 5) }), ...(art.sheet.frames.tail ? { tail: new Cloth(27, 8, 0.42, 0.86, 0.8, 0.86) } : {}), ...(art.sheet.frames.bandTail ? { band: new Cloth(14, 5) } : {}) }
    if (this.cloths.scarf) this.clothList.push(this.cloths.scarf)
    if (this.cloths.tail) { this.clothList.push(this.cloths.tail); this.clothSlot.tail = this.cloths.tail }
    if (this.cloths.band) { this.clothList.push(this.cloths.band); this.clothSlot.band = this.cloths.band }
    if (this.cloths.sash) { this.clothList.push(this.cloths.sash); this.clothSlot.sash = this.cloths.sash }
    const t = () => ({ armN: new Float32Array(TRAIL), armF: new Float32Array(TRAIL), legN: new Float32Array(TRAIL), legF: new Float32Array(TRAIL) })
    this.tx = t(); this.ty = t()
  }
  /** How dark the shadow is right under the feet. */
  private firm = 0.75
  light(stage: Ground): void {
    const t = stage.theme
    const rim = this.id === 'bull' && t.ground !== undefined ? t.rim.map((x) => x * 1.35) : t.rim
    this.figure.light(t.ambient, rim, t.shadow)
    this.shadow.tint = t.ground ?? 0xffffff; this.firm = t.ground === undefined ? 0.75 : 1
  }
  hurt(power: number, tone: FlashTone = 'hit'): void {
    if (power >= this.flash || tone === 'parry') this.flashTone = tone
    this.flash = Math.max(this.flash, power)
  }
  /** Feet that came down this tick. A landing speaks for itself, so the steps in it stay quiet. */
  get steps(): Animator['contacts'] { return this.hush ? NONE : this.anim.contacts }
  struck(push: number, power: number, weight = 1): void {
    const clamped = Math.min(1, power)
    this.anim.struck(push, clamped, this.p?.f ?? 1)
    this.hitDir = push || 1; this.hitWeight = Math.max(this.hitWeight, weight)
    // Visual compression along the impact axis gives heavy blows unmistakable weight without altering physics.
    this.squash.v += Math.min(0.16, 0.032 + clamped * 0.075 + (weight >= 3 ? 0.045 : weight === 2 ? 0.02 : 0))
    this.shake(push, clamped * (1 + (weight - 1) * 0.3))
  }
  /** Cloth and hair feel a blow as well. */
  whip(push: number, power: number): void { this.shake(push, power) }
  private shake(push: number, power: number): void {
    this.skirt.v += push * (this.p?.f ?? 1) * -0.14 * (1 + power)
    const kx = push * (2.4 + 6.2 * power), ky = -1.2 - 2.6 * power
    for (let i = 0; i < this.clothList.length; i++) this.clothList[i]!.kick(kx, ky)
  }
  /** Harm of a move in the rules, which is also how hard it pushes a guard. */
  weight(k: string): number { return (this.moves[k]?.[5] as number | undefined) ?? 6 }
  /** A guard that held. */
  blocked(push: number, harm: number): void {
    this.anim.held(push, harm); this.shake(push, harm / 34)
    this.squash.v += harm >= 9 ? 0.055 : 0.025
    this.hurt(harm >= 9 ? 0.34 : 0.2, 'block')
  }
  play(name: ClipName, ticks: number): void { this.anim.play(name, ticks) }

  tick(s: SimState, p: Body, stage: Ground): void {
    this.p = p; this.time++
    if (this.fresh || Math.hypot(p.x - this.x, p.y - this.y) > 220) { this.px = p.x; this.py = p.y; for (const k of limbs) this.tx[k].fill(0) } else { this.px = this.x; this.py = this.y }
    this.x = p.x; this.y = p.y
    const fell = !this.fresh && p.ground >= 0 && this.anim.aloft ? this.anim.aloft : 0
    if (fell) { this.hush = 4; this.cloths.scarf?.kick(0, Math.min(4.5, fell * 0.28)); this.squash.v += Math.min(0.06, fell * 0.004) } else if (this.hush) this.hush--
    this.anim.tick(s, p, p.ground >= 0 && p.ride >= 0 ? stage.drift?.(p.ride) ?? 0 : 0); this.cut(p)
    const decay = this.flashTone === 'hit' && this.flash > 0.35 ? 0.72 : 0.6
    this.flash *= decay; if (this.flash < 0.03) this.flash = 0
    if (!s.freeze) { this.squash.step(0); this.hitWeight = Math.max(1, this.hitWeight * 0.85) }
    this.skid = p.ground >= 0 && p.stun > 0 && Math.abs(p.vx) > 3.2 && this.time % 3 === 0 ? Math.sign(p.vx) * Math.min(1, Math.abs(p.vx) / 10) : 0
    const f = this.figure, size = p.st.size ?? 1
    f.skeleton.solve(this.anim.cur, f.wide); f.begin(p.x, p.y, p.f, size); f.turn = this.anim.facing(1)
    this.skirt.step(Math.max(-0.7, Math.min(0.7, -p.vx * p.f * 0.055 + (p.ground < 0 ? -p.vy * 0.02 * p.f : 0))))
    this.drape(stage, p)
    this.track(p)
    this.fresh = false
  }
  /** The air is cut when the limb is fastest, just before it arrives, not when the button is pressed. */
  private cut(p: Body): void {
    const a = p.act, w = a ? this.moves[a.k]?.[0] as number | undefined : undefined
    this.swing = ''
    if (!a || w === undefined || a.age < 2) this.swung = false
    if (a && w !== undefined && !this.swung && a.age >= Math.max(1, w - 4)) { this.swung = true; this.swing = a.k }
  }
  private drape(stage: Ground, p: Body): void {
    const wind = stage.theme.wind * 0.16, floor = stage.under(p.x, p.y - 4) - 1
    const c = this.cloths
    if (c.scarf) { this.figure.anchor('scarf', this.at); if (this.fresh) c.scarf.reset(this.at.x, this.at.y, -p.f); c.scarf.step(this.at.x, this.at.y, -p.f, 0.3, wind - p.vx * 0.02, floor) }
    if (c.tail) { this.figure.anchor('tail', this.at); if (this.fresh) c.tail.reset(this.at.x, this.at.y, -p.f); c.tail.step(this.at.x, this.at.y, -p.f, 0.3, wind - p.vx * 0.02, floor) }
    if (c.band) { this.figure.anchor('band', this.at); if (this.fresh) c.band.reset(this.at.x, this.at.y, -p.f); c.band.step(this.at.x, this.at.y, -p.f, 0.3, wind - p.vx * 0.02, floor) }
    if (c.sash) { this.figure.anchor('sash', this.at); if (this.fresh) c.sash.reset(this.at.x, this.at.y, -p.f); c.sash.step(this.at.x, this.at.y, 0.1 * p.f, 1, wind * 0.3, floor) }
  }
  /** Remembers where hands and feet have been; the fastest one during a strike owns the sweep. */
  private track(p: Body): void {
    const sk = this.figure.skeleton, a = p.act, key = a ? a.k : ''
    if (key !== this.trailKey) { this.trailKey = key; for (let i = 0; i < 4; i++) this.speed[limbs[i]!] = 0 }
    for (let i = 0; i < 4; i++) {
      const k = limbs[i]!, q = sk[k], x = this.figure.worldX(q[4]!), y = this.figure.worldY(q[5]!), X = this.tx[k], Y = this.ty[k]
      if (X[TRAIL - 1] === 0) { X.fill(x); Y.fill(y) }
      this.speed[k] = Math.max(this.speed[k] * 0.9, Math.hypot(x - X[TRAIL - 1]! - p.vx, y - Y[TRAIL - 1]! - p.vy))
      X.copyWithin(0, 1); Y.copyWithin(0, 1); X[TRAIL - 1] = x; Y[TRAIL - 1] = y
    }
    const m = a && sweeps[a.k] ? this.active(a.k, a.age) : false
    if (m) {
      this.hot = Math.min(1, this.hot + 0.55)
      let best: Limb = 'armN', top = this.speed.armN
      for (let i = 1; i < 4; i++) { const k = limbs[i]!; if (this.speed[k] > top) { top = this.speed[k]; best = k } }
      this.lead = best
    } else this.hot *= 0.72
  }
  private moves: Record<string, (number | string)[]> = {}
  setMoves(m: Record<string, (number | string)[]>): void { this.moves = m }
  private active(k: string, age: number): boolean { const m = this.moves[k]; return !!m && age >= (m[0] as number) - 3 && age <= (m[1] as number) + 2 }

  render(a: number, s: SimState, stage: Ground, ribbons: Ribbons, others: Map<number, FighterView>, slide?: readonly [number, number], dt = 1): void {
    const p = this.p, f = this.figure, sk = f.skeleton, size = p.st.size ?? 1
    const hold = s.freeze > 0 && s.phase === 'fight', b = a
    if (hold) this.freezePhase += Math.max(0.25, dt)
    else this.freezePhase = 0
    // During hitstop the struck body trembles sharply along the blow axis while the attacker presses into contact.
    let joltX = 0, joltY = 0
    if (hold && p.stun) {
      const amp = Math.min(4.8, s.freeze * 0.36 + this.hitWeight * 0.75)
      joltX = Math.sin(this.freezePhase * 3.1) * amp * this.hitDir
      if (this.hitWeight >= 2) joltY = Math.cos(this.freezePhase * 4.3) * amp * 0.28
    } else if (hold && p.act?.hit) {
      joltX = p.f * Math.min(1.8, s.freeze * 0.16)
    }
    const x = this.px + (this.x - this.px) * b + joltX + (slide?.[0] ?? 0), y = this.py + (this.y - this.py) * b + joltY + (slide?.[1] ?? 0)
    const sq = Math.max(-0.08, Math.min(0.11, this.squash.x))
    f.mesh.pivot.set(x, y); f.mesh.position.set(x, y); f.mesh.scale.set(1 - sq * 0.72, 1 + sq * 0.5)
    sk.solve(this.anim.blend(b), f.wide); f.begin(x, y, p.f, size)
    for (let i = 0; i < this.clothList.length; i++) this.clothList[i]!.blend(b)
    f.turn = this.anim.facing(b)
    const m = this.anim.marks, out = this.rope(s, p, others, a)
    const mood = this.feel && (m.mood === 'calm' || m.mood === 'smile') ? this.feel : m.mood
    this.clothSlot.scarf = out ? null : this.cloths.scarf ?? null
    f.draw(this.anim.blink < 0 && (mood === 'calm' || mood === 'smile') ? 'blink' : mood, m.a, m.b, this.clothSlot, Math.max(-0.95, Math.min(0.95, this.skirt.x)))
    f.end()
    this.colour(s, p)
    if (this.hot > 0.05 && this.trailKey) {
      const w = (sweeps[this.trailKey] ?? 6) * size * (this.style ? 1.45 : 1), tx = this.tx[this.lead], ty = this.ty[this.lead]
      // Dual-layer calligraphy smear: deep sumi-ink outer stroke under a warm fired-gold (or wardrobe) core.
      if (!this.style) {
        const heavy = heavySweeps.has(this.trailKey)
        ribbons.add(tx, ty, TRAIL, w * (heavy ? 1.45 : 1.18), 0x160e14, this.hot * (heavy ? 0.62 : 0.44))
        ribbons.add(tx, ty, TRAIL, w * (heavy ? 0.78 : 0.68), heavy ? 0xf6cf7c : 0xf4e3be, this.hot * (heavy ? 0.78 : 0.56))
      } else {
        ribbons.add(tx, ty, TRAIL, w * 1.15, 0x160e14, this.hot * 0.36)
        ribbons.add(tx, ty, TRAIL, w, this.dye(), this.hot * 0.95)
      }
    }
    if (p.dash || Math.abs(p.vx) > 10.5) {
      ribbons.add(this.tx.armF, this.ty.armF, TRAIL, 14 * size, 0x160e14, 0.24)
      ribbons.add(this.tx.armF, this.ty.armF, TRAIL, 9 * size, this.color, 0.38)
    }
    this.arm(p, x, y)
    const g = stage.under(x, y - 6), d = g - y
    this.shadow.visible = g < 900 && d < 420
    if (this.shadow.visible) { const k = Math.max(0.35, 1 - d / 460); this.shadow.position.set(x, g + 1); this.shadow.scale.set(k * 0.95 * size * f.wide / KIT, k * 0.8 / KIT); this.shadow.alpha = k * this.firm }
  }
  /** Draws the scarf when it is a tool. Returns true while it is not hanging from the neck. */
  private rope(s: SimState, p: Body, others: Map<number, FighterView>, a: number): boolean {
    const q = p.act as (Body['act'] & { tip?: [number, number]; back?: number }) | null, f = this.figure, j = f.skeleton.armN
    const hx = f.worldX(j[4]!), hy = f.worldY(j[5]!), t = this.time + a
    const chest = (id: number): [number, number] | null => { const o = others.get(id); return o?.p ? [o.px + (o.x - o.px) * a, o.py + (o.y - o.py) * a - o.p.h * 0.62] : null }
    if (q?.k === 'scarf' && q.tip) { f.rope(hx, hy, q.tip[0], q.tip[1], q.back ? 9 : 4, t); return true }
    if (q?.k === 'swing' && q.at) { f.rope(hx, hy, q.at[0], q.at[1], 0.6, t); return true }
    if ((q?.k === 'leash' || q?.k === 'whirl') && q.to !== undefined) { const c = chest(q.to); if (c) { f.rope(hx, hy, c[0], c[1], q.k === 'whirl' ? 1 : 3, t); return true } }
    if (p.tied > 0 && p.tie >= 0) { const c = chest(p.tie); if (c) { f.rope(hx, hy, c[0], c[1], 1.5, t); return true } }
    void s
    return false
  }
  private dye(): number { return this.style === 6 ? hue(this.time * 0.05) : styles[this.style]![0] }
  /** Sparks, petals or snow shed by the limb that strikes. */
  shine(bits: Particles): void {
    if (this.hot < 0.4 || this.time % 2) return
    const [, tint, name, g] = styles[this.style] ?? styles[1]!, x = this.tx[this.lead][TRAIL - 1]!, y = this.ty[this.lead][TRAIL - 1]!, r = Math.random
    bits.spawn(name, { x: x + (r() - 0.5) * 8, y: y + (r() - 0.5) * 8, vx: (r() - 0.5) * 2.4, vy: (r() - 0.5) * 2 - g * 5, g, drag: 0.95, spin: (r() - 0.5) * 0.3, rot: r() * 6, life: 20 + r() * 14, size: name === 'leaf1' ? 0.5 : name === 'puff1' ? 0.2 : 0.6, tint: this.style === 6 ? hue(r()) : tint, add: name === 'spark' || name === 'glow' })
  }
  private colour(s: SimState, p: Body): void {
    if (this.pale) return this.figure.tint(0.62, 0.86, 1, 0.72, 0.42)
    const f = this.figure, alpha = p.dead && s.phase === 'fight' ? 0.55 : p.inv > 8 && !p.dash && s.phase === 'fight' ? 0.78 + 0.16 * Math.sin(this.time * 0.7) : 1
    if (this.flash) {
      if (this.flashTone === 'parry') f.tint(1, 0.86, 0.45, Math.min(0.65, this.flash), alpha)
      else if (this.flashTone === 'block') f.tint(0.92, 0.94, 1, Math.min(0.42, this.flash), alpha)
      else if (this.flashTone === 'armor') f.tint(0.96, 0.76, 0.38, Math.min(0.5, this.flash), alpha)
      else if (this.flash > 0.34) f.tint(1, 0.95, 0.82, Math.min(0.68, this.flash), alpha)
      else f.tint(0.94, 0.36, 0.22, this.flash * 0.85, alpha)
    }
    else if (p.frozen) f.tint(0.62, 0.86, 1, 0.55, alpha)
    else if (p.burn) f.tint(1, 0.42, 0.12, 0.24 + 0.1 * Math.sin(this.time * 0.8), alpha)
    else if (p.cold) f.tint(0.55, 0.78, 1, 0.26, alpha)
    else if (p.rage >= 100) f.tint(1, 0.62, 0.24, 0.12 + 0.08 * Math.sin(this.time * 0.25), alpha)
    else f.tint(1, 1, 1, 0, alpha)
  }
  private arm(p: Body, _x: number, _y: number): void {
    const g = p.gun?.k ?? '', w = this.weapon, f = this.figure
    w.visible = !!g && !p.down && !p.dead
    if (!w.visible) return
    if (g !== this.gunKey) { this.gunKey = g; const t = this.atlas.gear.textures[g]; if (!t) { w.visible = false; return } w.texture = t; w.anchor.set(t.defaultAnchor!.x, t.defaultAnchor!.y) }
    const j = f.skeleton.armN, size = (p.st.size ?? 1) / GEAR, gun = guns.has(g)
    const wrist = Math.atan2(j[5]! - j[3]!, (j[4]! - j[2]!) * p.f)
    const ang = gun ? p.aim : wrist - (g === 'boomer' ? 0 : 0.5 * p.f)
    w.position.set(f.worldX(j[4]!), f.worldY(j[5]!)); w.rotation = ang
    w.scale.set(size * (gun ? 1.05 : 0.95), size * (Math.abs(ang) > Math.PI / 2 ? -1 : 1) * (gun ? 1.05 : 0.95))
  }
  /** One drawing of a clip at the origin, for pictures of people who are part of the scenery. */
  pose(name: ClipName, t: number, mood?: Mood): void {
    const f = this.figure, a = this.anim, m = sample(clips[name] as Clip, t, a.out)
    f.mesh.pivot.set(0, 0); f.mesh.position.set(0, 0); f.mesh.scale.set(1, 1)
    f.skeleton.solve(a.out, f.wide); f.begin(0, 0, 1, 1)
    if (this.cloths.scarf) { f.anchor('scarf', this.at); this.cloths.scarf.reset(this.at.x, this.at.y, -1); this.cloths.scarf.blend(1) }
    if (this.cloths.tail) { f.anchor('tail', this.at); this.cloths.tail.reset(this.at.x, this.at.y, -1); this.cloths.tail.blend(1) }
    if (this.cloths.band) { f.anchor('band', this.at); this.cloths.band.reset(this.at.x, this.at.y, -1); this.cloths.band.blend(1) }
    if (this.cloths.sash) { f.anchor('sash', this.at); this.cloths.sash.reset(this.at.x, this.at.y, -1); this.cloths.sash.blend(1) }
    this.clothSlot.scarf = this.cloths.scarf ?? null
    f.draw(mood ?? m.mood, m.a, m.b, this.clothSlot, 0); f.end(); f.tint(1, 1, 1, 0, 1)
  }
  skeleton(): Skeleton { return this.figure.skeleton }
  destroy(): void { this.node.destroy({ children: true }); this.shadow.destroy() }
}

/** What an event of the rules does to the bodies in it: who gives way, whose arm is thrown back. Shared by the arena and the campaign. */
export function react(views: Map<number, FighterView>, e: FxEvent, s: SimState): void {
  const v = views.get(e.a ?? -1)
  if (e.t === 'hit') {
    const weight = e.w ?? (e.big ? 2 : 1)
    const power = Math.min(1.25, (e.n ?? 5) / 18 + (weight >= 3 ? 0.34 : weight === 2 ? 0.18 : 0))
    const armored = !!(e as FxEvent & { arm?: number }).arm
    if (armored) { v?.hurt(0.45, 'armor'); v?.whip(e.d || 1, 0.4) }
    else v?.struck(e.d || 1, power, weight)
    if (e.b !== e.a) {
      const attacker = views.get(e.b ?? -1)
      attacker?.anim.recoil(Math.min(1, power), false)
      if (weight >= 2) attacker?.whip(e.d || 1, 0.32 * weight)
    }
  } else if (e.t === 'block') {
    const by = s.players.find((p) => p.act?.hits?.includes(e.a ?? -1) && !p.act.hit), from = by && views.get(by.id)
    v?.blocked(by ? by.f : 0, from ? from.weight(by.act!.k) : 6); from?.anim.recoil(0.55, true)
  } else if (e.t === 'parry' || e.t === 'counter') {
    v?.play('parry', 14); v?.hurt(0.65, 'parry'); v?.whip(v.p?.f ?? 1, 0.7)
  } else if (e.t === 'fling' || e.t === 'reel') v?.play('reel', 12)
  else if (e.t === 'slam') { v?.play('slamLand', 16); v?.whip(0, 0.9) }
  else if (e.t === 'ko' || e.t === 'finish') { v?.struck(e.d || 1, 1.25, 3); v?.hurt(0.75, 'hit') }
}
