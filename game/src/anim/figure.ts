import { Buffer, BufferUsage, Geometry, GlProgram, Mesh, Shader, type Texture, UniformGroup } from 'pixi.js'
import { long, type Cloth } from './cloth'
import type { Mood } from './pose'
import { bones, Skeleton } from './skeleton'

export interface PartFrame { r: [number, number, number, number]; o: [number, number]; l?: number }
export interface FighterSheet { density: number; heavy: boolean; scarf: string; size: [number, number]; frames: Record<string, PartFrame>; dye?: [number, number, number][]; child?: boolean }

const MAX = 900
const FLOATS = 7 // x, y, u, v, shade, light direction in texture space
const vertex = `#version 300 es
in vec2 aPosition; in vec2 aUV; in float aShade; in vec2 aLight;
out vec2 vUV; out float vShade; out vec2 vLight; out vec2 vWorld;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(){
  vec3 world = uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0);
  gl_Position = vec4((uProjectionMatrix * world).xy, 0.0, 1.0);
  vUV = aUV; vShade = aShade; vLight = aLight; vWorld = aPosition;
}`
const fragment = `#version 300 es
precision highp float; precision highp int;
in vec2 vUV; in float vShade; in vec2 vLight; in vec2 vWorld;
uniform sampler2D uTexture;
uniform vec3 uAmbient; uniform vec3 uRim; uniform vec4 uFlash; uniform vec3 uShadow; uniform float uFeet; uniform float uAlpha; uniform float uDyed; uniform vec3 uCoat; uniform vec3 uTwo; uniform vec3 uHair; uniform vec3 uSkin;
out vec4 color;
void main(){
  vec4 c = texture(uTexture, vUV);
  if (c.a < 0.004) discard;
  // People share one sheet: four pure colours stand for coat, second cloth, hair and skin. Shading is linear in them, so a swap is exact.
  if (uDyed > 0.5) {
    float coat = max(0.0, min(c.r, c.b) - c.g), two = max(0.0, c.g - max(c.r, c.b)), hair = max(0.0, min(c.g, c.b) - c.r), skin = max(0.0, c.b - max(c.r, c.g));
    c.rgb += coat * (uCoat - vec3(1.0, 0.0, 1.0)) + two * (uTwo - vec3(0.0, 1.0, 0.0)) + hair * (uHair - vec3(0.0, 1.0, 1.0)) + skin * (uSkin - vec3(0.0, 0.0, 1.0));
    c.rgb = max(c.rgb, 0.0);
  }
  // Edges that face the light catch it; the ink itself warms up instead of a line being drawn on top.
  float open = 1.0 - texture(uTexture, vUV + vLight).a;
  vec3 lit = c.rgb * mix(uShadow, uAmbient, vShade);
  lit *= mix(0.8, 1.0, smoothstep(0.0, 46.0, uFeet - vWorld.y));
  lit += uRim * open * c.a * vShade * 0.5;
  lit = mix(lit, uFlash.rgb * c.a, uFlash.a);
  color = vec4(lit, c.a) * uAlpha;
}`
const program = GlProgram.from({ vertex, fragment, name: 'figure' })

/** Layered artwork on a skeleton. The whole fighter, cloth included, is one mesh and one draw call. */
export class Figure {
  readonly mesh: Mesh<Geometry, Shader>
  readonly skeleton = new Skeleton()
  private readonly data = new Float32Array(MAX * FLOATS)
  private readonly index = new Uint16Array(MAX * 3)
  private readonly vb: Buffer; private readonly ib: Buffer
  private readonly u: UniformGroup
  private readonly sheet: FighterSheet
  private v = 0; private i = 0; private prevI = 0
  private f = 1; private x0 = 0; private y0 = 0; private scale = 1
  private readonly px = new Float32Array(24); private readonly py = new Float32Array(24)
  readonly wide: number
  /** 1 in the instant the body turns round, 0 when it is done. In between it is seen from the front. */
  turn = 0
  /** Where the body looks: 1 along its way, 0 at the viewer, below 0 still a little the other way. */
  private get yaw(): number { return 1 - 1.6 * this.turn }

