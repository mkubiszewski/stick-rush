import { TextureSource, type WebGLRenderer } from 'pixi.js'

const RAMP = 256, ROWS = 512, PAGE = 2048
export interface Spot { x: number; y: number; w: number; h: number; used: number; ink?: number[] }
const mirror = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
const colors = new Map<string, readonly [number, number, number, number]>()
const bits = (s: string, i: number, n: number): number => parseInt(n === 1 ? s[i]! + s[i]! : s.slice(i, i + 2), 16)
/** Any CSS colour as numbers; each text is read once. */
export function color(c: string): readonly [number, number, number, number] {
  let v = colors.get(c)
  if (v) return v
  if (/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(c)) { const n = c.length < 6 ? 1 : 2; v = [bits(c, 1, n), bits(c, 1 + n, n), bits(c, 1 + 2 * n, n), c.length > 1 + 3 * n ? bits(c, 1 + 3 * n, n) / 255 : 1] }
  else { mirror.canvas.width = 1; mirror.fillStyle = '#000'; mirror.fillStyle = c; mirror.fillRect(0, 0, 1, 1); const d = mirror.getImageData(0, 0, 1, 1).data; v = [d[0]!, d[1]!, d[2]!, d[3]! / 255] }
  if (colors.size > 6000) colors.clear()
  colors.set(c, v)
  return v
}
/**
 * Two textures that live as long as the campaign: a table of gradients, one per row, and a page of small pictures and words.
 * Small pictures share a page so that they do not break the batch.
 */
export class Pages {
  readonly ramps = new TextureSource({ width: RAMP, height: ROWS, scaleMode: 'linear', addressMode: 'clamp-to-edge', autoGarbageCollect: false } as never)
  readonly page = new TextureSource({ width: PAGE, height: PAGE, scaleMode: 'linear', autoGarbageCollect: false } as never)
  frame = 1
  private rows = new Map<string, { row: number; used: number }>(); private free: number[] = []
  private readonly table = new Uint8Array(RAMP * ROWS * 4); private dirty: number[] = []
  private spots = new Map<string | object, Spot>(); private x = 0; private y = 0; private high = 0; private jobs: { s: Spot; c: HTMLCanvasElement }[] = []
  private full = false
  constructor() { this.wipe() }
  wipe(): void { this.rows.clear(); this.free = Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i); this.dirty = []; this.spots.clear(); this.jobs = []; this.x = this.y = this.high = 0 }
  /** A full page is started again between two frames, so nothing on screen loses its picture. */
  begin(): void { this.frame++; if (this.full) { this.full = false; this.spots.clear(); this.jobs = []; this.x = this.y = this.high = 0 } }
  /** The row of a gradient. The key is its list of stops. */
  ramp(stops: readonly (readonly [number, string])[], key: string): number {
    const old = this.rows.get(key)
    if (old) { old.used = this.frame; return old.row }
    if (!this.free.length) for (const [k, r] of this.rows) if (r.used < this.frame - 2) { this.rows.delete(k); this.free.push(r.row); if (this.free.length > 64) break }
    const row = this.free.pop() ?? 0
    this.rows.set(key, { row, used: this.frame }); this.bake(row, stops); this.dirty.push(row)
    return row
  }
  private bake(row: number, stops: readonly (readonly [number, string])[]): void {
    const s = stops.map(([t, c]) => [Math.max(0, Math.min(1, t)), color(c)] as const).sort((a, b) => a[0] - b[0]), d = this.table
    for (let i = 0, j = 0; i < RAMP; i++) {
      const t = i / (RAMP - 1)
      while (j < s.length - 1 && s[j + 1]![0] < t) j++
      const a = s[j]!, b = s[Math.min(s.length - 1, j + 1)]!, k = t <= a[0] ? 0 : b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 1, o = (row * RAMP + i) * 4
      const al = a[1][3] + (b[1][3] - a[1][3]) * k
      for (let q = 0; q < 3; q++) d[o + q] = (a[1][q]! + (b[1][q]! - a[1][q]!) * k) * al
      d[o + 3] = al * 255
    }
  }
  find(key: string | object): Spot | undefined { const s = this.spots.get(key); if (s) s.used = this.frame; return s }
  /** Copies a small canvas onto the page. Returns null when the page is full in this very frame. */
  add(key: string | object, c: HTMLCanvasElement): Spot | null {
    const w = c.width + 2, h = c.height + 2
    if (this.x + w > PAGE) { this.x = 0; this.y += this.high; this.high = 0 }
    if (this.y + h > PAGE) { this.full = true; return null }
    const s: Spot = { x: this.x + 1, y: this.y + 1, w: c.width, h: c.height, used: this.frame }
    this.x += w; this.high = Math.max(this.high, h); this.spots.set(key, s); this.jobs.push({ s, c })
    return s
  }
  /** Sends whatever is new to the graphics card. */
  flush(r: WebGLRenderer): void {
    if (!this.dirty.length && !this.jobs.length) return
    const gl = r.gl, T = r.texture as unknown as { bindSource(s: TextureSource, n: number): void; _activateLocation(n: number): void }, was = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) as boolean
    if (this.dirty.length) {
      T.bindSource(this.ramps, 0); T._activateLocation(0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      for (const y of this.dirty) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, RAMP, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.table, y * RAMP * 4)
    }
    if (this.jobs.length) {
      T.bindSource(this.page, 0); T._activateLocation(0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      for (const { s, c } of this.jobs) if (c.width) gl.texSubImage2D(gl.TEXTURE_2D, 0, s.x, s.y, gl.RGBA, gl.UNSIGNED_BYTE, c)
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, was)
    this.dirty = []; this.jobs = []
  }
  static readonly size = PAGE
  static readonly rows = ROWS
}
