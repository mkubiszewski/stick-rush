import { Container, Sprite } from 'pixi.js'
import type { Simulation } from '../sim/adapter'
import type { ArenaMap, SimState, Solid } from '../sim/types'
import { type Ash, AshDeck } from './ash'
import { type Atlas, cut, KIT, kit } from './atlas'
import { Liquid } from './liquid'
import type { Particles } from './particles'
import { ashTheme, type Theme, themes } from './themes'

const S = 0, O = 1, B = 2, J = 3, I = 4, C = 5, X = 6, L = 7
const CRUMBLE_FULL = 38, REGROW = -46
interface Hanging { node: Container; x: number; y: number; len: number; a: number; v: number; prev: number; light: Sprite | null }
interface Piece { node: Container; whole: Sprite | null; hurt: Sprite | null; q: Solid; i: number; hp: number; x: number; y: number; px: number; py: number; moving: boolean; press: number }

/**
 * Builds an arena from the kit and keeps it in step with the rules.
 * One system answers for everything that can change: `blocks` in the rules decides collision, and the same number
 * decides the picture, the debris and (through `onChange`) the sound, so they cannot disagree.
 */
export class Stage {
  readonly back = new Container(); readonly front = new Container()
  theme: Theme = themes[0]!
  onChange: (what: 'creak' | 'break' | 'return', material: 'paper' | 'wood', x: number, y: number) => void = () => undefined
  private readonly atlas: Atlas; private readonly bits: Particles
  private pieces: Piece[] = []; private hanging: Hanging[] = []; private saws: Sprite[] = []; private liquids: Liquid[] = []; private flood: Liquid | null = null
  private cracks: Container[][] = [[], []]
  private map: ArenaMap | null = null; private time = 0; private airAt = 0; deck: AshDeck | null = null
  /** Nothing moves by itself: the calm setting. */
  still = false