  constructor(texture: Texture, sheet: FighterSheet) {
    this.sheet = sheet; this.wide = sheet.heavy ? 1.5 : 1
    this.vb = new Buffer({ data: this.data, usage: BufferUsage.VERTEX | BufferUsage.COPY_DST })
    this.ib = new Buffer({ data: this.index, usage: BufferUsage.INDEX | BufferUsage.COPY_DST })
    const stride = FLOATS * 4
    const geometry = new Geometry({
      attributes: {
        aPosition: { buffer: this.vb, format: 'float32x2', stride, offset: 0 },
        aUV: { buffer: this.vb, format: 'float32x2', stride, offset: 8 },
        aShade: { buffer: this.vb, format: 'float32', stride, offset: 16 },
        aLight: { buffer: this.vb, format: 'float32x2', stride, offset: 20 },
      },
      indexBuffer: this.ib,
    })
    this.u = new UniformGroup({
      uAmbient: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' }, uRim: { value: new Float32Array([0.5, 0.4, 0.3]), type: 'vec3<f32>' },
      uFlash: { value: new Float32Array([1, 1, 1, 0]), type: 'vec4<f32>' }, uShadow: { value: new Float32Array([0.5, 0.46, 0.62]), type: 'vec3<f32>' },
      uFeet: { value: 0, type: 'f32' }, uAlpha: { value: 1, type: 'f32' }, uDyed: { value: sheet.dye ? 1 : 0, type: 'f32' },
      ...Object.fromEntries(['uCoat', 'uTwo', 'uHair', 'uSkin'].map((k, i) => [k, { value: new Float32Array(sheet.dye?.[i] ?? [1, 1, 1]), type: 'vec3<f32>' }])) as Record<string, { value: Float32Array; type: 'vec3<f32>' }>,
    })
    const shader = new Shader({ glProgram: program, resources: { uTexture: texture.source, uSampler: texture.source.style, figure: this.u } })
    this.mesh = new Mesh({ geometry, shader })
    this.mesh.cullable = false
  }
  light(ambient: number[], rim: number[], shadow: number[]): void {
    const q = this.u.uniforms as { uAmbient: Float32Array; uRim: Float32Array; uShadow: Float32Array }
    q.uAmbient.set(ambient); q.uRim.set(rim); q.uShadow.set(shadow)
  }
  tint(r: number, g: number, b: number, a: number, alpha = 1): void {
    const q = this.u.uniforms as { uFlash: Float32Array; uAlpha: number }
    q.uFlash[0] = r; q.uFlash[1] = g; q.uFlash[2] = b; q.uFlash[3] = a; q.uAlpha = alpha
  }

  begin(x: number, y: number, f: number, scale: number): void {
    this.v = this.i = 0; this.x0 = x; this.y0 = y; this.f = f; this.scale = scale
    ;(this.u.uniforms as { uFeet: number }).uFeet = y
  }
  /** Body space to the world. */
  worldX(x: number): number { return this.x0 + x * this.f * this.scale }
  worldY(y: number): number { return this.y0 + y * this.scale }

