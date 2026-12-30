import { Buffer, BufferUsage, CanvasSource, Geometry, GlProgram, RenderContainer, Shader, State, type TextureSource, type WebGLRenderer } from 'pixi.js'
import { color, Pages, type Spot } from './pages'
import { cut, cutOut, fill, piece, type Piece, Points, stroke, type Tri } from './tess'

const vertex = `#version 300 es
in vec2 aPosition; in vec2 aUV; in vec4 aColor; in vec4 aMode; out vec2 vUV; out vec4 vColor; flat out vec2 vMode;
uniform mat3 uProjectionMatrix;
void main(){ vUV = aUV; vColor = aColor; vMode = vec2(aMode.x * 255.0, (aMode.y * 255.0 + aMode.z * 65280.0 + 0.5) / ${Pages.rows}.0); gl_Position = vec4((uProjectionMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`
const fragment = `#version 300 es
precision highp float; precision highp int;
in vec2 vUV; in vec4 vColor; flat in vec2 vMode; uniform sampler2D uSheet; uniform sampler2D uRamps; uniform sampler2D uPage; out vec4 color;
void main(){
  vec4 s = texture(uSheet, vUV), t = vec4(1.0);
  if (vMode.x > 3.5) t = s;
  else if (vMode.x > 2.5) t = textureLod(uPage, vUV, 0.0);
  else if (vMode.x > 0.5) t = textureLod(uRamps, vec2(((vMode.x > 1.5 ? length(vUV) : clamp(vUV.x, 0.0, 1.0)) * 255.0 + 0.5) / 256.0, vMode.y), 0.0);
  color = t * vColor;
}`
const program = GlProgram.from({ vertex, fragment, name: 'story-painter' })
const enum Mode { flat, linear, radial, page, sheet }
const WORDS = 6
interface Batch { from: number; count: number; sheet: TextureSource | null; mode: number }
export class Gradient {
  readonly stops: [number, string][] = []
  private key = ''
  constructor(readonly radial: boolean, readonly g: readonly number[]) {}
  addColorStop(t: number, c: string): void { this.stops.push([t, c]); this.key += t.toFixed(3) + c }
  row(p: Pages): number { return p.ramp(this.stops, this.key) }
}
type Style = string | Gradient
interface Saved { m: number[]; alpha: number; fill: Style; stroke: Style; width: number; cap: string; join: string; dash: number[]; font: string; align: string; base: string; mode: string; clip: Piece[] | null }
interface Kept { source: TextureSource; used: number }

/** A layer of the picture. The painter fills it, the renderer draws it between its neighbours. */
export class Layer {
  readonly node: RenderContainer; readonly list: Batch[] = []
  constructor(p: Painter) { this.node = new RenderContainer({ render: (r) => p.draw(r as WebGLRenderer, this) }) }
}
/**
 * Has the hands of a 2D canvas and paints with triangles. The scenery of the campaign is written in canvas strokes; here every
 * stroke lands in one vertex buffer that goes to the graphics card once per frame. Pictures painted once stay textures.
 */
export class Painter {
  readonly pages = new Pages(); readonly layers: Layer[]
  /** Canvas pixels of one CSS pixel; words and small pictures are made at this density. */
  density = 1
  /** Something the scenery may ask about the glass it paints on. */
  readonly canvas = { width: 1, height: 1 }
  triangles = 0; batches = 0
  /** Wishes of a chapter for the whole picture: how blurred the far world is and how far the finished picture has been turned over. */
  fog = 0; readonly turn = { x: 1, y: 1 }
  // The state a canvas keeps.
  fillStyle: Style = '#000'; strokeStyle: Style = '#000'; globalAlpha = 1; lineWidth = 1; lineCap = 'butt'; lineJoin = 'miter'; miterLimit = 10
  font = '10px sans-serif'; textAlign = 'start'; textBaseline = 'alphabetic'; globalCompositeOperation = 'source-over'; imageSmoothingEnabled = true; imageSmoothingQuality = 'low'
  private a = 1; private b = 0; private c = 0; private d = 1; private e = 0; private f = 0
  private dash: number[] = []; private clips: Piece[] | null = null; private readonly stack: Saved[] = []
  private readonly pts = new Points(); private starts: number[] = [0]; private closed: boolean[] = []; private readonly bits = new Points()
  private px = 0; private py = 0; private sx = 0; private sy = 0
  // What the next triangles look like.
  private ink = 0; private tag = 0; private readonly uv = new Float32Array(6); private plain = true
  private f32 = new Float32Array(WORDS * 30000); private u32 = new Uint32Array(this.f32.buffer); private ix = new Uint32Array(60000)
  private v = 0; private i = 0; private layer!: Layer; private batch: Batch | null = null; private fresh = false
  private readonly vb: Buffer; private readonly ib: Buffer; private readonly geometry: Geometry
  private readonly states: State[]
  private readonly sheets = new Map<object, Kept>(); private readonly shaders = new Map<TextureSource | null, Shader>()
  private readonly probe = document.createElement('canvas').getContext('2d')!

