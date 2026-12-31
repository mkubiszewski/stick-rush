import { Assets, Container, Mesh, MeshGeometry, Sprite, Texture } from 'pixi.js'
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
  if (bad) { await unload(board); throw bad.reason }
  all.forEach((r, i) => { if (r.status === 'fulfilled') tex[parts[i]!] = r.value })
  tex.temple = heal(tex.temple, embers)
  return { board, at, tex }
}
const unload = async (board: Board): Promise<void> => { await Promise.allSettled(board.layers.map((l) => Assets.unload(url(l.name)))) }
export async function dropAsh(ash: Ash): Promise<void> { ash.tex.temple.destroy(true); await unload(ash.board) }

/** Sparks painted into the air hang there for ever while everything else moves: [x, y, radius]. Living ones fly instead. */
const embers = [[190, 468, 40], [286, 466, 20], [257, 491, 16], [235, 541, 24], [461, 409, 24], [626, 162, 24], [138, 502, 10]] as const
/** Takes out what glows in these places and lets the mist around it close over the gap. */
function heal(from: Texture, spots: readonly (readonly [number, number, number])[]): Texture {
  const c = document.createElement('canvas'); c.width = from.width; c.height = from.height
  const pen = c.getContext('2d', { willReadFrequently: true })!; pen.drawImage(from.source.resource as CanvasImageSource, 0, 0)
  for (const [x, y, r] of spots) { const part = pen.getImageData(x - r, y - r, r * 2, r * 2); close(part.data, r * 2); pen.putImageData(part, x - r, y - r) }
  return Texture.from({ resource: c, ...smooth })
}
function close(d: Uint8ClampedArray, n: number): void {
  const warm = (i: number): number => d[i * 4]! - d[i * 4 + 2]!, all = Array.from({ length: n * n }, (_, i) => warm(i)).sort((a, b) => a - b)
  const limit = all[all.length >> 1]! + 26, gap = new Set<number>()
  for (let i = 0; i < n * n; i++) if (warm(i) > limit) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) {
    const a = i % n + u, b = (i / n | 0) + v; if (a > 0 && b > 0 && a < n - 1 && b < n - 1) gap.add(b * n + a)
  }
  for (let k = 0; k < 90; k++) for (const i of gap) for (let q = i * 4; q < i * 4 + 4; q++) d[q] = (d[q - 4]! + d[q + 4]! + d[q - n * 4]! + d[q + n * 4]!) / 4 + 0.25
}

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
  /** A part cut along a line of its own: corners in the picture, fanned from the first; `put` says where each lands. */
  shape(corners: readonly (readonly [number, number])[], put: (u: number, v: number) => [number, number]): this {
    const first = this.pos.length / 2
    corners.forEach(([u, v], i) => { this.dot(u, v, ...put(u, v)); if (i > 1) this.idx.push(first, first + i - 1, first + i) })
    return this
  }
  /** A stroke of ink, thick in the middle and uneven like a brush, in the darkest colour of the picture at u, v. */
  ink(line: readonly (readonly [number, number, number])[], u: number, v: number): this {
    line.forEach(([x, y, w], i) => { const a = this.dot(u, v, x - w * 0.62, y), b = this.dot(u, v, x + w * 0.62, y); if (i) this.idx.push(a - 2, b - 2, b, a - 2, b, a) })
    return this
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
    if (this.soft.length) geometry.batchMode = 'no-batch'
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

/** Plain railing: [from, to, distance from the post]. */
const rails = [[168, 239, 24], [194, 239, 95], [194, 239, 140], [211, 237, 185]] as const
/** The big post and the broken end behind it, without the pale strips: [from, to, top, bottom]. */
const broken = [[241, 300, 465, 516], [241, 246, 521, 538], [241, 246, 556, 570], [241, 246, 607, 620], [241, 246, 634, 646], [246, 289, 516, 646], [289, 294, 521, 538], [289, 294, 556, 570], [289, 294, 634, 646], [294, 420, 516, 646]] as const

/** Whole ends of branches, cut only across the wood: corners in the picture, the first where the branch is held. */
const tip = [[594, 197], [594, 170], [640, 165], [678, 190], [678, 222], [620, 222], [594, 218]] as const
const bough = [[506, 192], [506, 118], [560, 124], [678, 180], [678, 226], [506, 226]] as const
const twig = [[392, 203], [392, 194], [404, 194], [440, 222], [440, 238], [418, 238], [392, 209]] as const
/** The lee side of the trunk with its rough bark, and pieces of the bank it stands on. */
const bark = [[10, 432], [15, 398], [30, 384], [48, 391], [62, 385], [78, 376], [95, 376], [95, 392], [62, 432]] as const
const bank = [
  [[34, 474], [46, 464], [58, 455], [80, 449], [94, 462], [100, 480], [110, 500], [110, 521], [34, 521]],
  [[70, 558], [110, 558], [110, 636], [70, 636]],
  [[122, 566], [134, 566], [160, 588], [196, 616], [196, 636], [122, 636]],
] as const
/** Folds in the bark where both stems meet. */
const strokes = [[[-4, 372, 0.4], [-7, 388, 2.4], [-3, 404, 3], [-5, 422, 1.8], [-2, 434, 0.4]], [[3, 398, 0.4], [1, 416, 2.4], [4, 434, 3], [1, 452, 3.4], [-2, 478, 3]]] as const
const stem = [[0, 312], [78, 312], [82, 338], [95, 358], [95, 395], [60, 425], [40, 450], [34, 470], [0, 470]] as const
/** Sparks painted under the boards, covered with the wood beside them: [x, y, width, height, from where]. */
const sparks = [[18, 136, 24, 18, 26, 4], [342, 172, 28, 22, 9, -24], [704, 153, 20, 16, -2, 22], [998, 98, 22, 15, 34, 0], [1712, 120, 18, 15, 22, 2]] as const

/** Glints painted on the boards, as [x, width] on the board; the light in them moves a little. */
const glints = [[372, 150], [880, 190], [1392, 160]] as const
/** The boards, the railings, the tree and the banner. Held by the camera of the world like everything one can touch. */
export class AshDeck {
  readonly node = new Container()
  private readonly cloth: { mesh: Mesh; pos: Float32Array; soft: Sway[]; push: number }[] = []; private readonly shine: Sprite[] = []
  /** Low mist between the railing and the fighters: it takes the ink out of what stands behind them. */
  private readonly haze = new Drift(0xf3d3b8, 0.24)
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
    n.addChild(this.twin(ash), this.pine(ash), this.banner(ash), this.calm(board.contactY), this.haze.mesh, this.planks, this.dusk(ash))
    for (const [x, w] of glints) { const s = new Sprite(glow()); s.anchor.set(0.5); s.position.set(x, 676); s.scale.set(w * 1.5 / 128, 44 / 128); s.tint = 0xff9a3c; s.blendMode = 'add'; s.alpha = 0; this.shine.push(s); n.addChild(s) }
    for (const x of [wall(left), wall(right)]) { n.addChild(this.post(ash, x, x < 923)) }
  }
  /** The even part of that mist. Whoever stands before the tree or a post is seen against it, whatever drifts by. */
  private calm(y: number): Container {
    const box = new Container(), a = new Sprite(ramp()), b = new Sprite(ramp(true)), top = y - 262
    a.position.set(-1400, top); a.setSize(4700, 130); b.position.set(-1400, top + 130); b.setSize(4700, 100); box.addChild(a, b); box.alpha = 0.4
    for (const q of [a, b]) q.tint = 0xf0d0b5
    return box
  }
  private keep(sheet: Sheet, mesh: Mesh, push: number): Mesh {
    this.cloth.push({ mesh, pos: mesh.geometry.getBuffer('aPosition').data as Float32Array, soft: sheet.soft, push }); return mesh
  }
  /** One end of a branch, turned to the left and held at x, y. */
  private hold(s: Sheet, part: readonly (readonly [number, number])[], x: number, y: number, k: number, turn: number): void {
    const [u0, v0] = part[0]!, c = Math.cos(turn) * k, d = Math.sin(turn) * k
    s.shape(part, (u, v) => [x - (u - u0) * c + (v - v0) * d, y + (u - u0) * d + (v - v0) * c])
  }
  /** The tree was painted up to the edge of the board. A second stem, smaller and turned away, grows from behind that edge. */
  private twin(ash: Ash): Mesh {
    const k = 0.8, edge = 34, y = (v: number): number => 640 - (640 - v) * k + 24
    const s = new Sheet(ash.at.pine), x = (u: number): number => edge - u * k
    s.piece(685, 0, 0, 312, x(685), y(0), k).shape(stem, (u, v) => [x(u), y(v)])
    const m = s.mesh(ash.tex.pine); m.tint = 0xd9cdc6; return m
  }
  private pine(ash: Ash): Mesh {
    const { x, y, width: w, height: h } = ash.at.pine, s = new Sheet(ash.at.pine)
    // Behind the cut trunk: its bank runs on to the left, lower and in the mist.
    s.shape(bank[0], (u, v) => [x + 14 - (u - 34) * 1.05, y + 534 + (v - 521) * 0.62]).shape(bank[1], (u, v) => [x - 12 - (u - 70), y + v]).shape(bank[2], (u, v) => [x - 52 - (u - 122), y + v])
    s.net([0, 84, 90, 100, 110, 120, 130, 141, 150, 156, 241, 246.5, 289, 294, 344, 354, 366, 378, 390, w], [0, 340, 366, 385, 405, 425, 445, 465, 485, 507, 515, 521, 538, 556, 570, 588, 600, 607, 620, 634, h], x, y, fringe, pineCloth)
    // What was cut off at the edge ends in branches of its own, and the trunk in bark from its other side.
    this.hold(s, tip, x + 14, y + 112, 1.05, 0.12); this.hold(s, bough, x + 26, y + 144, 0.95, -0.05); this.hold(s, twig, x + 3, y + 189, 0.9, -0.2); this.hold(s, tip, x + 14, y + 250, 0.9, 0.05)
    s.shape(bark, (u, v) => [x + 53 - u, y + 746 - v])
    for (const line of strokes) s.ink(line, 57, 362)
    this.wing(s, x, y, -1); this.wing(s, ash.at.banner.x + ash.at.banner.width, y, 1)
    return this.keep(s, s.mesh(ash.tex.pine), 1)
  }
  /** Both railings were cut at the edge of the board. One whole post closes the cut; plain rails lead on to the mast of the wall and end broken behind it. */
  private wing(s: Sheet, x: number, y: number, way: number): void {
    for (const [from, to, at] of rails) this.lay(s, from, to, 518, 646, x + (at - from) * way, y + 518, way)
    for (const [u0, u1, v0, v1] of broken) this.lay(s, u0, u1, v0, v1, x + (211 - 241) * way, y + v0, way)
    for (const [u0, u1, v0, v1] of broken) if (u1 < 300 && u0 >= 246 || v1 === 516) this.lay(s, u0, u1, v0, v1, x - 267 * way, y + v0, way)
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
    }
    // Under the ends stands a longer run of supports, joined post to post and never turned over.
    under(1010, 1600, x - 590, lip); under(1010, 1600, x - 1180, lip); under(1152, 1600, x + w, lip); under(1010, 1600, x + w + 448, lip)
    for (const [u, v, a, b, du, dv] of sparks) s.piece(u + du, u + du + a, v + dv, v + dv + b, x + u, y + v)
    return s.mesh(ash.tex.deck)
  }
  /** Under the boards the light ends, well before the picture does. */
  private dusk(ash: Ash): Container {
    const box = new Container(), y = ash.at.deck.y + 108, tall = 128, wide = 5200, x = 923 - wide / 2
    const a = new Sprite(ramp()); a.position.set(x, y); a.setSize(wide, tall); a.tint = 0x1c1214
    const b = new Sprite(ramp(true)); b.position.set(x, y + tall); b.setSize(wide, 2600); b.tint = 0x1c1214
    box.addChild(a, b); return box
  }
  /** What stops a fighter: a mast on the front of the boards, its inner face exactly where the rules have the wall. */
  private post(ash: Ash, x: number, left: boolean): Container {
    const box = new Container(), k = 1.3, foot = ash.board.contactY + 6
    const lay = (u0: number, u1: number, v0: number, v1: number, at: number, y: number, alpha: number): void => {
      const s = new Sheet(ash.at.banner)
      if (left) s.piece(u0, u1, v0, v1, -at - (u1 - u0) * k, y, k); else s.piece(u1, u0, v0, v1, at, y, k)
      const m = s.mesh(ash.tex.banner); m.tint = 0xe6dad2; m.alpha = alpha; box.addChild(m)
    }
    // Upwards it is lost in the paper: the wall goes on, the eye does not follow it over the sun.
    for (let y = foot - 150 * k, i = 0; i < 40; i++) {
      const part = i % 8, from = part < 4 ? 176 - part * 29.5 : 58 + (part - 4) * 29.5; y -= 29.5 * k
      if (part < 4) lay(423.5, 435, from - 29.5, from, 15 * k, y, 1 - i * 0.024); else lay(423.5, 435, from + 29.5, from, 15 * k, y, 1 - i * 0.024)
    }
    lay(151, 196, 127, 291, 0, foot - 164 * k, 1)
    box.position.x = x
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