  private put(x: number, y: number, u: number, v: number, shade: number, lx: number, ly: number): void {
    const o = this.v++ * FLOATS, d = this.data, [w, h] = this.sheet.size
    d[o] = x; d[o + 1] = y; d[o + 2] = u / w; d[o + 3] = v / h; d[o + 4] = shade; d[o + 5] = lx * 5 / w; d[o + 6] = ly * 5 / h
  }
  private quad(name: string, x: number, y: number, angle: number, shade: number, sx = 1, sy = 1): void {
    const p = this.sheet.frames[name]
    if (!p || this.v > MAX - 4) return
    const [u, v, w, h] = p.r, k = this.scale / this.sheet.density, c = Math.cos(angle), s = Math.sin(angle)
    const x0 = -p.o[0] * k * sx, y0 = -p.o[1] * k * sy, x1 = x0 + w * k * sx, y1 = y0 + h * k * sy
    const X = this.worldX(x), Y = this.worldY(y), f = this.f
    // Light comes from the upper right of the screen; bring it into the turned part.
    const Lx = 0.6 * f, Ly = -0.8, lx = (Lx * c + Ly * s) * Math.sign(sx), ly = -Lx * s + Ly * c, b = this.v
    this.put(X + (x0 * c - y0 * s) * f, Y + x0 * s + y0 * c, u, v, shade, lx, ly)
    this.put(X + (x1 * c - y0 * s) * f, Y + x1 * s + y0 * c, u + w, v, shade, lx, ly)
    this.put(X + (x1 * c - y1 * s) * f, Y + x1 * s + y1 * c, u + w, v + h, shade, lx, ly)
    this.put(X + (x0 * c - y1 * s) * f, Y + x0 * s + y1 * c, u, v + h, shade, lx, ly)
    this.face(b, b + 1, b + 2); this.face(b, b + 2, b + 3)
  }
  private face(a: number, b: number, c: number): void { this.index[this.i++] = a; this.index[this.i++] = b; this.index[this.i++] = c }

