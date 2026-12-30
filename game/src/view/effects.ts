import type { FxEvent, SimState } from '../sim/types'
import type { FighterView, Ground } from './fighter'
import type { Particles } from './particles'

const R = (a = 1): number => (Math.random() - 0.5) * 2 * a
interface Shaken { hit(power: number, dx?: number, dy?: number): void; look?(x: number, ticks: number): void }
type Look = (e: FxEvent, s: SimState) => void

/** What each event of the rules looks like. The size of an effect follows the size of the blow, never the other way round. */
export class Effects {
  private readonly bits: Particles; private readonly cam: Shaken; private readonly stage: Ground; private readonly views: Map<number, FighterView>
  constructor(bits: Particles, cam: Shaken, stage: Ground, views: Map<number, FighterView>) { this.bits = bits; this.cam = cam; this.stage = stage; this.views = views }
  show(e: FxEvent, s: SimState): void { this.table[e.t]?.(e, s) }

  private dust(x: number, y: number, n: number, power: number, dir = 0): void {
    this.bits.many(n, ['puff0', 'puff1', 'puff2'], (i) => { const side = i % 2 ? 1 : -1; return { x: x + side * 6, y: y - 3, vx: side * power * (0.5 + Math.random() * 0.5) + dir * power * 0.5, vy: -Math.random() * power * 0.35, drag: 0.88, size: 0.16 + power * 0.035, grow: 2.1, alpha: 0.75, life: 17 + power * 2, spin: R(0.03), rot: R(3), tint: this.stage.theme.dust } })
  }
  private sparks(x: number, y: number, n: number, power: number, tint: number, dir = 0): void {
    this.bits.many(n, 'spark', () => { const a = Math.random() * 6.283, v = power * (0.4 + Math.random() * 0.8); return { x, y, vx: Math.cos(a) * v + dir * power * 0.6, vy: Math.sin(a) * v - power * 0.15, g: 0.18, drag: 0.9, life: 10 + power, size: 0.55 + power * 0.06, tint, face: true, add: true } })
  }
  private flash(x: number, y: number, size: number, tint = 0xffffff, life = 7): void {
    this.bits.spawn('hit' + (Math.random() * 3 | 0), { x, y, size, grow: 1.35, life, rot: Math.random() * 6, tint })
    this.bits.spawn('glow', { x, y, size: size * 2.6, grow: 1.2, life: life + (life < 5 ? 2 : 5), alpha: 0.5, tint: this.stage.theme.glow, add: true })
  }
  private lines(x: number, y: number, dir: number, n: number, tint = 0xffffff): void {
    this.bits.many(n, 'streak', () => ({ x: x - dir * 20, y: y + R(26), vx: dir * (7 + Math.random() * 8), vy: R(0.6), drag: 0.86, life: 12, size: 0.5 + Math.random() * 0.6, tint, alpha: 0.8 }))
  }
  private hit(e: FxEvent): void {
    const n = e.n ?? 5, big = !!e.big, dir = e.d ?? 0, k = Math.min(1, n / 22), v = this.views.get(e.a ?? -1)
    v?.hurt(0.14 + k * 0.36)
    this.flash(e.x, e.y, big ? 0.32 + k * 0.62 : 0.24 + k * 0.4, big ? 0xfff0c0 : 0xffffff, big ? 9 : 3)
    this.sparks(e.x, e.y, 5 + k * 13, 4 + k * 8, big ? 0xffb454 : 0xffe6b0, dir)
    if (big) { this.lines(e.x, e.y, dir || 1, 5); this.dust(e.x, this.stage.under(e.x, e.y), 4, 4, dir) }
    this.cam.hit(1.2 + k * 8 + (big ? 2 : 0), dir * 0.7, 0); if (big) this.cam.look?.(e.x, 26)
  }
  private ground(e: FxEvent, power: number): void {
    const y = this.stage.under(e.x, e.y - 6), g = y < 900 ? y : e.y
    this.bits.spawn('crack', { x: e.x, y: g + 3, size: 0.7 + power * 0.05, life: 90, alpha: 0.85 })
    this.dust(e.x, g, 8, power * 0.7)
    this.bits.many(10, ['stone0', 'shard1'], () => ({ x: e.x + R(26), y: g - 4, vx: R(power * 0.6), vy: -3 - Math.random() * power * 0.7, g: 0.5, spin: R(0.3), life: 44, size: 0.35 + Math.random() * 0.6, floor: g - 2, tint: this.stage.theme.stone }))
    this.cam.hit(power, 0, 1)
  }
  private parry(e: FxEvent): void {
    this.flash(e.x, e.y, 0.95, 0xd8f4ff, 11); this.sparks(e.x, e.y, 18, 10, 0x9fe4ff)
    for (const k of [0, 1]) this.bits.spawn('arc', { x: e.x, y: e.y, size: 0.5, grow: 2.1, rot: k * Math.PI, life: 13, tint: 0xbfeaff, alpha: 0.85, add: true })
    this.cam.hit(6)
  }
  private boom(e: FxEvent): void {
    const r = (e.r ?? 90) / 90
    this.flash(e.x, e.y, 1.3 * r, 0xffe2a0, 12); this.sparks(e.x, e.y, 26, 14 * r, 0xffa040)
    this.bits.many(12, ['puff0', 'puff1', 'puff2'], () => { const a = Math.random() * 6.283, v = 2 + Math.random() * 6 * r; return { x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, drag: 0.88, size: 0.6 * r, grow: 2, life: 34, spin: R(0.04), tint: Math.random() < 0.4 ? 0xffb070 : 0x6a5a78, alpha: 0.9 } })
    this.cam.hit(9 * r)
  }
  private fury(e: FxEvent): void {
    const v = this.views.get(e.a ?? -1); v?.hurt(1)
    this.bits.spawn('glow', { x: e.x, y: e.y, size: 4.5, grow: 1.8, life: 26, tint: v?.color ?? 0xffa040, add: true })
    this.bits.many(22, 'streak', () => { const a = Math.random() * 6.283; return { x: e.x + Math.cos(a) * 90, y: e.y + Math.sin(a) * 90, vx: Math.cos(a) * -7, vy: Math.sin(a) * -7, life: 14, size: 0.6, tint: 0xffd890, add: true, face: true } })
    this.cam.hit(8)
  }
  private ko(e: FxEvent): void {
    // Out of the arena: the drop answers from below.
    if (e.y > 690) this.bits.many(12, 'streak', () => ({ x: Math.max(20, Math.min(1260, e.x)) + R(30), y: 716, vy: -9 - Math.random() * 8, vx: R(2), drag: 0.92, life: 20, size: 0.8, face: true }))
    this.flash(e.x, e.y, 1.7, 0xffe8b0, 20); this.sparks(e.x, e.y, 34, 17, 0xffc060)
    this.bits.many(14, 'streak', () => { const a = Math.random() * 6.283; return { x: e.x, y: e.y, vx: Math.cos(a) * 19, vy: Math.sin(a) * 19, drag: 0.88, life: 22, size: 1.2, face: true } })
    this.cam.hit(14)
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
    this.bits.many(n, 'streak', () => { const a = Math.random() * 6.283; return { x: e.x, y: e.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, drag: 0.86, life: 13, size: 0.4, tint, face: true } })
  }