  constructor(atlas: Atlas, bits: Particles) {
    this.atlas = atlas; this.bits = bits
    this.back.isRenderGroup = true
  }
  /** With `ash` the walled hall is drawn as the painted Dojo; without it, from the kit. The rules see no difference. */
  build(sim: Simulation, s: SimState, ash: Ash | null = null): void {
    const map = sim.arenas[s.map]!
    this.map = map; this.theme = ash ? ashTheme : themes[map.theme] ?? themes[0]!; this.deck?.destroy(); this.deck = null
    for (const c of [...this.back.removeChildren(), ...this.front.removeChildren()]) c.destroy({ children: true })
    this.pieces = []; this.hanging = []; this.saws = []; this.liquids = []; this.flood = null; this.cracks = [[], []]
    if (ash) this.painted(ash, map); else map.solids.forEach((q, i) => this.solid(q, i, s))
    for (const [x, y] of map.hooks) this.hook(x, y)
    for (const _ of map.saws ?? []) { const w = kit(this.atlas, 'saw'); this.saws.push(w); this.front.addChild(w) }
    if (map.arena && !ash) this.banners()
  }
  /** Floor and walls are read from the rules; the painting is laid on them. */
  private painted(ash: Ash, map: ArenaMap): void {
    const wide = map.w ?? 1280, floor = map.solids.find((q) => q[4] === S && q[2] > q[3])!, walls = map.solids.filter((q) => q[3] > q[2]), left = walls.find((q) => q[0] < wide / 2)!, right = walls.find((q) => q[0] > wide / 2)!
    const deck = this.deck = new AshDeck(ash, floor[1], left[0] + left[2], right[0])
    this.back.addChild(deck.node)
    for (const side of [0, 1]) for (let k = 0; k < 3; k++) {
      // Fire behind the split wood: a dark line alone would not be seen on it.
      const c = new Container(), line = kit(this.atlas, 'crack'), heat = kit(this.atlas, 'glow'), [x, y] = deck.mark(side, k)
      line.rotation = Math.PI / 2 + (k - 1) * 0.35; line.scale.set(0.5 / KIT); line.tint = 0x33201a; heat.tint = 0xff9440; heat.alpha = 0.85; heat.scale.set(0.42 / KIT, 0.62 / KIT); heat.blendMode = 'add'; c.addChild(heat, line); c.position.set((side ? right[0] : left[0] + left[2]) + x, floor[1] + y); c.visible = false; this.back.addChild(c); this.cracks[side]!.push(c)
    }
  }
  // ---------------------------------------------------------------- pieces
  private solid(q: Solid, i: number, s: SimState): void {
    const [x, y, w, h, t, move] = q
    if (t === L) { const l = new Liquid(x, y, w, Math.max(h, 760 - y)); this.liquids.push(l); this.front.addChild(l.mesh); return }
    const node = new Container(); let whole: Sprite | null = null, hurt: Sprite | null = null
    if (h > w && (x < -90 || y < -200)) { this.wall(q); return }
    if (t === S || t === I) this.block(node, w, t === S && y + h >= 700 ? 780 - y : h, t === I)
    else if (t === O) { this.eave(node, w); if (!move) this.support(x, y, w) }
    else if (t === J) { whole = kit(this.atlas, 'spring'); whole.scale.set(w / 80 / KIT, h / 22 / KIT) }
    else if (t === X) for (let k = 0; k < w; k += 40) { const m = kit(this.atlas, 'spike'), r = Math.min(40, w - k); m.position.x = k; m.scale.x = r / 40 / KIT; m.scale.y = Math.min(1, Math.max(h, 34) / 70) / KIT; node.addChild(m) }
    else if (t === B) [whole, hurt] = w <= 24 && h > 50 ? this.pane(w, h) : this.crate(w, h)
    else if (t === C) { whole = kit(this.atlas, 'crumble'); hurt = kit(this.atlas, 'crumbleHurt'); for (const p of [whole, hurt]) p.scale.set(w / 80 / KIT, h / 20 / KIT) }
    if (whole) node.addChild(whole)
    if (hurt) { hurt.visible = false; node.addChild(hurt) }
    const tint = t === O ? this.theme.roof : this.theme.stone
    for (const c of node.children) (c as Sprite).tint = tint
    node.position.set(x, y)
    ;(t === S || t === O || t === I || t === X ? this.back : this.front).addChild(node)
    if (move || t === B || t === C || t === J) this.pieces.push({ node, whole, hurt, q, i, hp: s.blocks[i] ?? 1, x, y, px: x, py: y, moving: !!move, press: 0 })
  }
  private pane(w: number, h: number): [Sprite, Sprite] {
    const a = kit(this.atlas, 'pane'), b = kit(this.atlas, 'paneHurt')
    for (const p of [a, b]) { p.scale.set(w / 14 / KIT, h / 69 / KIT); p.position.x = w / 2 }
    return [a, b]
  }
  private crate(w: number, h: number): [Sprite, Sprite] {
    const a = kit(this.atlas, 'crate'), b = kit(this.atlas, 'crate')
    for (const p of [a, b]) p.scale.set(w / 44 / KIT, h / 44 / KIT)
    return [a, b]
  }
  private tile(to: Container, name: string, x: number, y: number, w: number, h: number): void {
    const t = this.atlas.kit.textures[name]!, tw = t.frame.width / KIT, th = t.frame.height / KIT
    for (let b = 0; b < h; b += th) for (let a = 0; a < w; a += tw) {
      const s = new Sprite(cut(this.atlas, name, w - a, h - b)); s.scale.set(1.012 / KIT); s.position.set(x + a, y + b); to.addChild(s)
    }
  }
  private block(node: Container, w: number, h: number, ice: boolean): void {
    if (h > 18) this.tile(node, 'body0', 0, 12, w, h - 12)
    let k = 0
    for (let x = 0; x < w; k++) {
      const name = ice ? 'ice' : 'top' + k % 3, t = this.atlas.kit.textures[name]!, tw = t.frame.width / KIT
      const s = new Sprite(cut(this.atlas, name, w - x, ice ? Math.max(h + 1, 12) : Math.min(h + 1, 16))); s.scale.set(1.012 / KIT); s.position.set(x, -0.6); node.addChild(s); x += tw
    }
    if (h > 30 && !ice) for (const right of [0, 1]) for (let y = 0; y < h; y += 63) {
      const s = new Sprite(cut(this.atlas, 'side', 7, Math.min(64, h - y))); s.scale.set((right ? -1 : 1) / KIT, 1 / KIT); s.position.set(right ? w + 1 : -1, y - 0.6); node.addChild(s)
    }
  }
  private eave(node: Container, w: number): void {
    this.tile(node, 'eave', 0, -3.4, w, 21)
    for (const side of [0, 1]) { const c = kit(this.atlas, 'eaveCap'); c.position.set(side ? w : 0, 0); if (side) c.scale.x *= -1; node.addChild(c) }
  }
  /** A roof has to rest on something: posts down to the floor below, or ropes up when there is none. */
  private support(x: number, y: number, w: number): void {
    const cx = x + w / 2, floor = this.map!.solids.filter((q) => (q[4] === S || q[4] === I) && q[0] <= x + 20 && q[0] + q[2] >= x + w - 20 && q[1] > y).sort((a, b) => a[1] - b[1])[0]
    const node = new Container()
    for (const px of w > 110 ? [x + 22, x + w - 22] : [cx]) {
      if (floor) {
        for (let a = y + 14; a < floor[1]; a += 30) { const p = new Sprite(cut(this.atlas, 'strut', 12, Math.min(31, floor[1] - a))); p.anchor.x = 0.5; p.scale.set(1.1 / KIT, 1 / KIT); p.position.set(px, a); p.tint = 0x9a7f96; node.addChild(p) }
      } else this.rope(node, px, -60, y)
    }
    this.back.addChildAt(node, 0)
    // Something light hangs from every roof, so a fight passing by is visible in it.
    if (this.theme.id !== 'space') this.lantern(w > 150 ? x + 46 : cx, y + 15)
    if (w > 170) this.lantern(x + w - 46, y + 15)
  }
  private rope(to: Container, x: number, y0: number, y1: number): void {
    const r = new Sprite(cut(this.atlas, 'strut', 12, 28)); r.anchor.x = 0.5; r.scale.set(0.2 / KIT, (y1 - y0) / 28 / KIT); r.position.set(x, y0); r.tint = 0xd8b88c; to.addChild(r)
  }
  private hook(x: number, y: number): void {
    this.rope(this.back, x, -80, y - (this.deck ? 20 : 26))
    const s = kit(this.atlas, 'ring'); s.position.set(x, y); this.front.addChild(s)
    this.hanging.push({ node: s, x, y: y - 27, len: 27, a: 0, v: 0, prev: 0, light: null })
    s.pivot.y = -27 * KIT; s.position.y = y - 27
  }
  private lantern(x: number, y: number): void {
    const node = new Container(), l = kit(this.atlas, 'lantern'), g = kit(this.atlas, 'glow')
    l.anchor.set(0.5, 0.02); g.position.y = 20; g.scale.set(1.5 / KIT); g.tint = this.theme.glow; g.alpha = 0.34; g.blendMode = 'add'
    node.addChild(g, l); node.position.set(x, y); this.back.addChild(node)
    this.hanging.push({ node, x, y, len: 22, a: (x % 7) * 0.01, v: 0, prev: 0, light: g })
  }
  private banners(): void {
    for (const x of [270, 1010]) { const f = kit(this.atlas, 'flag'); f.anchor.set(0.5, 0.03); f.scale.set(1.5 / KIT); f.position.set(x, 150); this.back.addChildAt(f, 0); this.rope(this.back, x, -80, 152); this.hanging.push({ node: f, x, y: 150, len: 80, a: 0, v: 0, prev: 0, light: null }) }
  }
  /** Walls of the duel halls run far outside the picture; only what can be seen is built. */
  private wall(q: Solid): void {
    const wide = this.map!.w ?? 1280, node = new Container(), x0 = Math.max(-420, q[0]), x1 = Math.min(wide + 420, q[0] + q[2]), y0 = Math.max(-60, q[1]), y1 = Math.min(780, q[1] + q[3])
    if (q[2] > q[3]) { this.block(node, x1 - x0, y1 - y0, q[4] === I); node.position.set(x0, y0) }
    else {
      const left = q[0] < wide / 2
      for (let y = y0; y < y1; y += 95) for (let k = 0; k * 51 < x1 - x0; k++) {
        const s = new Sprite(cut(this.atlas, 'wall', 52, Math.min(96, y1 - y))); s.scale.set((left ? -1 : 1) / KIT, 1 / KIT); s.position.set(left ? x1 - k * 51 : x0 + k * 51, y); node.addChild(s)
      }
      const post = new Container()
      for (let y = y0; y < y1; y += 30) { const p = new Sprite(cut(this.atlas, 'strut', 12, Math.min(31, y1 - y))); p.anchor.x = 0.5; p.scale.set(1.6 / KIT, 1 / KIT); p.position.set(left ? x1 - 6 : x0 + 6, y); post.addChild(p) }
      node.addChild(post)
      for (let k = 0; k < 3; k++) { const c = kit(this.atlas, 'crack'); c.rotation = Math.PI / 2 + (k - 1) * 0.35; c.position.set(left ? x1 - 14 - k * 9 : x0 + 14 + k * 9, 470 + k * 44); c.visible = false; node.addChild(c); this.cracks[left ? 0 : 1]!.push(c) }
    }
    for (const c of node.children) if (c instanceof Sprite) c.tint = this.theme.stone
    this.back.addChild(node)
  }