  constructor(layers: number) {
    this.vb = new Buffer({ data: this.f32, usage: BufferUsage.VERTEX | BufferUsage.COPY_DST }); this.ib = new Buffer({ data: this.ix, usage: BufferUsage.INDEX | BufferUsage.COPY_DST })
    const stride = WORDS * 4, at = (format: string, offset: number) => ({ buffer: this.vb, format, stride, offset }) as never
    this.geometry = new Geometry({ attributes: { aPosition: at('float32x2', 0), aUV: at('float32x2', 8), aColor: at('unorm8x4', 16), aMode: at('unorm8x4', 20) }, indexBuffer: this.ib })
    this.states = (['normal', 'multiply', 'erase'] as const).map((m) => { const s = State.for2d(); s.blendMode = m; return s })
    this.layers = Array.from({ length: layers }, () => new Layer(this)); this.layer = this.layers[0]!
  }

  // ---- Frame
  begin(width: number, height: number, density: number): void {
    this.canvas.width = width; this.canvas.height = height; this.density = density
    this.v = this.i = 0; this.batch = null; this.fresh = true; this.stack.length = 0; this.clips = null; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.dash = []; this.setTransform(1, 0, 0, 1, 0, 0)
    this.fog = 0; this.turn.x = this.turn.y = 1
    for (const l of this.layers) l.list.length = 0
    this.pages.begin()
    for (const [k, q] of this.sheets) if (q.used < this.pages.frame - 240) { this.sheets.delete(k); this.shaders.get(q.source)?.destroy(); this.shaders.delete(q.source); q.source.destroy() }
  }
  to(n: number): this { this.layer = this.layers[n]!; this.batch = null; return this }
  end(): void { this.triangles = this.i / 3; this.batches = this.layers.reduce((n, l) => n + l.list.length, 0) }
  draw(r: WebGLRenderer, layer: Layer): void {
    this.pages.flush(r)
    if (!layer.list.length) return
    if (this.fresh) { this.fresh = false; this.vb.update(this.v * WORDS * 4); this.ib.update(this.i * 4) }
    for (const b of layer.list) {
      const shader = this.shader(b.sheet)
      shader.groups[100] = r.globalUniforms.bindGroup
      r.encoder.draw({ geometry: this.geometry, shader, state: this.states[b.mode]!, topology: 'triangle-list', size: b.count, start: b.from })
    }
  }
  private shader(sheet: TextureSource | null): Shader {
    let s = this.shaders.get(sheet)
    if (!s) { const t = sheet ?? this.pages.page; s = new Shader({ glProgram: program, resources: { uSheet: t, uRamps: this.pages.ramps, uPage: this.pages.page } }); this.shaders.set(sheet, s) }
    return s
  }
  private open(sheet: TextureSource | null): void {
    const op = this.globalCompositeOperation, mode = op === 'multiply' ? 1 : op === 'destination-out' ? 2 : 0, b = this.batch
    if (b && b.mode === mode && (sheet === null || b.sheet === sheet || b.sheet === null)) { if (sheet) b.sheet = sheet; return }
    this.batch = { from: this.i, count: 0, sheet, mode }; this.layer.list.push(this.batch)
  }
  private grow(): void {
    const f = new Float32Array(this.f32.length * 2); f.set(this.f32); this.f32 = f; this.u32 = new Uint32Array(f.buffer); this.vb.data = f
    const x = new Uint32Array(this.ix.length * 2); x.set(this.ix); this.ix = x; this.ib.data = x
  }
  private vert(x: number, y: number): number {
    const o = this.v * WORDS, q = this.uv, d = this.f32
    d[o] = x; d[o + 1] = y; d[o + 2] = q[0]! * x + q[1]! * y + q[2]!; d[o + 3] = q[3]! * x + q[4]! * y + q[5]!; this.u32[o + 4] = this.ink; this.u32[o + 5] = this.tag
    return this.v++
  }
  private readonly tri: Tri = (ax, ay, bx, by, cx, cy) => {
    if (this.clips) { for (const c of this.clips) this.trim(c, ax, ay, bx, by, cx, cy); return }
    if ((this.v + 3) * WORDS > this.f32.length || this.i + 3 > this.ix.length) this.grow()
    const x = this.ix; x[this.i++] = this.vert(ax, ay); x[this.i++] = this.vert(bx, by); x[this.i++] = this.vert(cx, cy); this.batch!.count += 3
  }
  private trim(c: Piece, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): void {
    const n = cut(c, ax, ay, bx, by, cx, cy), p = cutOut()
    if (n < 3) return
    if ((this.v + n) * WORDS > this.f32.length || this.i + n * 3 > this.ix.length) this.grow()
    const o = this.v
    for (let k = 0; k < n; k++) this.vert(p[k * 2]!, p[k * 2 + 1]!)
    for (let k = 1; k < n - 1; k++) { this.ix[this.i++] = o; this.ix[this.i++] = o + k; this.ix[this.i++] = o + k + 1 }
    this.batch!.count += (n - 2) * 3
  }
  private quad(x0: number, y0: number, x1: number, y1: number): void {
    const { a, b, c, d, e, f } = this, ax = a * x0 + c * y0 + e, ay = b * x0 + d * y0 + f, bx = a * x1 + c * y0 + e, by = b * x1 + d * y0 + f, cx = a * x1 + c * y1 + e, cy = b * x1 + d * y1 + f
    this.tri(ax, ay, bx, by, cx, cy); this.tri(ax, ay, cx, cy, a * x0 + c * y1 + e, b * x0 + d * y1 + f)
  }

