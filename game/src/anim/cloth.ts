/** Length of a vector. `Math.hypot` boxes its result, which at hundreds of links a tick kept the collector busy. */
export const long = (x: number, y: number): number => Math.sqrt(x * x + y * y)
/** A strip of cloth: position-based chain at the fixed step, drawn between its last two states. */
export class Cloth {
  readonly n: number
  readonly x: Float32Array; readonly y: Float32Array
  private readonly px: Float32Array; private readonly py: Float32Array
  private readonly ox: Float32Array; private readonly oy: Float32Array
  private readonly seg: number; private readonly weight: number; private readonly drag: number; private readonly flutter: number; private readonly stiff: number
  private time = Math.random() * 100
  /** Every strip has a rhythm of its own, or two of them would wave together. */
  private readonly rate = 0.105 + Math.random() * 0.05
  private jx = 0; private jy = 0
  constructor(length: number, n: number, weight = 0.34, drag = 0.93, flutter = 1, stiff = 0) {
    this.n = n; this.seg = length / (n - 1); this.weight = weight; this.drag = drag; this.flutter = flutter; this.stiff = stiff
    const f = () => new Float32Array(n)
    this.x = f(); this.y = f(); this.px = f(); this.py = f(); this.ox = f(); this.oy = f()
  }
  reset(x: number, y: number, dir: number): void {
    for (let i = 0; i < this.n; i++) { this.px[i] = this.ox[i] = x + dir * i * this.seg * 0.7; this.py[i] = this.oy[i] = y + i * this.seg * 0.6 }
  }
  /** A blow or a landing runs down the cloth, more at the free end. */
  kick(x: number, y: number): void { this.jx += x; this.jy += y }
  /** One tick. The root is pinned, the first link leaves in direction (dx, dy). */
  step(x: number, y: number, dx: number, dy: number, wind: number, floor: number): void {
    const { px, py, ox, oy, n, seg } = this
    // A respawn or an arena change must not whip the cloth across the screen.
    if (Math.abs(px[0]! - x) + Math.abs(py[0]! - y) > 260) this.reset(x, y, dx)
    this.time += this.rate
    // Gusts: the air rests as often as it moves.
    const gust = 0.55 + 0.75 * Math.max(0, Math.sin(this.time * 0.37) * Math.sin(this.time * 0.151 + 1)), jx = this.jx, jy = this.jy
    this.jx = this.jy = 0
    for (let i = 1; i < n; i++) {
      const vx = (px[i]! - ox[i]!) * this.drag, vy = (py[i]! - oy[i]!) * this.drag
      ox[i] = px[i]!; oy[i] = py[i]!
      const s = i / n, speed = Math.min(3, long(vx, vy) * 0.22 + 0.35) * this.flutter
      px[i] = px[i]! + vx + wind * gust + jx * s + Math.sin(this.time * 1.7 - i * 0.75) * speed * 0.16 * gust
      py[i] = py[i]! + vy + this.weight + jy * s + Math.cos(this.time * 2.3 - i * 0.95) * speed * 0.3 * s * gust
    }
    ox[0] = px[0]!; oy[0] = py[0]!; px[0] = x; py[0] = y
    px[1] = px[1]! + (x + dx * seg - px[1]!) * 0.5; py[1] = py[1]! + (y + dy * seg - py[1]!) * 0.5
    if (this.stiff) this.bend()
    for (let k = 0; k < 4; k++) for (let i = 1; i < n; i++) {
      const ax = px[i]! - px[i - 1]!, ay = py[i]! - py[i - 1]!, d = long(ax, ay) || 0.001, over = (d - seg) / d
      const w = i === 1 ? 0 : 0.5
      px[i] = px[i]! - ax * over * (1 - w); py[i] = py[i]! - ay * over * (1 - w)
      if (w) { px[i - 1] = px[i - 1]! + ax * over * w; py[i - 1] = py[i - 1]! + ay * over * w }
      if (py[i]! > floor) { py[i] = floor; px[i] = ox[i]! + (px[i]! - ox[i]!) * 0.6 }
    }
  }
  /** Hair does not fold in half: two links in a row keep some of their length, so a landing lets it swing and fall instead of crumpling. */
  private bend(): void {
    const { px, py, n } = this, least = this.seg * 2 * this.stiff
    for (let i = 2; i < n; i++) {
      const ax = px[i]! - px[i - 2]!, ay = py[i]! - py[i - 2]!, d = long(ax, ay) || 0.001
      if (d < least) { px[i] = px[i]! + ax * (least - d) / d; py[i] = py[i]! + ay * (least - d) / d }
    }
  }
  blend(a: number): void {
    for (let i = 0; i < this.n; i++) { this.x[i] = this.ox[i]! + (this.px[i]! - this.ox[i]!) * a; this.y[i] = this.oy[i]! + (this.py[i]! - this.oy[i]!) * a }
  }
}