  private readonly table: Record<string, Look> = {
    hit: (e) => this.hit(e),
    block: (e) => { this.flash(e.x, e.y, 0.3, 0xcfe0ff); this.sparks(e.x, e.y, 6, 5, 0xcfe0ff); this.cam.hit(1.5) },
    parry: (e) => this.parry(e), counter: (e) => this.parry(e), save: (e) => this.parry(e),
    clash: (e) => { this.flash(e.x, e.y, 1.1, 0xffffff, 12); this.sparks(e.x, e.y, 22, 12, 0xffe0a0); this.cam.hit(9) },
    knot: (e) => { this.cloth(e, 16); this.flash(e.x, e.y, 0.8); this.cam.hit(6) },
    grind: (e) => this.sparks(e.x, e.y, 2, 6, 0xffd890),
    jump: (e) => { if (e.n === 2) this.bits.spawn('puff1', { x: e.x, y: e.y, size: 0.24, grow: 2.2, life: 14, alpha: 0.7, tint: this.stage.theme.dust }); else this.dust(e.x, e.y, 4, 2.6) },
    land: (e) => this.dust(e.x, e.y, 4, 3),
    dash: (e, s) => { const p = s.players.find((q) => q.id === e.a), d = Math.sign(p?.vx ?? 1); if (p && p.ground >= 0) this.dust(e.x, e.y, 5, 3.4, -d); this.lines(e.x, e.y - 24, d, 3) },
    slam: (e) => this.ground(e, 11), bound: (e) => this.ground(e, 7), thud: (e) => { this.dust(e.x, this.stage.under(e.x, e.y), 5, 3.5); this.cam.hit(2.5, 0, 1) },
    splat: (e) => { this.flash(e.x, e.y, 0.9, 0xffe8c0, 10); this.dust(e.x, e.y, 8, 5); this.cam.hit(9, 1, 0) },
    boom: (e) => this.boom(e), burst: (e) => { this.boom({ ...e, r: 60 }) },
    fury: (e) => this.fury(e), comeback: (e) => this.fury(e), revive: (e) => this.fury(e),
    ko: (e, s) => { this.ko(e); if (e.b !== undefined && e.b !== e.a) this.sign(s.roster[e.b]?.wear?.[1] ?? 0, Math.max(60, Math.min(1e5, e.x)), Math.min(e.y, 560)) }, finish: (e) => this.ko(e), crush: (e) => this.ground(e, 12),
    whip: (e) => { this.cloth(e, 9); this.flash(e.x, e.y, 0.4); this.cam.hit(2.5) }, lash: (e) => this.cloth(e, 8), loop: (e) => this.cloth(e, 10), snag: (e) => this.cloth(e, 8), free: (e) => this.cloth(e, 14), grip: (e) => this.cloth(e, 8),
    hook: (e) => { this.sparks(e.x, e.y, 6, 4, 0xffe0a0); this.cloth(e, 5) },
    fling: (e) => { this.lines(e.x, e.y, 1, 4); this.lines(e.x, e.y, -1, 4); this.cam.hit(4) }, bowl: (e) => { this.flash(e.x, e.y, 0.8); this.cam.hit(6) },
    slip: (e) => this.lines(e.x, e.y, 1, 5, 0xbfeaff), flow: (e) => this.lines(e.x, e.y, 1, 3, 0xffe0b0), rush: (e) => this.lines(e.x, e.y, e.d ?? 1, 6),
    tech: (e) => { this.flash(e.x, e.y, 0.4, 0xbfeaff); this.dust(e.x, e.y + 18, 4, 3) },
    spring: (e) => this.dust(e.x, e.y, 5, 4), skip: (e) => this.dust(e.x, e.y, 3, 2.4), vault: (e) => this.dust(e.x, e.y, 3, 2.4),
    spark: (e) => this.sparks(e.x, e.y, 4, 5, 0xffe0a0), ping: (e) => this.sparks(e.x, e.y, 5, 6, 0xdfe8ff), thorn: (e) => this.sparks(e.x, e.y, 8, 6, 0x9fe08a),
    shot: (e) => { this.bits.spawn('glow', { x: e.x, y: e.y, size: 0.5, grow: 1.4, life: 4, tint: 0xffd890, add: true }); if (e.k === 'shotgun' || e.k === 'rocket' || e.k === 'rail') { this.dust(e.x, e.y, 3, 3); this.cam.hit(3) } },
    freeze: (e) => this.sparks(e.x, e.y, 14, 6, 0xbfeaff), hole: (e) => { this.bits.spawn('glow', { x: e.x, y: e.y, size: 3, grow: 0.2, life: 40, tint: 0x9a5cff, add: true }) },
    goal: (e) => this.ko(e), kick: (e) => { this.flash(e.x, e.y, 0.45); this.cam.hit(2) }, crown: (e) => this.sparks(e.x, e.y, 16, 6, 0xffd860), pick: (e) => this.sparks(e.x, e.y, 6, 4, 0xffe8b0),
    break: (e) => { this.flash(e.x, e.y, 0.9, 0x9fc4ff, 11); this.sparks(e.x, e.y, 18, 9, 0x9fc4ff); this.cam.hit(6) },
    pane: (e) => this.cam.hit(4, Math.sign(e.d ?? 0), 0), fall: (e) => { this.dust(e.x, e.y, 6, 4); this.cam.hit(3, 0, 1) },
  }
}