  // ---- Paint
  private dye(r: number, g: number, b: number, a: number): void {
    const k = Math.max(0, Math.min(1, a))
    // Light that adds itself is the same paint without cover.
    this.ink = ((this.globalCompositeOperation === 'lighter' ? 0 : k * 255 + 0.5) << 24 | (b * k + 0.5) << 16 | (g * k + 0.5) << 8 | r * k + 0.5) >>> 0
  }
  /** Prepares colour and texture position. False when nothing would be seen. */
  private paint(s: Style, thin = 1): boolean {
    const al = this.globalAlpha * thin
    if (al < 0.003) return false
    if (typeof s === 'string') { const c = color(s); if (c[3] * al < 0.003) return false; this.dye(c[0], c[1], c[2], c[3] * al); this.tag = Mode.flat; this.plain || this.uv.fill(0); this.plain = true; this.open(null); return true }
    if (!s.stops.length) return false
    const g = s.g, row = s.row(this.pages)
    this.dye(255, 255, 255, al); this.tag = (s.radial ? Mode.radial : Mode.linear) | row << 8
    if (s.radial) { const r = g[5]! || 1; this.project(1 / r, 0, -g[3]! / r, 0, 1 / r, -g[4]! / r) }
    else { const dx = g[2]! - g[0]!, dy = g[3]! - g[1]!, l = dx * dx + dy * dy || 1; this.project(dx / l, dy / l, -(g[0]! * dx + g[1]! * dy) / l, 0, 0, 0) }
    this.open(null)
    return true
  }
  /** Texture position as a function of the point in the current space, turned into one of the point on screen. */
  private project(ux: number, uy: number, u0: number, vx: number, vy: number, v0: number): void {
    const { a, b, c, d, e, f } = this, det = a * d - b * c || 1e-9, ia = d / det, ib = -b / det, ic = -c / det, id = a / det, ie = (c * f - d * e) / det, jf = (b * e - a * f) / det, q = this.uv
    q[0] = ux * ia + uy * ib; q[1] = ux * ic + uy * id; q[2] = ux * ie + uy * jf + u0
    q[3] = vx * ia + vy * ib; q[4] = vx * ic + vy * id; q[5] = vx * ie + vy * jf + v0
    this.plain = false
  }
  /** A round, soft dab: the most used brush of the painted world. */
  soft(x: number, y: number, rx: number, ry: number, c: string, a = 1): void {
    const q = color(c), al = this.globalAlpha * a * q[3]
    if (al < 0.004 || rx === 0 || ry === 0) return
    this.dye(q[0], q[1], q[2], al); this.tag = Mode.radial | this.pages.ramp(DAB, 'dab') << 8
    this.project(1 / rx, 0, -x / rx, 0, 1 / ry, -y / ry); this.open(null); this.quad(x - rx, y - ry, x + rx, y + ry)
  }
  fillRect(x: number, y: number, w: number, h: number): void { if (w && h && this.paint(this.fillStyle)) this.quad(x, y, x + w, y + h) }
  strokeRect(x: number, y: number, w: number, h: number): void { this.beginPath(); this.rect(x, y, w, h); this.stroke() }
  clearRect(): void { /* The glass is new in every frame. */ }
  fill(rule?: string): void { if (this.pts.n > 4 && this.paint(this.fillStyle)) { this.seal(); fill(this.pts.a, this.starts, rule === 'evenodd', this.tri); this.unseal() } }
  stroke(): void {
    const s = this.scaling(), wide = this.lineWidth * s, least = 0.9 / this.density, h = Math.max(least, wide) / 2
    if (wide <= 0 || !this.paint(this.strokeStyle, Math.min(1, wide / least))) return
    this.seal()
    const round = this.lineCap === 'round', square = this.lineCap === 'square'
    for (let k = 0; k < this.starts.length - 1; k++) {
      const from = this.starts[k]!, to = this.starts[k + 1]!
      if (this.dash.length) this.dashed(from, to, !!this.closed[k], h, round, s); else stroke(this.pts.a, from, to, !!this.closed[k], h, round, square, this.tri)
    }
    this.unseal()
  }
  private dashed(from: number, to: number, closed: boolean, h: number, round: boolean, s: number): void {
    const p = this.pts.a, q = this.bits, dash = this.dash, n = (to - from) / 2
    let k = 0, left = dash[0]! * s, on = true
    if (dash.reduce((x, y) => x + y, 0) * s < 0.5) return
    q.clear(); q.push(p[from]!, p[from + 1]!)
    for (let i = 1; i < n + (closed ? 1 : 0); i++) {
      let x = p[from + (i - 1) * 2]!, y = p[from + (i - 1) * 2 + 1]!; const j = i % n, X = p[from + j * 2]!, Y = p[from + j * 2 + 1]!
      let l = Math.hypot(X - x, Y - y)
      while (l > left) {
        x += (X - x) * left / l; y += (Y - y) * left / l; l -= left
        if (on) { q.push(x, y); stroke(q.a, 0, q.n, false, h, round, false, this.tri) }
        q.clear(); on = !on; k = (k + 1) % dash.length; left = Math.max(0.01, dash[k]! * s); if (on) q.push(x, y)
      }
      left -= l; if (on) q.push(X, Y)
    }
    if (on && q.n > 2) stroke(q.a, 0, q.n, false, h, round, false, this.tri)
  }
  private scaling(): number { return Math.sqrt(Math.abs(this.a * this.d - this.b * this.c)) }

