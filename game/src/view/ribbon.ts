import { Buffer, BufferUsage, Geometry, GlProgram, Mesh, Shader } from 'pixi.js'

const vertex = `#version 300 es
in vec2 aPosition; in vec4 aColor; out vec4 vColor;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(){ vColor = aColor; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`
const fragment = `#version 300 es
precision highp float; precision highp int;
in vec4 vColor; out vec4 color; void main(){ color = vec4(vColor.rgb * vColor.a, vColor.a); }`
const MAX = 4800, STEPS = 5
/** Between two ticks a fist travels an arc, not a line. */
const curve = (a: number, b: number, c: number, d: number, t: number): number => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
const quad = [-2, -1, 0, -1, 1, 0]
/** Swept colour behind striking limbs and bodies. All ribbons of a frame share one buffer and one draw call. */
export class Ribbons {
  readonly mesh: Mesh<Geometry, Shader>
  private readonly d = new Float32Array(MAX * 6); private readonly ix = new Uint16Array(MAX * 3)
  private readonly vb: Buffer; private readonly ib: Buffer; private v = 0; private i = 0; private used = 0; private readonly fx = new Float32Array(96); private readonly fy = new Float32Array(96)
  constructor() {
    this.vb = new Buffer({ data: this.d, usage: BufferUsage.VERTEX | BufferUsage.COPY_DST }); this.ib = new Buffer({ data: this.ix, usage: BufferUsage.INDEX | BufferUsage.COPY_DST })
    this.mesh = new Mesh({
      geometry: new Geometry({ attributes: { aPosition: { buffer: this.vb, format: 'float32x2', stride: 24, offset: 0 }, aColor: { buffer: this.vb, format: 'float32x4', stride: 24, offset: 8 } }, indexBuffer: this.ib }),
      shader: new Shader({ glProgram: GlProgram.from({ vertex, fragment, name: 'ribbon' }), resources: {} }),
    })
  }
  begin(): void { this.v = this.i = 0 }
  /** Points run from the oldest to the newest. Brightest just behind the limb, drawn to a point at both ends, so no cut edge shows. */
  add(px: Float32Array, py: Float32Array, count: number, width: number, color: number, alpha: number): void {
    const n = this.smooth(px, py, count), X = this.fx, Y = this.fy
    if (count < 2 || this.v + n * 2 > MAX) return
    const r = (color >> 16) / 255, g = (color >> 8 & 255) / 255, b = (color & 255) / 255, base = this.v
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, k - 1), z = Math.min(n - 1, k + 1), dx = X[z]! - X[a]!, dy = Y[z]! - Y[a]!, l = Math.hypot(dx, dy) || 1, t = k / (n - 1), w = width * t ** 0.7 * Math.min(1, 0.1 + (1 - t) * 5)
      this.put(X[k]! - dy / l * w, Y[k]! + dx / l * w, r, g, b, alpha * t * t); this.put(X[k]! + dy / l * w, Y[k]! - dx / l * w, r, g, b, alpha * t * t * 0.35)
      if (k) { const c = base + k * 2; for (let q = 0; q < 6; q++) this.ix[this.i++] = c + quad[q]! }
    }
  }
  private smooth(px: Float32Array, py: Float32Array, n: number): number {
    let o = 0
    for (let k = 0; k < n - 1; k++) {
      const a = Math.max(0, k - 1), d = Math.min(n - 1, k + 2)
      for (let i = 0; i < STEPS; i++, o++) { const t = i / STEPS; this.fx[o] = curve(px[a]!, px[k]!, px[k + 1]!, px[d]!, t); this.fy[o] = curve(py[a]!, py[k]!, py[k + 1]!, py[d]!, t) }
    }
    this.fx[o] = px[n - 1]!; this.fy[o] = py[n - 1]!; return o + 1
  }
  private put(x: number, y: number, r: number, g: number, b: number, a: number): void {
    const o = this.v++ * 6, d = this.d; d[o] = x; d[o + 1] = y; d[o + 2] = r; d[o + 3] = g; d[o + 4] = b; d[o + 5] = a
  }
  end(): void {
    const visible = this.i > 0 || this.used > 0
    if (this.used > this.i) this.ix.fill(0, this.i, this.used)
    this.used = this.i; this.mesh.visible = this.i > 0
    if (visible) { this.vb.update(); this.ib.update() }
  }
}