  /** A strip of artwork bent along world-space points px, py. `flip` keeps the lit side of a limb on the lit side. */
  private strip(name: string, n: number, shade: number, flip: number, width = 1, taper: ((t: number) => number) | null = null): void {
    const p = this.sheet.frames[name]
    if (!p || this.v > MAX - n * 2 - 4) return
    const [u, v, w, h] = p.r, k = this.scale / this.sheet.density * width, { px, py } = this
    const top = p.o[1], len = p.l ?? h, b = this.v
    let total = 0
    for (let i = 1; i < n; i++) total += long(px[i]! - px[i - 1]!, py[i]! - py[i - 1]!)
    let run = 0
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), z = Math.min(n - 1, i + 1)
      let tx = px[z]! - px[a]!, ty = py[z]! - py[a]!
      const d = long(tx, ty) || 1; tx /= d; ty /= d
      if (i) run += long(px[i]! - px[i - 1]!, py[i]! - py[i - 1]!)
      const t = total ? run / total : 0
      // The ends carry the artwork that lies beyond the joints.
      const over = i === 0 ? -top : i === n - 1 ? h - top - len : 0, V = v + top + len * t + over, e = over * this.scale / this.sheet.density
      const q = taper ? taper(t) : 1, nx = ty * flip * q, ny = -tx * flip * q
      const X = px[i]! + tx * e, Y = py[i]! + ty * e, l = -p.o[0] * k, r = (w - p.o[0]) * k
      const lx = (0.6 * nx - 0.8 * ny) / (q || 1), ly = 0.6 * tx - 0.8 * ty
      this.put(X + nx * l, Y + ny * l, u, V, shade, lx, ly); this.put(X + nx * r, Y + ny * r, u + w, V, shade, lx, ly)
      if (i) { const c = b + i * 2; this.face(c - 2, c - 1, c); this.face(c - 1, c + 1, c) }
    }
  }
  /** Shoulder-elbow-wrist or hip-knee-ankle as one bend without a seam. */
  private limb(name: string, j: Float32Array, shade: number, width = 1): void {
    const X0 = this.worldX(j[0]!), Y0 = this.worldY(j[1]!), X1 = this.worldX(j[2]!), Y1 = this.worldY(j[3]!), X2 = this.worldX(j[4]!), Y2 = this.worldY(j[5]!)
    const n = 11, soft = 0.34
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      let x: number, y: number
      if (t < 0.5 - soft / 2) { const k = t * 2; x = X0 + (X1 - X0) * k; y = Y0 + (Y1 - Y0) * k }
      else if (t > 0.5 + soft / 2) { const k = t * 2 - 1; x = X1 + (X2 - X1) * k; y = Y1 + (Y2 - Y1) * k }
      else {
        const k = (t - 0.5 + soft / 2) / soft, a = 1 - soft, b = soft, q = 1 - k
        const ax = X0 + (X1 - X0) * a, ay = Y0 + (Y1 - Y0) * a, bx = X1 + (X2 - X1) * b, by = Y1 + (Y2 - Y1) * b
        x = ax * q * q + X1 * 2 * q * k + bx * k * k; y = ay * q * q + Y1 * 2 * q * k + by * k * k
      }
      this.px[i] = x; this.py[i] = y
    }
    this.strip(name, n, shade, this.f, width)
  }
  private readonly swell = (t: number): number => 0.62 + 0.38 * Math.min(1, t * 5) + 0.12 * Math.sin(t * 9 + this.v)
  cloth(name: string, c: Cloth, shade: number, width = 1): void {
    for (let i = 0; i < c.n; i++) { this.px[i] = c.x[i]!; this.py[i] = c.y[i]! }
    this.strip(name, c.n, shade, this.f, width, this.swell)
  }
  /** The scarf as a rope from the hand to a point in the world, with a travelling wave that dies when it is taut. */
  rope(x0: number, y0: number, x1: number, y1: number, slack: number, time: number, width = 0.62): void {
    const n = 20, dx = x1 - x0, dy = y1 - y0, d = long(dx, dy) || 1, nx = -dy / d, ny = dx / d
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), w = Math.sin(t * 13 - time * 0.9) * slack * Math.sin(t * Math.PI) + slack * 0.6 * Math.sin(t * Math.PI)
      this.px[i] = x0 + dx * t + nx * w; this.py[i] = y0 + dy * t + ny * w
    }
    this.strip('scarf', n, 1, this.f, width)
  }

  draw(mood: Mood, handN: string, handF: string, cloths: { scarf: Cloth | null; tail?: Cloth; band?: Cloth; sash?: Cloth }, skirt: number): void {
    const s = this.skeleton, q = this.turn, yaw = this.yaw, far = 0.32 + 0.68 * q, near = 1 - 0.68 * q, sy = 1 + s.stretch
    // Until the body has passed the viewer it is the other side of it that is closer.
    const back = yaw < 0, quarter = yaw < 0.7 && !!this.sheet.frames.chestQ, q1 = quarter ? 'Q' : '', side = back ? -1 : 1
    const thin = side * (quarter ? 1 : 1 - 0.14 * Math.min(1, 1 - Math.abs(yaw))), sx = (1 - Math.abs(s.twist) * (quarter ? 0 : 0.1)) * thin
    if (cloths.scarf) this.cloth('scarf', cloths.scarf, 0.8, this.sheet.frames.bandTail && this.sheet.frames.tail ? 1.18 : 0.86)
    if (cloths.tail) this.cloth('tail', cloths.tail, 0.75)
    if (cloths.band) this.cloth('bandTail', cloths.band, 0.8)
    const gown = !!this.sheet.frames.skirt
    if (back) this.arm(s.armN, handN, near, 0.94, false); else this.arm(s.armF, handF, far, 0.94, false)
    if (!gown) this.quad('flapB', s.hipX - 1.5 * yaw, s.hipY - 1, s.torso + skirt * 0.8 + 0.12 * yaw, far + 0.1, side)
    if (back) this.leg(s.legN, s.footN, near, 0.94); else this.leg(s.legF, s.footF, far, 0.94)
    if (this.sheet.heavy) this.pad(back ? s.armN : s.armF, s.chest + 0.1, back ? near : far, 0.9)
    if (back) this.leg(s.legF, s.footF, far, 1); else this.leg(s.legN, s.footN, near, 1)
    this.quad('hips' + q1, s.hipX, s.hipY, s.torso, 1, thin)
    if (gown) this.gown(skirt)
    else this.quad('flapF', s.hipX + 2.4 * this.wide * yaw, s.hipY - 0.5, s.torso + skirt, 1, side)
    if (cloths.sash) this.cloth('sash', cloths.sash, 1)
    this.quad('chest' + q1, s.waistX, s.waistY, s.chest, 1, sx, sy)
    // The neck stays under the collar, the head turns on it.
    this.head(mood, s.neckX + Math.sin(s.chest) * 0.4, s.neckY - Math.cos(s.chest) * 0.4, s.head, quarter, thin)
    this.quad('collar', s.neckX, s.neckY + 0.6, s.chest * 0.8 + s.head * 0.2, 1, side)
    if (back) this.arm(s.armF, handF, far, 1, true); else this.arm(s.armN, handN, near, 1, true)
  }
  private arm(j: Float32Array, hand: string, shade: number, width: number, front: boolean): void {
    this.limb('arm', j, shade, width)
    if (front && this.sheet.heavy) this.pad(j, this.skeleton.chest * 0.7 - 0.1, 1 - 0.4 * this.turn, 1)
    this.quad(hand, j[4]!, j[5]!, Math.atan2(j[5]! - j[3]!, j[4]! - j[2]!) - Math.PI / 2, shade)
  }
  private leg(j: Float32Array, foot: number, shade: number, width: number): void { this.limb('leg', j, shade, width); this.quad('foot', j[4]!, j[5]!, foot, shade) }
  private pad(j: Float32Array, angle: number, shade: number, k: number): void { this.quad('shoulder', j[0]!, j[1]!, angle, shade, k, k) }
  private head(mood: Mood, x: number, y: number, a: number, quarter: boolean, sx: number): void {
    // The turn is over in a few ticks, so it needs only the faces that differ at a glance.
    if (quarter) return this.quad('headQ_' + (mood === 'fierce' || mood === 'hurt' ? mood : 'calm'), x, y, a, 1, sx)
    if (!this.sheet.frames.skull) return this.quad('head_' + mood, x, y, a, 1, sx)
    const k = this.sheet.child ? 1.28 : 1
    this.quad('back', x, y, a, 0.8, k * sx, k); this.quad('skull', x, y, a, 1, k * sx, k); this.quad('face_' + mood, x, y, a, 1, k * sx, k); this.quad('top', x, y, a, 1, k * sx, k)
  }
  /** A skirt follows both legs: it hangs from the hips to between the knees and opens with the step. */
  private gown(swing: number): void {
    const s = this.skeleton, a = s.legN, b = s.legF, kx = (a[2]! + b[2]!) / 2, ky = Math.max(a[3]!, b[3]!), fx = (a[4]! + b[4]!) / 2, fy = Math.max(a[5]!, b[5]!), n = 7
    const X0 = s.hipX, Y0 = s.hipY + 1, X2 = kx + (fx - kx) * 0.62 - swing * 6, Y2 = ky + (fy - ky) * 0.62
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), q = 1 - t
      this.px[i] = this.worldX(X0 * q * q + kx * 2 * q * t + X2 * t * t); this.py[i] = this.worldY(Y0 * q * q + ky * 2 * q * t + Y2 * t * t)
    }
    const open = Math.min(0.55, Math.abs(a[4]! - b[4]!) / 80)
    this.strip('skirt', n, 1, this.f, 1, (t) => 0.92 + t * open)
  }
  end(): void {
    // Only collapse indices that were previously used, instead of zeroing the full 2700-entry buffer every frame.
    if (this.prevI > this.i) this.index.fill(0, this.i, this.prevI)
    this.prevI = this.i
    this.vb.update(); this.ib.update()
  }
  /** Where hair and cloth hang from, in the world. */
  anchor(which: 'scarf' | 'tail' | 'band' | 'sash', out: { x: number; y: number }): void {
    const s = this.skeleton, yaw = this.yaw
    let x = 0, y = 0
    if (which === 'scarf') { x = s.neckX - 3.5 * yaw; y = s.neckY + 0.5 }
    else if (which === 'sash') { x = s.hipX + 3 * yaw; y = s.hipY - 2 }
    else {
      const ox = (which === 'tail' ? -7.6 : -7) * yaw, oy = which === 'tail' ? -14.2 : -10, c = Math.cos(s.head), k = Math.sin(s.head)
      x = s.neckX + ox * c - oy * k; y = s.neckY + ox * k + oy * c
    }
    out.x = this.worldX(x); out.y = this.worldY(y)
  }
}
void bones
