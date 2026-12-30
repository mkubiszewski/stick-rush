import { Mesh, MeshGeometry, Texture } from 'pixi.js'

/** Small pictures made of nothing but softness, computed once and kept: a round light, a fade and a tile of fog. */
const made = new Map<string, Texture>()
function paint(key: string, w: number, h: number, alpha: (x: number, y: number) => number): Texture {
  let t = made.get(key)
  if (t) return t
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!, d = g.createImageData(w, h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = Math.max(0, Math.min(1, alpha(x, y))) * 255 }
  g.putImageData(d, 0, 0); t = Texture.from(c); if (key === 'fog') t.source.style.addressModeU = 'repeat'; made.set(key, t)
  return t
}
const ease = (t: number): number => t * t * (3 - 2 * t)
export const glow = (): Texture => paint('glow', 128, 128, (x, y) => ease(Math.max(0, 1 - Math.hypot(x - 63.5, y - 63.5) / 63.5)))
export const ramp = (full = false): Texture => paint(full ? 'full' : 'ramp', 4, 64, (_, y) => (full ? 1 : ease((y + 0.5) / 64)))
/** Repeats from side to side; fades out above and below. */
export const fog = (): Texture => paint('fog', 256, 64, (x, y) => {
  let v = 0
  for (const [n, k, s] of [[3, 0.5, 0], [6, 0.3, 17], [12, 0.2, 41]] as const) v += k * noise(x / 256 * n, y / 64 * n * 0.5 + s, n)
  return ease(Math.max(0, Math.min(1, (v - 0.28) / 0.45))) * Math.sin(Math.PI * (y + 0.5) / 64) ** 1.5
})
const dice = (x: number, y: number): number => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
function noise(x: number, y: number, wrap: number): number {
  const x0 = Math.floor(x), y0 = Math.floor(y), u = ease(x - x0), v = ease(y - y0), at = (a: number, b: number): number => dice((x0 + a) % wrap, y0 + b)
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v
}
/** One plain rectangle of a picture, moved and cropped without making anything new. */
export class Pane {
  readonly mesh: Mesh; private readonly pos = new Float32Array(8); private readonly uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]); private readonly geometry: MeshGeometry
  constructor(texture: Texture) {
    this.geometry = new MeshGeometry({ positions: this.pos, uvs: this.uv, indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }); this.geometry.batchMode = 'no-batch'
    this.mesh = new Mesh({ geometry: this.geometry, texture })
  }
  box(x: number, y: number, w: number, h: number): void {
    const p = this.pos; p[0] = p[6] = x; p[2] = p[4] = x + w; p[1] = p[3] = y; p[5] = p[7] = y + h; this.geometry.getBuffer('aPosition').update()
  }
  /** Which part of the picture is seen, 0..1 each way; more than 1 repeats it where the picture allows. */
  part(u0: number, u1: number, v0 = 0, v1 = 1): void {
    const u = this.uv; u[0] = u[6] = u0; u[2] = u[4] = u1; u[1] = u[3] = v0; u[5] = u[7] = v1; this.geometry.getBuffer('aUV').update()
  }
}
/** A strip of fog that slides over itself: a plain quad, because a tiling sprite costs more for every point it covers. */
export class Drift extends Pane {
  constructor(tint: number, alpha: number) { super(fog()); this.mesh.tint = tint; this.mesh.alpha = alpha }
  /** `from` is where the pattern starts and `many` how many times it repeats across. */
  slide(from: number, many: number): void { const a = from - Math.floor(from); this.part(a, a + many) }
}
