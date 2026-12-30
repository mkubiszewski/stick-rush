import { Assets, Container, Mesh, MeshGeometry, Sprite, type Texture } from 'pixi.js'
import type { Camera } from './camera'
import { Drift, glow, Pane, ramp } from './soft'

/** Ink & Ash: the painted Dojo. Five layers measured on one drawing board; the board's contact line is the floor of the rules. */
export const parts = ['valley', 'temple', 'pine', 'banner', 'deck'] as const
type Part = (typeof parts)[number]
export interface Spot { id: Part; name: string; x: number; y: number; width: number; height: number }
export interface Board { artboard: [number, number]; contactY: number; layers: Spot[] }
export interface Ash { board: Board; at: Record<Part, Spot>; tex: Record<Part, Texture> }
/** World units in one pixel of the board: the usual frame of a fight then shows what the board shows. */
export const SCALE = 0.46, MIDDLE = 640
const hold = (x: number, room: number): number => Math.max(-room, Math.min(room, x))
/** Pictures are shared, the nets they hang on are not: those leave the graphics card with their owner. */
function discard(box: Container): void {
  for (const c of box.children) if (c instanceof Mesh) (c.geometry as MeshGeometry).destroy(true); else discard(c as Container)
}
const smooth = { autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear' } as const
const url = (name: string): string => `assets/${name}`

export async function loadAsh(): Promise<Ash> {
  const res = await fetch(url('ash.json'))
  if (!res.ok) throw new Error(`ash: ${res.status}`)
  const board = (await res.json()) as Board, at = {} as Ash['at'], tex = {} as Ash['tex']
  for (const l of board.layers) at[l.id] = l
  if (parts.some((p) => !at[p])) throw new Error('ash: a layer is missing')
  const all = await Promise.allSettled(parts.map((p) => Assets.load<Texture>({ src: url(at[p].name), data: smooth })))
  const bad = all.find((r) => r.status === 'rejected')
  if (bad) { await dropAsh(board); throw bad.reason }
  all.forEach((r, i) => { if (r.status === 'fulfilled') tex[parts[i]!] = r.value })
  return { board, at, tex }
}
export async function dropAsh(board: Board): Promise<void> { await Promise.allSettled(board.layers.map((l) => Assets.unload(url(l.name)))) }

// ---------------------------------------------------------------- what is far: drawn on the screen
/** The valley and the burning monastery. They cover any screen without stretching and slide less than the ground does. */
export class AshSky {
  readonly node = new Container()
  readonly valley: Pane; private readonly temple: Sprite; private readonly light: Sprite; private readonly mist = new Drift(0xf9dcc2, 0.5); private readonly at: Spot
  private time = 0
  constructor(ash: Ash) {
    this.at = ash.at.temple; this.valley = new Pane(ash.tex.valley); this.temple = new Sprite(ash.tex.temple)
    this.light = new Sprite(glow()); this.light.anchor.set(0.5); this.light.blendMode = 'add'; this.light.tint = 0xff7a1e
    this.node.addChild(this.valley.mesh, this.temple, this.light, this.mist.mesh)
  }
  /** `ground` is the line on the screen from which the boards hide everything: nothing is painted for nobody below it. */
  update(cam: Camera, w: number, h: number, dt: number, ground = h): void {
    if (cam.motion) this.time += dt / 60
    const v = cam.view, px = h / v.h, sc = Math.max(w / 1846, h / 852) * 1.084 * (1 + (400 / v.h - 1) * 0.035)
    const slide = (v.x - MIDDLE) * px, rise = (v.y - 510) * px
    const room = Math.min((1846 * sc - w) / 2, w * 0.04), x0 = w / 2 - 923 * sc + hold(v.sx * 0.05 - slide * 0.04, room)
    const y0 = Math.max(h - 852 * sc, Math.min(0, Math.max(h * 0.775 - 674 * sc, -45 * sc) - rise * 0.03 + v.sy * 0.05))
    const low = Math.max(1, Math.min(h, ground))
    this.valley.box(0, 0, w, low); this.valley.part(-x0 / (1846 * sc), (w - x0) / (1846 * sc), -y0 / (852 * sc), (low - y0) / (852 * sc))
    // The monastery keeps its place at the right edge of the picture, so a narrow screen does not lose its roofs.
    const z = Math.min(sc, w * 0.44 / this.at.width), right = w * 1.042 + hold(v.sx * 0.1 - slide * 0.09, w * 0.04)
    const tx = right - this.at.width * z, ty = h * 0.67 - 540 * z - rise * 0.06 + v.sy * 0.1
    this.temple.scale.set(z); this.temple.position.set(tx, ty)
    // Its fire breathes: light over the painted flames, never flames over flames.
    const t = this.time, beat = 0.5 + 0.28 * Math.sin(t * 2.3) + 0.22 * Math.sin(t * 5.1 + 1)
    this.light.position.set(tx + 455 * z, ty + 300 * z); this.light.scale.set(250 * z / 128, 150 * z / 128); this.light.alpha = 0.16 + 0.1 * beat
    this.drift(w, low, h, sc, slide)
  }
  private drift(w: number, low: number, h: number, sc: number, slide: number): void {
    const t = this.time
    const top = h * 0.42, tall = 300 * sc, tile = tall * 11, seen = Math.max(1, Math.min(tall, low - top))
    this.mist.box(0, top, w, seen)
    const from = (t * 6 + slide * 0.09) / tile, a = from - Math.floor(from)
    this.mist.part(a, a + w / tile, 0, seen / tall)
  }
  destroy(): void { discard(this.node); this.node.destroy({ children: true }) }
}

// ---------------------------------------------------------------- what stands: drawn in the world
interface Sway { i: number; x: number; y: number; w: number }
type Weight = (x: number, y: number) => number
/** Pieces of one texture, laid out on the board as a single mesh. Neighbours share their edge exactly, so nothing shows between them. */
class Sheet {
  readonly pos: number[] = []; readonly uv: number[] = []; readonly idx: number[] = []; readonly soft: Sway[] = []
  private readonly w: number; private readonly h: number
  constructor(at: Spot) { this.w = at.width; this.h = at.height }
  private dot(u: number, v: number, x: number, y: number): number { this.pos.push(x, y); this.uv.push(u / this.w, v / this.h); return this.pos.length / 2 - 1 }
  /** The part u0..u1 × v0..v1 of the picture with its left top at x, y. Turned over when u1 < u0. */
  piece(u0: number, u1: number, v0: number, v1: number, x: number, y: number, k = 1, tall = 1): this {
    const w = Math.abs(u1 - u0) * k, h = Math.abs(v1 - v0) * k * tall, a = this.dot(u0, v0, x, y), b = this.dot(u1, v0, x + w, y), c = this.dot(u1, v1, x + w, y + h), d = this.dot(u0, v1, x, y + h)
    this.idx.push(a, b, c, a, c, d); return this
  }
  /** The whole picture on a net: some cells left out, some corners free to move. */
  net(xs: number[], ys: number[], x: number, y: number, hole: (u: number, v: number) => boolean, weight: Weight): this {
    const first = this.pos.length / 2, n = xs.length
    for (const v of ys) for (const u of xs) { const i = this.dot(u, v, x + u, y + v), w = weight(u, v); if (w > 0) this.soft.push({ i, x: x + u, y: y + v, w }) }
    for (let r = 0; r + 1 < ys.length; r++) for (let c = 0; c + 1 < n; c++) {
      if (hole((xs[c]! + xs[c + 1]!) / 2, (ys[r]! + ys[r + 1]!) / 2)) continue
      const a = first + r * n + c; this.idx.push(a, a + 1, a + n + 1, a, a + n + 1, a + n)
    }
    return this
  }
  mesh(texture: Texture): Mesh {
    const geometry = new MeshGeometry({ positions: new Float32Array(this.pos), uvs: new Float32Array(this.uv), indices: new Uint32Array(this.idx) })
    geometry.batchMode = 'no-batch'
    return new Mesh({ geometry, texture })
  }
}
const span = (a: number, b: number, step: number): number[] => { const out: number[] = []; for (let x = a; x < b; x += step) out.push(x); return [...out, b] }
const within = (x: number, a: number, b: number): number => (x > a && x < b ? 1 : 0)
/** How freely each torn cloth moves: not at its rod, not at a pole beside it, not where it lies on a rail. */
const pineCloth: Weight = (x, y) => within(x, 90, 154) * within(y, 368, 505) * ((y - 368) / 122) ** 0.9 * (x > 140 ? 0.45 : 1) * (x < 116 && y > 440 ? 0.35 : 1) + within(x, 346, 388) * within(y, 590, 634) * (y - 590) / 60
const bannerCloth: Weight = (x, y) => within(x, 284, 418) * within(y, 84, 178) * ((y - 84) / 60) ** 0.9 * Math.min(1, (178 - y) / (x < 335 ? 8 : 34)) * (x > 404 ? 0.4 : 1) + within(x, 50, 92) * within(y, 242, 280) * (y - 242) / 60
/** The pale strips a cut left on both sides of the big post. */
const fringe = (x: number, y: number): boolean => (x > 241 && x < 246.5 || x > 289 && x < 294) && (y > 515 && y < 521 || y > 538 && y < 556 || y > 570 && y < 607 || y > 620 && y < 634)

/** The first post with the bank of rock behind it, as steps [from, to, top]; and the post alone. */
const bank = [[0, 34, 470], [34, 92, 452], [92, 104, 474], [104, 118, 492]] as const, cap = [[0, 22, 491], [22, 28, 500], [28, 118, 518]] as const
/** The big post and the broken end behind it, without the pale strips: [from, to, top, bottom]. */
const broken = [[241, 300, 465, 516], [241, 246, 521, 538], [241, 246, 556, 570], [241, 246, 607, 620], [241, 246, 634, 646], [246, 289, 516, 646], [289, 294, 521, 538], [289, 294, 556, 570], [289, 294, 634, 646], [294, 420, 516, 646]] as const

/** Glints painted on the boards, as [x, width] on the board; the light in them moves a little. */
const glints = [[372, 150], [880, 190], [1392, 160]] as const
/** The boards, the railings, the tree and the banner. Held by the camera of the world like everything one can touch. */
export class AshDeck {
  readonly node = new Container()
  private readonly cloth: { mesh: Mesh; pos: Float32Array; soft: Sway[]; push: number }[] = []; private readonly shine: Sprite[] = []
  /** Low mist between the railing and the fighters: it takes the ink out of what stands behind them. */
  private readonly haze = new Drift(0xf3d3b8, 0.62)
  private time = 0
  /** Height of the far edge of the boards in the world; from there down they are solid. */
  readonly back: number
  readonly planks: Mesh
  constructor(ash: Ash, floor: number, left: number, right: number) {
    const { board } = ash, n = this.node
    this.back = floor - (board.contactY - ash.at.deck.y) * SCALE
    n.scale.set(SCALE); n.pivot.set(board.artboard[0] / 2, board.contactY); n.position.set(MIDDLE, floor)
    const wall = (x: number): number => (x - MIDDLE) / SCALE + board.artboard[0] / 2
    this.haze.box(-1400, board.contactY - 214, 4700, 230); this.haze.slide(0, 4700 / 1280)
    this.planks = this.boards(ash)
    n.addChild(this.twin(ash), this.pine(ash), this.banner(ash), this.haze.mesh, this.planks, this.dusk(ash))
    for (const [x, w] of glints) { const s = new Sprite(glow()); s.anchor.set(0.5); s.position.set(x, 676); s.scale.set(w * 1.5 / 128, 44 / 128); s.tint = 0xff9a3c; s.blendMode = 'add'; s.alpha = 0; this.shine.push(s); n.addChild(s) }
    for (const x of [wall(left), wall(right)]) { n.addChild(this.post(ash, x, x < 923)) }
  }
  private keep(sheet: Sheet, mesh: Mesh, push: number): Mesh {
    this.cloth.push({ mesh, pos: mesh.geometry.getBuffer('aPosition').data as Float32Array, soft: sheet.soft, push }); return mesh
  }
  /** The tree was painted up to the edge of the board. A second stem, smaller and turned away, grows from behind that edge. */
  private twin(ash: Ash): Mesh {
    const k = 0.8, edge = 34, y = (v: number): number => 640 - (640 - v) * k + 24
    const s = new Sheet(ash.at.pine), x = (u: number): number => edge - u * k
    s.piece(685, 0, 0, 312, x(685), y(0), k).piece(82, 0, 312, 470, x(82), y(312), k)
    const m = s.mesh(ash.tex.pine); m.tint = 0xd9cdc6; return m
  }
  private pine(ash: Ash): Mesh {
    const { x, y, width: w, height: h } = ash.at.pine, s = new Sheet(ash.at.pine), foot = (v: number): number => y + v
    const right = ash.at.banner.x + ash.at.banner.width
    // The railing goes on past the edge, turned over at the post it was cut through, and ends in the same broken rail.
    this.rail(s, x, foot, -1, 31)
    // On the other side the banner was cut too: the same railing, now the right way round, closes it.
    this.rail(s, right + 92, foot, 1, 123, true); this.bank(s, right + 92, foot, -1, true)
    s.net([0, 84, 90, 100, 110, 120, 130, 141, 150, 156, 241, 246.5, 289, 294, 344, 354, 366, 378, 390, w], [0, 340, 366, 385, 405, 425, 445, 465, 485, 507, 515, 521, 538, 556, 570, 588, 600, 607, 620, 634, h], x, y, fringe, pineCloth)
    // Tufts from the far side of the crown hide where its near side was cut.
    s.piece(66, 130, 22, 83, x - 116, y + 88).piece(130, 250, 22, 96, x - 52, y + 88).piece(66, 200, 22, 92, x - 74, y + 128, 0.86).piece(540, 676, 180, 252, x - 60, y + 150, 0.8).piece(0, 42, 208, 262, x - 2, y + 208).piece(42, 0, 208, 262, x - 40, y + 208)
    return this.keep(s, s.mesh(ash.tex.pine), 1)
  }
  /** The bank of rock behind the first post, without the cloth that hangs in front of it. */
  private bank(s: Sheet, x: number, foot: (v: number) => number, way: number, bare = false): void {
    for (const [u0, u1, v] of bare ? cap : bank) this.lay(s, u0, u1, v, 646, x, foot(v), way)
    // The ember glowing in the rock was painted once and is seen once.
    if (way < 0) s.piece(104, 74, 577, 603, x - 71, foot(577))
  }
  /** `short` brings the big post closer, to where the mast of the wall stands before it: one post is seen there, not two. */
  private rail(s: Sheet, x: number, foot: (v: number) => number, way: number, short: number, bare = false): void {
    this.bank(s, x, foot, way, bare)
    if (short < 123) this.lay(s, 118, 241 - short, 518, 646, x, foot(518), way)
    for (const [u0, u1, v0, v1] of broken) this.lay(s, u0, u1, v0, v1, x - short * way, foot(v0), way)
  }
  /** A part of the railing at its own distance from the post at x, to the right of it or turned over to the left. */
  private lay(s: Sheet, u0: number, u1: number, v0: number, v1: number, x: number, y: number, way: number): void {
    if (way > 0) s.piece(u0, u1, v0, v1, x + u0, y); else s.piece(u1, u0, v0, v1, x - u1, y)
  }
  private banner(ash: Ash): Mesh {
    const { x, y, width: w, height: h } = ash.at.banner, s = new Sheet(ash.at.banner)
    s.net([0, 48, 60, 72, 84, 94, ...span(280, 420, 14), w], [0, 82, ...span(96, 166, 14), 174, 180, 240, 252, 264, 282, h], x, y, () => false, bannerCloth)
    return this.keep(s, s.mesh(ash.tex.banner), 1)
  }
  /** One board of planks fills the usual frame. Beyond it the unlit ends are turned over and over, on other supports, and all of it again below. */
  private boards(ash: Ash): Mesh {
    const { x, y, width: w, height: h } = ash.at.deck, s = new Sheet(ash.at.deck), lip = 118, low = 110
    const under = (u0: number, u1: number, at: number, from: number): void => { s.piece(u0, u1, from, h, at, y + from).piece(u0, u1, h, low, at, y + h, 1, 1.6) }
    s.piece(0, w, 0, lip, x, y); under(0, w, x, lip)
    for (let i = 0; i < 5; i++) {
      const turn = i % 2, l = x - 290 * (i + 1), r = x + w + (i ? 346 + 250 * (i - 1) : 0)
      if (turn) s.piece(0, 290, 0, lip, l, y); else s.piece(290, 0, 0, lip, l, y)
      if (!i) s.piece(w, 1500, 0, lip, r, y); else if (turn) s.piece(1500, 1750, 0, lip, r, y); else s.piece(1750, 1500, 0, lip, r, y)
      if (turn) under(1158, 868, l, lip); else under(868, 1158, l, lip)
    }
    for (let i = 0; i < 7; i++) if (i % 2) under(1480, 1680, x + w + 200 * i, lip); else under(1680, 1480, x + w + 200 * i, lip)
    return s.mesh(ash.tex.deck)
  }
  /** Under the boards the light ends, well before the picture does. */
  private dusk(ash: Ash): Container {
    const box = new Container(), y = ash.at.deck.y + 138, tall = 134, wide = 5200, x = 923 - wide / 2
    const a = new Sprite(ramp()); a.position.set(x, y); a.setSize(wide, tall); a.tint = 0x1c1214
    const b = new Sprite(ramp(true)); b.position.set(x, y + tall); b.setSize(wide, 2600); b.tint = 0x1c1214
    box.addChild(a, b); return box
  }
  /** What stops a fighter: a mast on the front of the boards, its inner face exactly where the rules have the wall. */
  private post(ash: Ash, x: number, left: boolean): Container {
    const box = new Container(), s = new Sheet(ash.at.banner), k = 1.3, foot = ash.board.contactY + 6
    const lay = (u0: number, u1: number, v0: number, v1: number, at: number, y: number, size: number, tall = 1): void => { if (left) s.piece(u0, u1, v0, v1, -at - (u1 - u0) * size, y, size, tall); else s.piece(u1, u0, v0, v1, at, y, size, tall) }
    for (let y = foot - 150 * k, i = 0; i < 14; i++) { y -= 118 * k; if (i % 2) lay(423.5, 435, 176, 58, 15 * k, y, k); else lay(423.5, 435, 58, 176, 15 * k, y, k) }
    lay(151, 196, 127, 291, 0, foot - 164 * k, k)
    const m = s.mesh(ash.tex.banner); m.tint = 0xe6dad2; box.addChild(m); box.position.x = x
    return box
  }
  /** Called before the stage empties itself. */
  destroy(): void { discard(this.node); this.node.destroy({ children: true }) }
  /** Where a crack in a wall belongs, in units of the world. */
  mark(side: number, k: number): [number, number] { return [side ? 11 : -11, -34 - k * 20] }

  tick(still: boolean, gust: number): void {
    if (still) return
    this.time++
    const t = this.time / 60
    this.haze.slide(t * 16 / 1280, 4700 / 1280)
    for (const c of this.cloth) {
      const blow = 1 + 0.45 * Math.sin(t * 0.61) + gust
      for (const q of c.soft) {
        const a = t * 2.5 - q.y * 0.034 + q.x * 0.012
        c.pos[q.i * 2] = q.x + (Math.sin(a) * 5.5 + Math.sin(a * 1.9 + 1.3) * 2.2 - 3 * blow) * q.w * blow * c.push
        c.pos[q.i * 2 + 1] = q.y + Math.cos(a * 1.1) * 2 * q.w * c.push
      }
      c.mesh.geometry.getBuffer('aPosition').update()
    }
    for (let i = 0; i < this.shine.length; i++) this.shine[i]!.alpha = 0.05 + 0.045 * (Math.sin(t * 1.7 + i * 2.1) * 0.6 + Math.sin(t * 3.9 + i) * 0.4)
  }
}