  // ---- Path. Points are kept as they will lie on the screen.
  beginPath(): void { this.pts.clear(); this.starts = [0]; this.closed = []; this.again = false }
  /** Ends the last sub-path for a moment, so fill and stroke may read a tidy list. */
  private seal(): void { this.starts.push(this.pts.n) }
  private unseal(): void { this.starts.pop() }
  private put(x: number, y: number): void { this.pts.push(this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f); this.px = x; this.py = y }
  private get empty(): boolean { return this.pts.n === this.starts[this.starts.length - 1] }
  moveTo(x: number, y: number): void {
    const s = this.starts, last = s[s.length - 1]!
    if (this.pts.n - last === 2) this.pts.n = last
    else if (this.pts.n > last) s.push(this.pts.n)
    this.sx = x; this.sy = y; this.again = false; this.put(x, y)
  }
  lineTo(x: number, y: number): void { if (this.empty) { if (this.again) { this.again = false; this.put(this.sx, this.sy); this.put(x, y); return } this.sx = x; this.sy = y } this.put(x, y) }
  private again = false
  closePath(): void { if (this.empty) return; this.closed[this.starts.length - 1] = true; this.starts.push(this.pts.n); this.px = this.sx; this.py = this.sy; this.again = true }
  private steps(l: number): number { return Math.max(3, Math.min(28, Math.ceil(Math.sqrt(l * this.scaling()) * 0.9))) }
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): void {
    if (this.empty) this.lineTo(this.again ? this.sx : cx, this.again ? this.sy : cy)
    const x0 = this.px, y0 = this.py, n = this.steps(Math.hypot(cx - x0, cy - y0) + Math.hypot(x - cx, y - cy))
    for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t; this.put(x0 * q * q + cx * 2 * q * t + x * t * t, y0 * q * q + cy * 2 * q * t + y * t * t) }
  }
  bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number): void {
    if (this.empty) this.lineTo(this.again ? this.sx : ax, this.again ? this.sy : ay)
    const x0 = this.px, y0 = this.py, n = this.steps(Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(x - bx, y - by))
    for (let i = 1; i <= n; i++) { const t = i / n, q = 1 - t, A = q * q * q, B = 3 * q * q * t, C = 3 * q * t * t, D = t * t * t; this.put(x0 * A + ax * B + bx * C + x * D, y0 * A + ay * B + by * C + y * D) }
  }
  arc(x: number, y: number, r: number, from: number, to: number, back = false): void { this.ellipse(x, y, r, r, 0, from, to, back) }
  ellipse(x: number, y: number, rx: number, ry: number, turn: number, from: number, to: number, back = false): void {
    const TAU = Math.PI * 2; let w = to - from
    if (back) { if (w <= -TAU) w = -TAU; else { w %= TAU; if (w > 0) w -= TAU } } else if (w >= TAU) w = TAU; else { w %= TAU; if (w < 0) w += TAU }
    const n = Math.max(Math.abs(w) > 3 ? 8 : 3, Math.min(48, Math.ceil(Math.abs(w) * Math.sqrt(Math.max(rx, ry) * this.scaling()) * 0.75))), c = Math.cos(turn), s = Math.sin(turn)
    for (let i = 0; i <= n; i++) { const t = from + w * i / n, u = Math.cos(t) * rx, v = Math.sin(t) * ry; this.lineTo(x + u * c - v * s, y + u * s + v * c) }
  }
  rect(x: number, y: number, w: number, h: number): void { this.moveTo(x, y); this.put(x + w, y); this.put(x + w, y + h); this.put(x, y + h); this.closePath() }
  roundRect(x: number, y: number, w: number, h: number, r: number | number[] = 0): void {
    const m = Math.min(Math.abs(w), Math.abs(h)) / 2, q = (i: number): number => Math.min(m, Math.max(0, typeof r === 'number' ? r : r[i % r.length]!)), H = Math.PI / 2
    if (typeof r === 'number' && r < 0.3) return this.rect(x, y, w, h)
    this.moveTo(x + q(0), y)
    for (const [i, cx, cy, a] of [[1, x + w - q(1), y + q(1), -H], [2, x + w - q(2), y + h - q(2), 0], [3, x + q(3), y + h - q(3), H], [0, x + q(0), y + q(0), Math.PI]] as const) if (q(i)) this.arc(cx, cy, q(i), a, a + H); else this.lineTo(cx, cy)
    this.closePath()
  }
  clip(rule?: string): void {
    const old = this.clips, next: Piece[] = [], add = (p: number[]): void => {
      if (!old) { const q = piece(p); if (q) next.push(q); return }
      const t = piece(p); if (!t) return
      for (const o of old) { let ring = p; for (let k = 1; k < ring.length / 2 - 1; k++) { const n = cut(o, ring[0]!, ring[1]!, ring[k * 2]!, ring[k * 2 + 1]!, ring[k * 2 + 2]!, ring[k * 2 + 3]!); if (n > 2) { const q = piece(Array.from(cutOut().subarray(0, n * 2))); if (q) next.push(q) } } ring = p }
    }
    this.seal()
    const s = this.starts, p = this.pts.a, n = (s[1]! - s[0]!) / 2
    // A plain rectangle stays one piece; anything else is cut into triangles first.
    if (s.length === 2 && n === 4) add(Array.from(p.subarray(s[0]!, s[1]!)))
    else if (s.filter((v, i) => i && v > s[i - 1]!).length === 1 && round(p, n)) add(Array.from(p.subarray(0, n * 2)))
    else fill(p, s.filter((v, i) => !i || v > s[i - 1]!), rule === 'evenodd', (ax, ay, bx, by, cx, cy) => add([ax, ay, bx, by, cx, cy]))
    this.unseal(); this.clips = next
  }

  // ---- State
  save(): void { this.stack.push({ m: [this.a, this.b, this.c, this.d, this.e, this.f], alpha: this.globalAlpha, fill: this.fillStyle, stroke: this.strokeStyle, width: this.lineWidth, cap: this.lineCap, join: this.lineJoin, dash: this.dash, font: this.font, align: this.textAlign, base: this.textBaseline, mode: this.globalCompositeOperation, clip: this.clips }) }
  restore(): void {
    const s = this.stack.pop()
    if (!s) return
    ;[this.a, this.b, this.c, this.d, this.e, this.f] = s.m as [number, number, number, number, number, number]
    this.globalAlpha = s.alpha; this.fillStyle = s.fill; this.strokeStyle = s.stroke; this.lineWidth = s.width; this.lineCap = s.cap; this.lineJoin = s.join; this.dash = s.dash; this.font = s.font; this.textAlign = s.align; this.textBaseline = s.base; this.globalCompositeOperation = s.mode; this.clips = s.clip
  }
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void {
    const A = this.a, B = this.b, C = this.c, D = this.d
    this.e += A * e + C * f; this.f += B * e + D * f; this.a = A * a + C * b; this.b = B * a + D * b; this.c = A * c + C * d; this.d = B * c + D * d
  }
  translate(x: number, y: number): void { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y }
  scale(x: number, y: number): void { this.a *= x; this.b *= x; this.c *= y; this.d *= y }
  rotate(t: number): void { const c = Math.cos(t), s = Math.sin(t); this.transform(c, s, -s, c, 0, 0) }
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void { this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f }
  /** The scenery sizes its kept pictures by this, so it speaks of real pixels. */
  getTransform(): { a: number; b: number; c: number; d: number; e: number; f: number } { const k = this.density; return { a: this.a * k, b: this.b * k, c: this.c * k, d: this.d * k, e: this.e * k, f: this.f * k } }
  setLineDash(d: number[]): void { this.dash = d.some((v) => v > 0) ? d : [] }
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): Gradient { return new Gradient(false, [x0, y0, x1, y1]) }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): Gradient { const g = new Gradient(true, [x0, y0, r0, x1, y1, r1]); if (r0 > 0 && r1 > r0) { const add = g.addColorStop.bind(g); g.addColorStop = (t, c) => add((r0 + (r1 - r0) * t) / r1, c) } return g }

  // ---- Pictures and words
  drawImage(img: HTMLCanvasElement, ...q: number[]): void {
    if (!img.width || !img.height || this.globalAlpha < 0.003) return
    let sx = 0, sy = 0, sw = img.width, sh = img.height, [x, y, w, h] = q as [number, number, number, number]
    if (q.length === 2) { w = sw; h = sh } else if (q.length === 8) { [sx, sy, sw, sh, x, y, w, h] = q as [number, number, number, number, number, number, number, number] }
    this.dye(255, 255, 255, this.globalAlpha)
    const spot = img.width * img.height < 90000 && img.width < 700 ? this.pages.find(img) ?? this.pages.add(img, img) : null
    if (spot) this.picture(spot, sx, sy, sw, sh, x, y, w, h)
    else {
      this.tag = Mode.sheet; this.project(sw / w / img.width, 0, (sx - x * sw / w) / img.width, 0, sh / h / img.height, (sy - y * sh / h) / img.height)
      this.open(this.keep(img)); this.quad(x, y, x + w, y + h)
    }
  }
  private picture(s: { x: number; y: number }, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number): void {
    const P = Pages.size
    this.tag = Mode.page; this.project(sw / w / P, 0, (s.x + sx - x * sw / w) / P, 0, sh / h / P, (s.y + sy - y * sh / h) / P); this.open(null); this.quad(x, y, x + w, y + h)
  }
  private keep(img: HTMLCanvasElement): TextureSource {
    let k = this.sheets.get(img)
    if (!k) { k = { source: new CanvasSource({ resource: img, scaleMode: 'linear', autoGarbageCollect: false } as never), used: 0 }; this.sheets.set(img, k) }
    k.used = this.pages.frame
    return k.source
  }
  /** Call after a kept canvas has been painted again. */
  touch(img: HTMLCanvasElement): void { this.sheets.get(img)?.source.update() }
  measureText(t: string): { width: number } { const g = this.probe; if (g.font !== this.font) g.font = this.font; return g.measureText(t) }
  fillText(t: string, x: number, y: number): void { this.words(String(t), x, y, 0, this.fillStyle) }
  strokeText(t: string, x: number, y: number): void { this.words(String(t), x, y, this.lineWidth, this.strokeStyle) }
  /** Words are drawn once per text, size and outline, in white, and take their colour from the triangles. */
  private words(text: string, x: number, y: number, edge: number, style: Style): void {
    const k = Math.min(4, Math.max(1, Math.ceil(this.scaling() * this.density * 4) / 4))
    if (!text.trim() || this.globalAlpha < 0.003) return
    const key = `${this.font}|${k}|${this.textBaseline}|${edge.toFixed(1)}|${text}`, s = this.pages.find(key) ?? this.write(key, text, k, edge)
    if (!s) return
    const [l, up, wide] = s.ink!, X = x - (this.textAlign === 'center' ? wide! / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? wide! : 0), c = color(typeof style === 'string' ? style : style.stops[0]?.[1] ?? '#fff')
    this.dye(c[0], c[1], c[2], c[3] * this.globalAlpha); this.picture(s, 0, 0, s.w, s.h, X - l!, y - up!, s.w / k, s.h / k)
  }
  private write(key: string, text: string, k: number, edge: number): Spot | null {
    const c = document.createElement('canvas'), q = c.getContext('2d')!, g = this.probe, rim = Math.ceil(edge / 2) + 2
    g.font = this.font; g.textBaseline = this.textBaseline as CanvasTextBaseline
    const m = g.measureText(text), l = Math.ceil(m.actualBoundingBoxLeft) + rim, up = Math.ceil(m.actualBoundingBoxAscent) + rim
    c.width = Math.ceil((l + m.actualBoundingBoxRight + rim) * k); c.height = Math.ceil((up + m.actualBoundingBoxDescent + rim) * k)
    q.scale(k, k); q.font = this.font; q.textBaseline = g.textBaseline
    if (edge) { q.lineJoin = 'round'; q.lineWidth = edge; q.strokeStyle = '#fff'; q.strokeText(text, l, up) } else { q.fillStyle = '#fff'; q.fillText(text, l, up) }
    const s = this.pages.add(key, c)
    if (s) s.ink = [l, up, m.width]
    return s
  }
}
const DAB: [number, string][] = [[0, '#ffffff'], [0.35, '#ffffff9e'], [0.7, '#ffffff29'], [1, '#ffffff00']]
function round(p: Float32Array, n: number): boolean {
  let s = 0
  for (let k = 0; k < n; k++) { const a = k * 2, b = (k + 1) % n * 2, c = (k + 2) % n * 2, z = (p[b]! - p[a]!) * (p[c + 1]! - p[b + 1]!) - (p[b + 1]! - p[a + 1]!) * (p[c]! - p[b]!); if (Math.abs(z) > 1e-3) { const q = z > 0 ? 1 : -1; if (s && q !== s) return false; s = q } }
  return true
}
