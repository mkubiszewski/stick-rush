import { Container, Sprite, type Texture } from 'pixi.js'
import { type Atlas, KIT } from './atlas'

interface Bit { s: Sprite; x: number; y: number; vx: number; vy: number; g: number; drag: number; spin: number; life: number; age: number; a0: number; k0: number; k1: number; face: boolean; floor: number; stretch: number; add: boolean }
export interface Spawn {
  x: number; y: number; vx?: number; vy?: number; g?: number; drag?: number; spin?: number; rot?: number; life?: number
  alpha?: number; size?: number; grow?: number; tint?: number; face?: boolean; floor?: number; stretch?: number; add?: boolean
}
const MAX = 360
/**
 * One pool, one atlas, two blend layers (normal and additive): every ink drop, dust puff and ember
 * is a recycled sprite, and grouping blend modes avoids breaking PixiJS batches between particles.
 */
export class Particles {
  readonly node = new Container()
  private readonly normal = new Container(); private readonly added = new Container()
  private readonly free: Bit[] = []; private readonly live: Bit[] = []
  private readonly atlas: Atlas
  /** Lowered on weak devices and by the "calm" setting. */
  density = 1
  /** Shared scratch object for hot VFX loops that want zero per-particle heap allocations. */
  readonly scratch: Spawn = { x: 0, y: 0 }
  constructor(atlas: Atlas) {
    this.atlas = atlas
    this.node.addChild(this.normal, this.added)
    for (let i = 0; i < MAX; i++) {
      const s = new Sprite(); s.visible = false; this.normal.addChild(s)
      this.free.push({ s, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 1, spin: 0, life: 0, age: 0, a0: 1, k0: 1, k1: 1, face: false, floor: 1e9, stretch: 1, add: false })
    }
  }
  spawn(name: string, o: Spawn): void {
    const b = this.free.pop() ?? this.live.shift()
    if (!b) return
    const t: Texture | undefined = this.atlas.kit.textures[name]
    if (!t) { this.free.push(b); return }
    const s = b.s, add = !!o.add
    if (b.add !== add) { b.add = add; s.blendMode = add ? 'add' : 'normal'; (add ? this.added : this.normal).addChild(s) }
    s.texture = t; s.anchor.set(t.defaultAnchor?.x ?? 0.5, t.defaultAnchor?.y ?? 0.5); s.visible = true
    s.tint = o.tint ?? 0xffffff; s.rotation = o.rot ?? 0
    b.x = o.x; b.y = o.y; b.vx = o.vx ?? 0; b.vy = o.vy ?? 0; b.g = o.g ?? 0; b.drag = o.drag ?? 1; b.spin = o.spin ?? 0
    b.life = o.life ?? 20; b.age = 0; b.a0 = o.alpha ?? 1; b.k0 = (o.size ?? 1) / KIT; b.k1 = b.k0 * (o.grow ?? 1); b.face = !!o.face; b.floor = o.floor ?? 1e9; b.stretch = o.stretch ?? 1
    this.live.push(b); this.place(b)
  }
  /** Zero-allocation batch emitter: reuses `scratch`, clears optional fields before calling `fill`. */
  burst(n: number, name: string | readonly string[], fill: (o: Spawn, i: number) => void): void {
    const m = Math.round(n * this.density), o = this.scratch
    for (let i = 0; i < m; i++) {
      o.vx = 0; o.vy = 0; o.g = 0; o.drag = 1; o.spin = 0; o.rot = 0; o.life = 20
      o.alpha = 1; o.size = 1; o.grow = 1; o.tint = 0xffffff; o.face = false; o.floor = 1e9; o.stretch = 1; o.add = false
      fill(o, i)
      this.spawn(typeof name === 'string' ? name : name[i % name.length]!, o)
    }
  }
  many(n: number, name: string | string[], make: (i: number) => Spawn): void {
    const m = Math.round(n * this.density)
    for (let i = 0; i < m; i++) this.spawn(typeof name === 'string' ? name : name[i % name.length]!, make(i))
  }
  private place(b: Bit): void {
    const t = b.age / b.life, k = b.k0 + (b.k1 - b.k0) * (1 - (1 - t) ** 2)
    b.s.position.set(b.x, b.y); b.s.scale.set(k * b.stretch, k); b.s.alpha = b.a0 * (t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4)
    if (b.face) b.s.rotation = Math.atan2(b.vy, b.vx)
  }
  /** dt is in ticks, so 120 Hz and 60 Hz screens show the same motion. */
  update(dt: number): void {
    let n = 0
    for (let i = 0; i < this.live.length; i++) {
      const b = this.live[i]!
      b.age += dt
      if (b.age >= b.life) { b.s.visible = false; this.free.push(b); continue }
      const d = b.drag === 1 ? 1 : b.drag ** dt
      b.vx *= d; b.vy = b.vy * d + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.s.rotation += b.spin * dt
      if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.34; b.vx *= 0.6; b.spin *= 0.4 }
      this.place(b); this.live[n++] = b
    }
    this.live.length = n
  }
  clear(): void { for (const b of this.live) { b.s.visible = false; this.free.push(b) } this.live.length = 0 }
  get count(): number { return this.live.length }
}
