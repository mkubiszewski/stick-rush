import type { FxEvent, SimState } from '../sim/types'
import type { FighterView, Ground } from './fighter'
import type { Particles } from './particles'

const R = (a = 1): number => (Math.random() - 0.5) * 2 * a
const PUFFS = ['puff0', 'puff1', 'puff2'] as const
const INKS = ['ink0', 'ink1', 'ink2'] as const
const STONES = ['stone0', 'shard1'] as const
const SUMI = 0x160e14, CRIMSON = 0x9c1e22, GOLD = 0xf4c25e, GOLD_HOT = 0xffe49c
interface Shaken { hit(power: number, dx?: number, dy?: number): void; look?(x: number, ticks: number, pull?: number): void }
type Look = (e: FxEvent, s: SimState) => void

/** What each event of the rules looks like: sumi-ink splatters, deck dust, fired-gold sparks and decisive finishers. */
export class Effects {
  private readonly bits: Particles; private readonly cam: Shaken; private readonly stage: Ground; private readonly views: Map<number, FighterView>
  /** Optional screen-space impact flash hook (disabled in calm mode by caller). */
  onVeil: (tint: number, alpha: number, ticks: number) => void = () => undefined
  constructor(bits: Particles, cam: Shaken, stage: Ground, views: Map<number, FighterView>) { this.bits = bits; this.cam = cam; this.stage = stage; this.views = views }
  show(e: FxEvent, s: SimState): void { this.table[e.t]?.(e, s) }