  // ---------------------------------------------------------------- one tick
  tick(sim: Simulation, s: SimState): void {
    this.time++
    if (this.pieces.some((p) => p.moving)) for (const w of sim.solids(s)) for (const p of this.pieces) if (p.i === w.i && p.moving) { p.px = p.x; p.py = p.y; p.x = w.x; p.y = w.y }
    for (const p of this.pieces) this.change(p, s)
    for (const side of [0, 1]) for (const c of this.cracks[side]!) c.visible = (s.walls[side] ?? 2) < 2
    for (const h of this.hanging) this.sway(h, s)
    if (s.flood > 0 && !this.flood) { this.flood = new Liquid(-400, 735, 2080, 760); this.front.addChild(this.flood.mesh) }
    const list = sim.saws(s)
    this.saws.forEach((w, i) => { const q = list[i]; if (q) { w.position.set(q.x, q.y); w.scale.set(q.r / 50 / KIT); w.rotation += 0.32 } })
    this.deck?.tick(this.still, s.freeze ? 0.4 : 0)
    if (!this.still || this.theme.air !== 'cinder') this.air()
  }
  private change(p: Piece, s: SimState): void {
    const now = s.blocks[p.i] ?? 1, was = p.hp, [, , w, h, t] = p.q, cx = p.x + w / 2, cy = p.y + h / 2, paper = t === B && w <= 24 && h > 50
    if (now === was && t !== J) return
    p.hp = now
    if (t === J) { this.spring(p, s); return }
    const full = t === C ? CRUMBLE_FULL : 28
    if (now > 0) {
      const hurt = now < full
      if (hurt && was >= full) { this.onChange('creak', paper ? 'paper' : 'wood', cx, cy); this.chips(paper, cx, cy, h, 5) }
      if (was <= 0) { this.onChange('return', 'wood', cx, cy); p.node.alpha = 1 }
      p.node.visible = true
      if (p.whole && p.hurt) { p.whole.visible = !hurt || p.whole === p.hurt; p.hurt.visible = hurt }
      // A floor about to go says so: it shakes harder and dusts from its joints until the very tick it stops carrying.
      if (t === C && hurt) { const k = 1 - now / full; p.node.rotation = Math.sin(this.time * 1.9) * 0.012 * (1 + k * 2); if (this.time % 5 === 0) this.bits.spawn('puff' + this.time % 3, { x: p.x + Math.random() * w, y: p.y + h, vy: 0.6, size: 0.16, grow: 1.8, alpha: 0.5, life: 22, tint: this.theme.dust }) }
      if (t === B && hurt) p.node.rotation = 0
    } else if (was > 0) {
      p.node.visible = false; p.node.rotation = 0
      this.onChange('break', paper ? 'paper' : 'wood', cx, cy); this.chips(paper, cx, cy, h, 22, s)
    } else if (t === C && now > REGROW) {
      // Coming back: it rises into place, faint first, so nobody is surprised by a new floor.
      p.node.visible = true; p.node.alpha = 0.15 + 0.45 * (1 - now / REGROW); if (p.whole && p.hurt) { p.whole.visible = true; p.hurt.visible = false }
    }
  }
  private chips(paper: boolean, x: number, y: number, h: number, n: number, s?: SimState): void {
    // Debris leaves with whoever came through.
    const who = s?.players.reduce((a, p) => (Math.abs(p.x - x) + Math.abs(p.y - 30 - y) < Math.abs(a.x - x) + Math.abs(a.y - 30 - y) ? p : a)), push = who ? Math.max(-9, Math.min(9, who.vx)) : 0
    this.bits.many(n, paper ? ['shard0', 'shard1', 'shard0'] : ['shard1', 'shard1', 'stone0'], () => ({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * h, vx: push * (0.3 + Math.random() * 0.7) + (Math.random() - 0.5) * 5, vy: -Math.random() * 6 - 1, g: 0.42, drag: 0.985, spin: (Math.random() - 0.5) * 0.5, rot: Math.random() * 6, life: 46 + Math.random() * 30, size: 0.5 + Math.random() * 0.8, floor: this.under(x, y) }))
    if (n > 10) this.bits.many(5, ['puff0', 'puff1', 'puff2'], () => ({ x, y: y + (Math.random() - 0.5) * h, vx: push * 0.2 + (Math.random() - 0.5) * 2, vy: -Math.random(), drag: 0.92, size: 0.4, grow: 2, alpha: 0.7, life: 28, spin: 0.02, tint: this.theme.dust }))
  }
  private spring(p: Piece, s: SimState): void {
    if (s.fx.some((e) => e.t === 'spring' && s.tick - e.at < 1 && e.x > p.x - 20 && e.x < p.x + p.q[2] + 20)) p.press = 1
    p.press *= 0.86
    if (p.whole) { const k = 1 - 0.55 * p.press * Math.cos((1 - p.press) * 9); p.whole.scale.y = p.q[3] / 22 / KIT * k; p.whole.position.y = p.q[3] * (1 - k) }
  }
  private sway(h: Hanging, s: SimState): void {
    h.prev = h.a
    let push = (this.theme.wind * 0.0012) * (1 + Math.sin(this.time * 0.021 + h.x))
    for (const p of s.players) { const dx = p.x - h.x, dy = p.y - p.h / 2 - (h.y + h.len); if (Math.abs(dx) < 44 && Math.abs(dy) < 60) push -= p.vx * 0.0022 * (1 - Math.abs(dx) / 44) }
    for (const e of s.fx) if (s.tick === e.at && (e.t === 'slam' || e.t === 'boom' || e.t === 'ko')) push += (h.x > e.x ? -1 : 1) * 0.05 * Math.max(0, 1 - Math.abs(h.x - e.x) / 500)
    h.v = (h.v + push - Math.sin(h.a) * 0.011) * 0.982; h.a = Math.max(-1.2, Math.min(1.2, h.a + h.v))
  }
  private air(): void {
    if (--this.airAt > 0) return
    const t = this.theme; this.airAt = t.air === 'leaf' ? 13 : t.air === 'cinder' ? 34 : 9
    const x = Math.random() * 1500 - 60
    if (t.air === 'leaf') this.bits.spawn(Math.random() < 0.6 ? 'leaf0' : 'leaf1', { x: x + 120, y: -20, vx: t.wind * (1.6 + Math.random()), vy: 0.9 + Math.random() * 0.8, spin: 0.03 + Math.random() * 0.05, life: 460, size: 0.7 + Math.random() * 0.5, alpha: 0.9 })
    // Few, small and carried by the same wind as the cloth: they come from the fire at the back.
    else if (t.air === 'cinder') this.bits.spawn('spark', { x: x + 160, y: 420 + Math.random() * 230, vx: -0.9 - Math.random() * 1.1, vy: -0.35 - Math.random() * 0.7, life: 240 + Math.random() * 120, size: 0.34 + Math.random() * 0.22, tint: 0xff8a2e, face: true })
    else if (t.air === 'ember') this.bits.spawn('spark', { x, y: 740, vx: Math.random() - 0.5, vy: -1.4 - Math.random() * 1.6, life: 260, size: 0.34, tint: 0xffa04a, add: true, face: true })
    else this.bits.spawn('glow', { x, y: Math.random() * 620, vx: t.wind * 0.6, vy: (Math.random() - 0.6) * 0.35, life: 240, size: 0.07 + Math.random() * 0.07, tint: t.glow, alpha: 0.75, add: true })
  }
  drift(ride: number): number { for (const p of this.pieces) if (p.i === ride && p.moving) return p.x - p.px; return 0 }
  /** Top of the floor under a point, for shadows and debris. */
  under(x: number, y: number): number {
    let best = 1e9
    const m = this.map
    if (m) for (let i = 0; i < m.solids.length; i++) { const q = m.solids[i]!; if (q[4] !== L && x >= q[0] && x <= q[0] + q[2] && q[1] >= y - 14 && q[1] < best && !this.gone(i)) best = q[1] }
    return best
  }
  private gone(i: number): boolean { for (const p of this.pieces) if (p.i === i) return p.hp <= 0; return false }

  render(a: number, s: SimState): void {
    const t = (this.time + a) / 60
    for (const p of this.pieces) if (p.moving) p.node.position.set(p.px + (p.x - p.px) * a, p.py + (p.y - p.py) * a)
    for (const h of this.hanging) { h.node.rotation = h.prev + (h.a - h.prev) * a; if (h.light) h.light.alpha = 0.3 + Math.sin(t * 5 + h.x) * 0.03 }
    for (const l of this.liquids) l.update(t)
    this.flood?.update(t, 735 - s.flood)
  }
}
