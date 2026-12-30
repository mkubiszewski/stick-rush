import { Container, Sprite } from 'pixi.js'
import type { SimState } from '../sim/types'
import { type Atlas, GEAR } from './atlas'
import type { Particles } from './particles'

const art: Record<string, string> = { bullet: 's-bullet', uzi: 's-bullet', pellet: 's-pellet', rail: 's-rail', rocket: 's-rocket', grenade: 's-grenade', hole: 's-hole', boomer: 's-boomer', chicken: 's-chicken', gust: 's-gust', frost: 's-frost', knife: 's-knife', flame: 's-flame' }
const spins: Record<string, number> = { grenade: 0.2, hole: 0.12, boomer: 0.55, chicken: 0.14, thrown: 0.4 }
const natural: Record<string, number> = { grenade: 8, hole: 12, chicken: 11, flame: 9, gust: 24, boomer: 13 }
interface Extra { ball?: { x: number; y: number; r: number; vx: number; score: number[] } | null; crown?: { x: number; y: number; owner: number } | null; bomb?: { owner: number; fuse: number } | null }

/** Projectiles, weapons on the ground and the round objects of party games, drawn from a small reused pool. */
export class Objects {
  readonly node = new Container()
  private readonly atlas: Atlas; private readonly bits: Particles; private readonly pool: Sprite[] = []; private n = 0; private time = 0; private roll = 0
  constructor(atlas: Atlas, bits: Particles) { this.atlas = atlas; this.bits = bits }
  private next(name: string): Sprite | null {
    const t = this.atlas.gear.textures[name]
    if (!t) return null
    let s = this.pool[this.n]
    if (!s) { s = new Sprite(); this.pool.push(s); this.node.addChild(s) }
    this.n++; s.visible = true; s.alpha = 1
    if (s.texture !== t) { s.texture = t; s.anchor.set(t.defaultAnchor!.x, t.defaultAnchor!.y) }
    return s
  }
  tick(s: SimState): void {
    this.time++
    const b = (s as SimState & Extra).ball; if (b) this.roll += b.vx / b.r
    for (const q of s.shots) {
      if (q.k === 'rocket' && this.time % 2 === 0) this.bits.spawn('puff' + this.time % 3, { x: q.x - q.vx, y: q.y, size: 0.24, grow: 2, life: 20, alpha: 0.6, tint: 0xd8ccd8 })
      else if (q.k === 'frost' && this.time % 3 === 0) this.bits.spawn('glow', { x: q.x, y: q.y, size: 0.18, life: 12, tint: 0xbfeaff, add: true })
    }
  }
  render(a: number, s: SimState & Extra): void {
    this.n = 0
    const back = 1 - a, t = this.time + a
    for (const it of s.items) {
      const w = this.next(it.k)
      if (!w) continue
      w.position.set(it.x, it.y - it.vy * back - 8 + Math.sin(t * 0.08 + it.x) * 2); w.rotation = -0.18; w.scale.set(1.15 / GEAR)
    }
    for (const q of s.shots as (SimState['shots'][number] & { age?: number; gun?: { k: string } })[]) {
      const thrown = q.k === 'thrown', w = this.next(thrown ? q.gun?.k ?? 'pistol' : art[q.k] ?? 's-bullet')
      if (!w) continue
      const spin = spins[q.k], age = (q.age ?? 0) + a
      w.position.set(q.x - q.vx * back, q.y - q.vy * back); w.rotation = spin ? age * spin * Math.sign(q.vx || 1) : Math.atan2(q.vy, q.vx)
      const k = natural[q.k] ? q.r / natural[q.k]! : 1; w.scale.set(k / GEAR, k / GEAR * (!spin && q.vx < 0 ? -1 : 1))
      if (q.k === 'flame') { w.rotation += Math.sin(age) * 0.4; w.alpha = Math.max(0.2, 1 - age / 26) }
    }
    if (s.ball) { const w = this.next('ball'); if (w) { w.position.set(s.ball.x, s.ball.y); w.rotation = this.roll; w.scale.set(s.ball.r / 24 / GEAR) } }
    if (s.crown) { const w = this.next('crown'), o = s.players.find((p) => p.id === s.crown!.owner); if (w) { w.position.set(o ? o.x : s.crown.x, o ? o.y - o.h - 24 : s.crown.y); w.rotation = Math.sin(t * 0.06) * 0.08; w.scale.set(1 / GEAR) } }
    if (s.bomb) { const w = this.next('bomb'), o = s.players.find((p) => p.id === s.bomb!.owner), hurry = Math.max(0, 1 - s.bomb.fuse / 840); if (w && o) { const k = (0.75 + Math.sin(t * (0.15 + hurry * 0.6)) * 0.08) / GEAR; w.position.set(o.x, o.y - o.h - 30); w.rotation = 0; w.scale.set(k); if (this.time % 3 === 0) this.bits.spawn('spark', { x: o.x + 7, y: o.y - o.h - 48, vx: Math.random() - 0.5, vy: -1.5, life: 9, size: 0.3, tint: 0xffc060, face: true, add: true }) } }
    for (let i = this.n; i < this.pool.length; i++) this.pool[i]!.visible = false
  }
}