  /** Warm deck/ash dust kicked up by steps, landings, dashes and knockback heel skids. */
  private dust(x: number, y: number, n: number, power: number, dir = 0): void {
    const tint = this.stage.theme.dust
    this.bits.burst(n, PUFFS, (o, i) => {
      const side = i % 2 ? 1 : -1
      o.x = x + side * 8 + dir * 4; o.y = y - 3
      o.vx = side * power * (0.5 + Math.random() * 0.5) + dir * power * 0.58; o.vy = -0.25 - Math.random() * power * 0.28
      o.drag = 0.88; o.size = 0.14 + power * 0.028; o.stretch = 1.38; o.grow = 2.25; o.alpha = 0.62; o.life = 17 + power * 2; o.spin = R(0.025); o.rot = R(0.6); o.tint = tint
    })
  }
  /** Grounded knockback heel skid: kicks warm ash behind the sliding fighter. */
  skid(x: number, y: number, dir: number, power: number): void {
    const g = this.stage.under(x, y - 4)
    if (g > 900) return
    this.bits.burst(2, PUFFS, (o) => {
      o.x = x - dir * 8 + R(6); o.y = g - 2
      o.vx = -dir * (1.4 + power * 2.4) + R(0.6); o.vy = -0.3 - Math.random() * 0.7
      o.drag = 0.88; o.size = 0.13 + power * 0.1; o.stretch = 1.45; o.grow = 2.2; o.alpha = 0.54; o.life = 15 + power * 6; o.rot = R(0.4); o.tint = this.stage.theme.dust
    })
  }
  /** Directional sumi-ink splatters and calligraphy flecks erupting off contact. */
  private ink(x: number, y: number, n: number, power: number, dir = 0, accent = 0): void {
    const floor = this.stage.under(x, y - 6)
    this.bits.burst(n, INKS, (o, i) => {
      const spread = (Math.random() - 0.5) * (dir ? 1.42 : 6.283)
      const base = dir < 0 ? Math.PI : 0
      const a = dir ? base + spread : spread
      const v = power * (0.55 + Math.random() * 1.05)
      const streak = i % 3 === 1
      const lead = (10 + Math.random() * 24) * (dir ? 1 : 0.8)
      o.x = x + Math.cos(a) * lead; o.y = y + Math.sin(a) * lead
      o.vx = Math.cos(a) * v + dir * power * 0.42; o.vy = Math.sin(a) * v - 0.9 - Math.random() * power * 0.25
      o.g = 0.24; o.drag = 0.9; o.life = 17 + power * 1.5 + Math.random() * 9
      o.size = (streak ? 0.42 : 0.34) + Math.random() * (0.3 + power * 0.025)
      o.grow = streak ? 0.76 : 1.18; o.alpha = 0.94; o.rot = R(3); o.spin = streak ? 0 : R(0.14)
      o.face = streak; o.floor = floor < 900 ? floor - 2 : 1e9
      o.tint = accent && i % 4 === 0 ? accent : SUMI
    })
  }
  private sparks(x: number, y: number, n: number, power: number, tint: number, dir = 0): void {
    this.bits.burst(n, 'spark', (o) => {
      const a = Math.random() * 6.283, v = power * (0.48 + Math.random() * 0.86)
      o.x = x + Math.cos(a) * 8; o.y = y + Math.sin(a) * 8; o.vx = Math.cos(a) * v + dir * power * 0.62; o.vy = Math.sin(a) * v - power * 0.14
      o.g = 0.18; o.drag = 0.9; o.life = 10 + power; o.size = 0.48 + power * 0.055; o.tint = tint; o.face = true; o.add = true
    })
  }
  private flash(x: number, y: number, size: number, tint = 0xfff4d8, life = 6): void {
    this.bits.spawn('hit' + (Math.random() * 3 | 0), { x, y, size, grow: 1.26, life, rot: Math.random() * 6, tint })
    this.bits.spawn('glow', { x, y, size: size * 2.5, grow: 1.2, life: life + (life < 5 ? 2 : 4), alpha: 0.42, tint: this.stage.theme.glow, add: true })
  }
  private ring(x: number, y: number, size: number, grow: number, tint: number, life = 11, add = false, alpha = 0.88): void {
    this.bits.spawn('ringFx', { x, y, size, grow, life, rot: Math.random() * 6.283, tint, alpha, add })
  }
  private slash(x: number, y: number, dir: number, size: number, tint: number, life = 9, add = false, rot?: number): void {
    const angle = rot ?? (dir < 0 ? Math.PI - 0.24 + R(0.28) : -0.24 + R(0.28))
    this.bits.spawn('slash', { x: x + dir * 10, y, vx: dir * 2.2, size, grow: 1.28, life, rot: angle, tint, alpha: add ? 0.92 : 0.94, add })
  }
  private lines(x: number, y: number, dir: number, n: number, tint = 0xf6e6c2): void {
    this.bits.burst(n, 'streak', (o) => {
      o.x = x - dir * 14; o.y = y + R(26); o.vx = dir * (8 + Math.random() * 9); o.vy = R(0.6)
      o.drag = 0.86; o.life = 11; o.size = 0.45 + Math.random() * 0.55; o.tint = tint; o.alpha = 0.78
    })
  }
  private hit(e: FxEvent): void {
    const n = e.n ?? 5, big = !!e.big, dir = e.d || 1, w = e.w ?? (big ? 2 : 1), k = Math.min(1, n / 20)
    const armored = !!(e as FxEvent & { arm?: number }).arm
    const v = this.views.get(e.a ?? -1)
    if (!armored) v?.hurt(0.24 + k * 0.44 + (w >= 3 ? 0.12 : 0), 'hit')
    // Sumi-ink splatter & calligraphy slash frame the compact fired-gold impact core so every blow reads cleanly.
    if (w >= 2 || big) this.bits.spawn('ink0', { x: e.x + dir * 10, y: e.y, size: 0.72 + k * 0.42, grow: 1.5, life: 12, rot: Math.random() * 6, tint: SUMI, alpha: 0.88 })
    this.ink(e.x, e.y, w >= 3 ? 14 : big ? 10 : 4, w >= 3 ? 10.5 : big ? 7.6 : 4.8, dir, w >= 2 ? CRIMSON : 0)
    this.flash(e.x, e.y, w >= 3 ? 0.36 + k * 0.34 : big ? 0.25 + k * 0.28 : 0.16 + k * 0.2, armored ? GOLD : big ? GOLD_HOT : 0xfff6dc, w >= 3 ? 9 : big ? 7 : 4)
    this.sparks(e.x, e.y, w >= 3 ? 16 : 5 + Math.round(k * 10), 4.5 + k * 8.5, big ? GOLD : GOLD_HOT, dir)
    if (w >= 2 || big) {
      this.slash(e.x, e.y, dir, 0.88 + k * 0.42, SUMI, 10, false)
      this.slash(e.x + dir * 4, e.y, dir, 0.68 + k * 0.32, GOLD_HOT, 8, true)
      this.ring(e.x, e.y, 0.38, 2.3 + k * 0.7, SUMI, 11, false, 0.7)
      this.ring(e.x, e.y, 0.34, 2.4 + k * 0.8, GOLD, 10, true, 0.78)
      this.lines(e.x, e.y, dir, w >= 3 ? 7 : 5, GOLD_HOT)
      const g = this.stage.under(e.x, e.y)
      if (g < 900) this.dust(e.x, g, w >= 3 ? 6 : 4, 4 + k * 2, dir)
    }
    if (w >= 3) {
      this.ring(e.x, e.y, 0.48, 3.0, SUMI, 14, false, 0.82)
      this.onVeil(SUMI, 0.18, 4)
    }
    const camPow = w >= 3 ? 9.2 + k * 2.4 : big ? 6.0 + k * 3.2 : 1.4 + k * 3.2
    this.cam.hit(camPow, dir * (w >= 2 ? 0.85 : 0.55), w >= 3 ? -0.18 : 0)
    if (w >= 2 || big) this.cam.look?.(e.x, w >= 3 ? 34 : 26, w >= 3 ? 0.22 : 0.18)
  }
  private ground(e: FxEvent, power: number): void {
    const y = this.stage.under(e.x, e.y - 6), g = y < 900 ? y : e.y
    this.bits.spawn('crack', { x: e.x, y: g + 3, size: 0.7 + power * 0.05, life: 90, alpha: 0.88 })
    this.dust(e.x, g, 9, power * 0.72)
    this.ink(e.x, g - 6, 8, power * 0.72, 0)
    this.ring(e.x, g - 2, 0.36, 2.8, SUMI, 11, false, 0.65)
    this.bits.burst(10, STONES, (o) => {
      o.x = e.x + R(26); o.y = g - 4; o.vx = R(power * 0.6); o.vy = -3 - Math.random() * power * 0.7
      o.g = 0.5; o.spin = R(0.3); o.life = 44; o.size = 0.35 + Math.random() * 0.6; o.floor = g - 2; o.tint = this.stage.theme.stone
    })
    this.cam.hit(power, 0, 1)
  }
  private parry(e: FxEvent): void {
    // Enso sumi-ink & fired-gold shockwave: instantly readable without audio.
    this.ring(e.x, e.y, 0.44, 3.2, SUMI, 14, false, 0.9)
    this.ring(e.x, e.y, 0.38, 2.9, GOLD_HOT, 12, true, 0.94)
    this.flash(e.x, e.y, 0.52, GOLD_HOT, 10)
    this.sparks(e.x, e.y, 18, 10.5, GOLD)
    this.ink(e.x, e.y, 8, 7.2, 0)
    for (const k of [0, 1]) {
      this.bits.spawn('arc', { x: e.x, y: e.y, size: 0.46, grow: 2.1, rot: k * Math.PI, life: 12, tint: GOLD_HOT, alpha: 0.86, add: true })
      this.slash(e.x, e.y, k ? 1 : -1, 0.95, SUMI, 10, false, k * Math.PI + 0.35)
    }
    this.onVeil(GOLD, 0.12, 4)
    this.cam.hit(6.8)
    this.cam.look?.(e.x, 22, 0.2)
  }
  private boom(e: FxEvent): void {
    const r = (e.r ?? 90) / 90
    this.flash(e.x, e.y, 0.95 * r, 0xffe2a0, 12); this.sparks(e.x, e.y, 24, 14 * r, 0xffa040)
    this.ink(e.x, e.y, 11, 9.5 * r, 0, CRIMSON); this.ring(e.x, e.y, 0.46 * r, 3.2, GOLD, 13, true, 0.82)
    this.bits.burst(12, PUFFS, (o) => {
      const a = Math.random() * 6.283, v = 2 + Math.random() * 6 * r
      o.x = e.x; o.y = e.y; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v - 1; o.drag = 0.88
      o.size = 0.56 * r; o.grow = 2; o.life = 34; o.spin = R(0.04); o.tint = Math.random() < 0.4 ? 0xffb070 : 0x564652; o.alpha = 0.9
    })
    this.cam.hit(9 * r)
  }
  private fury(e: FxEvent): void {
    const v = this.views.get(e.a ?? -1); v?.hurt(0.85, 'parry')
    this.ring(e.x, e.y, 0.48, 3.6, SUMI, 16, false, 0.88)
    this.ring(e.x, e.y, 0.42, 3.3, GOLD_HOT, 14, true, 0.95)
    this.bits.spawn('glow', { x: e.x, y: e.y, size: 4.2, grow: 1.7, life: 24, tint: v?.color ?? GOLD, add: true })
    this.bits.burst(20, 'streak', (o) => {
      const a = Math.random() * 6.283
      o.x = e.x + Math.cos(a) * 90; o.y = e.y + Math.sin(a) * 90; o.vx = Math.cos(a) * -7; o.vy = Math.sin(a) * -7
      o.life = 14; o.size = 0.6; o.tint = GOLD_HOT; o.add = true; o.face = true
    })
    this.onVeil(GOLD, 0.14, 5)
    this.cam.hit(8)
  }
  private ko(e: FxEvent): void {
    const dir = e.d || 1
    // Out of the arena: the drop answers from below.
    if (e.y > 690) this.bits.burst(12, 'streak', (o) => {
      o.x = Math.max(20, Math.min(1260, e.x)) + R(30); o.y = 716; o.vy = -9 - Math.random() * 8; o.vx = R(2)
      o.drag = 0.92; o.life = 20; o.size = 0.8; o.tint = GOLD_HOT; o.face = true
    })
    // Characteristic Ink & Gold finisher: dramatic diagonal calligraphy slash + twin Enso rings + ink spray + ember burst.
    const cutAngle = dir >= 0 ? -0.34 : Math.PI + 0.34
    this.bits.spawn('slash', { x: e.x, y: e.y, size: 2.3, grow: 1.38, life: 20, rot: cutAngle, tint: SUMI, alpha: 0.96 })
    this.bits.spawn('slash', { x: e.x, y: e.y, size: 1.75, grow: 1.32, life: 16, rot: cutAngle, tint: GOLD_HOT, alpha: 0.94, add: true })
    this.ring(e.x, e.y, 0.56, 4.2, SUMI, 20, false, 0.92)
    this.ring(e.x, e.y, 0.46, 3.7, GOLD_HOT, 16, true, 0.95)
    this.flash(e.x, e.y, 0.9, GOLD_HOT, 16)
    this.ink(e.x, e.y, 22, 14.5, 0, CRIMSON)
    this.sparks(e.x, e.y, 28, 16, GOLD)
    this.bits.burst(14, 'streak', (o) => {
      const a = Math.random() * 6.283
      o.x = e.x; o.y = e.y; o.vx = Math.cos(a) * 18; o.vy = Math.sin(a) * 18; o.drag = 0.88; o.life = 20; o.size = 1.15; o.tint = GOLD_HOT; o.face = true
    })
    this.onVeil(SUMI, 0.26, 7)
    this.cam.hit(13, dir * 0.6, -0.2)
    this.cam.look?.(e.x, 46, 0.26)
  }
  /** The mark a player leaves on a knock-out, by its place in the wardrobe. */
  sign(k: number, x: number, y: number): void {
    const up = () => ({ x, y, vx: R(8), vy: -4 - Math.random() * 11, rot: R(3), spin: R(0.25) }), pick = (l: number[], i: number) => l[i % l.length]!
    if (k === 1) this.bits.many(24, 'coin', () => ({ ...up(), g: 0.42, life: 70, size: 0.5 + Math.random() * 0.4, floor: this.stage.under(x, y - 8) - 6 }))
    if (k === 2) this.bits.many(56, 'paper', (i) => ({ ...up(), g: 0.14, drag: 0.95, life: 95, size: 0.7 + Math.random() * 0.6, tint: pick([0xff5a3c, 0x43dcf0, 0xffd23f, 0xb48cff, 0x8dff9a], i) }))
    if (k === 3) this.bits.many(26, 'feather', () => ({ ...up(), vy: -2 - Math.random() * 6, g: 0.05, drag: 0.95, spin: R(0.07), life: 110, size: 0.6 + Math.random() * 0.5 }))
    if (k === 4) this.bits.many(24, 'star', (i) => { const a = i * Math.PI / 6, v = i < 12 ? 6 : 10; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.93, spin: 0.12, life: 52, size: i < 12 ? 0.9 : 0.55, grow: 0.5 } })
    if (k === 5) this.bits.many(18, ['puff0', 'puff1', 'puff2'], () => ({ x: x + R(20), y: y + R(24), vx: R(1.6), vy: -1 - Math.random() * 2.4, g: -0.05, drag: 0.97, life: 74, size: 0.5, grow: 1.9, alpha: 0.6, tint: 0xcfe6ff }))
    if (k === 6) for (let j = 0; j < 3; j++) { const u = x + (j - 1) * 130, v = y - 100 - (j % 2) * 70, tint = pick([0xff6a4c, 0xffd23f, 0x53e4f8], j); this.bits.spawn('glow', { x: u, y: v, size: 2.4, grow: 1.6, life: 22, tint, add: true }); this.bits.many(20, 'spark', (i) => ({ x: u, y: v, vx: Math.cos(i * 0.314) * 8, vy: Math.sin(i * 0.314) * 8, g: 0.09, drag: 0.95, life: 46, size: 1.3, tint, face: true, add: true })) }
  }
  private cloth(e: FxEvent, n: number): void {
    const tint = this.views.get(e.a ?? -1)?.color ?? 0xd8402c
    this.bits.burst(n, 'streak', (o) => {
      const a = Math.random() * 6.283
      o.x = e.x; o.y = e.y; o.vx = Math.cos(a) * 5; o.vy = Math.sin(a) * 5; o.drag = 0.86; o.life = 13; o.size = 0.4; o.tint = tint; o.face = true
    })
  }

  private readonly table: Record<string, Look> = {
    hit: (e) => this.hit(e),
    block: (e) => {
      this.ring(e.x, e.y, 0.28, 2.0, 0xdfe8f6, 8, true, 0.72)
      this.flash(e.x, e.y, 0.19, 0xe8ecf4, 5); this.sparks(e.x, e.y, 8, 5.5, 0xdfe8f6)
      this.bits.burst(3, 'ink1', (o) => {
        const a = Math.random() * 6.283, v = 3 + Math.random() * 3.5
        o.x = e.x; o.y = e.y; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v
        o.drag = 0.88; o.life = 11; o.size = 0.2; o.alpha = 0.75; o.face = true; o.tint = SUMI
      })
      const g = this.stage.under(e.x, e.y); if (g < 900) this.dust(e.x, g, 3, 2.8)
      this.cam.hit(1.8)
    },
    parry: (e) => this.parry(e), counter: (e) => this.parry(e), save: (e) => this.parry(e),
    clash: (e) => {
      this.ring(e.x, e.y, 0.42, 3.2, SUMI, 14, false, 0.88); this.ring(e.x, e.y, 0.36, 2.8, GOLD_HOT, 12, true, 0.92)
      this.flash(e.x, e.y, 0.62, 0xffffff, 11); this.sparks(e.x, e.y, 20, 12, GOLD); this.ink(e.x, e.y, 10, 8.5, 0)
      this.onVeil(GOLD, 0.12, 4); this.cam.hit(9)
    },
    knot: (e) => { this.cloth(e, 16); this.flash(e.x, e.y, 0.55); this.ink(e.x, e.y, 6, 6, 0); this.cam.hit(6) },
    grind: (e) => this.sparks(e.x, e.y, 2, 6, 0xffd890),
    jump: (e) => { if (e.n === 2) { this.bits.spawn('puff1', { x: e.x, y: e.y, size: 0.22, stretch: 1.4, grow: 2.2, life: 14, alpha: 0.65, tint: this.stage.theme.dust }); this.ring(e.x, e.y, 0.24, 2.0, 0xf2dfc0, 10, false, 0.48) } else this.dust(e.x, e.y, 4, 2.8) },
    land: (e) => this.dust(e.x, e.y, 5, 3.2),
    dash: (e, s) => { const p = s.players.find((q) => q.id === e.a), d = Math.sign(p?.vx ?? 1); if (p && p.ground >= 0) this.dust(e.x, e.y, 5, 3.6, -d); this.lines(e.x, e.y - 24, d, 4, 0xf4e3be); this.ink(e.x, e.y - 20, 3, 4.5, -d) },
    slam: (e) => this.ground(e, 11), bound: (e) => this.ground(e, 7), thud: (e) => { this.dust(e.x, this.stage.under(e.x, e.y), 5, 3.5); this.cam.hit(2.5, 0, 1) },
    splat: (e) => { this.flash(e.x, e.y, 0.55, GOLD_HOT, 10); this.dust(e.x, e.y, 8, 5); this.ink(e.x, e.y, 12, 8.8, -(e.d || 1), CRIMSON); this.ring(e.x, e.y, 0.36, 2.8, SUMI, 12, false, 0.8); this.cam.hit(9, e.d || 1, 0) },
    boom: (e) => this.boom(e), burst: (e) => { this.boom({ ...e, r: 60 }) },
    fury: (e) => this.fury(e), comeback: (e) => this.fury(e), revive: (e) => this.fury(e),
    ko: (e, s) => { this.ko(e); if (e.b !== undefined && e.b !== e.a) this.sign(s.roster[e.b]?.wear?.[1] ?? 0, Math.max(60, Math.min(1e5, e.x)), Math.min(e.y, 560)) }, finish: (e) => this.ko(e), crush: (e) => this.ground(e, 12),
    whip: (e) => { this.cloth(e, 9); this.flash(e.x, e.y, 0.32); this.cam.hit(2.5) }, lash: (e) => this.cloth(e, 8), loop: (e) => this.cloth(e, 10), snag: (e) => this.cloth(e, 8), free: (e) => this.cloth(e, 14), grip: (e) => this.cloth(e, 8),
    hook: (e) => { this.sparks(e.x, e.y, 6, 4, 0xffe0a0); this.cloth(e, 5) },
    fling: (e) => { this.lines(e.x, e.y, 1, 4); this.lines(e.x, e.y, -1, 4); this.cam.hit(4) }, bowl: (e) => { this.flash(e.x, e.y, 0.52); this.ink(e.x, e.y, 7, 6.5, 0); this.cam.hit(6) },
    slip: (e) => this.lines(e.x, e.y, 1, 5, 0xbfeaff), flow: (e) => this.lines(e.x, e.y, 1, 3, 0xffe0b0), rush: (e) => this.lines(e.x, e.y, e.d ?? 1, 6),
    tech: (e) => { this.flash(e.x, e.y, 0.3, GOLD_HOT); this.ring(e.x, e.y, 0.28, 2.2, GOLD, 10, true, 0.72); this.dust(e.x, e.y + 18, 4, 3) },
    spring: (e) => this.dust(e.x, e.y, 5, 4), skip: (e) => this.dust(e.x, e.y, 3, 2.4), vault: (e) => this.dust(e.x, e.y, 3, 2.4),
    spark: (e) => this.sparks(e.x, e.y, 4, 5, 0xffe0a0), ping: (e) => this.sparks(e.x, e.y, 5, 6, 0xdfe8ff), thorn: (e) => this.sparks(e.x, e.y, 8, 6, 0x9fe08a),
    shot: (e) => { this.bits.spawn('glow', { x: e.x, y: e.y, size: 0.5, grow: 1.4, life: 4, tint: 0xffd890, add: true }); if (e.k === 'shotgun' || e.k === 'rocket' || e.k === 'rail') { this.dust(e.x, e.y, 3, 3); this.cam.hit(3) } },
    freeze: (e) => this.sparks(e.x, e.y, 14, 6, 0xbfeaff), hole: (e) => { this.bits.spawn('glow', { x: e.x, y: e.y, size: 3, grow: 0.2, life: 40, tint: 0x9a5cff, add: true }) },
    goal: (e) => this.ko(e), kick: (e) => { this.flash(e.x, e.y, 0.35); this.cam.hit(2) }, crown: (e) => this.sparks(e.x, e.y, 16, 6, 0xffd860), pick: (e) => this.sparks(e.x, e.y, 6, 4, 0xffe8b0),
    break: (e) => { this.flash(e.x, e.y, 0.6, 0x9fc4ff, 11); this.sparks(e.x, e.y, 18, 9, 0x9fc4ff); this.cam.hit(6) },
    pane: (e) => this.cam.hit(4, Math.sign(e.d ?? 0), 0), fall: (e) => { this.dust(e.x, e.y, 6, 4); this.cam.hit(3, 0, 1) },
  }
}
