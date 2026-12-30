import { bones, LEG } from './skeleton'
import { Rest } from './spring'

/** Where a clip wants one foot: place under the body, height, pitch in degrees. */
export interface Want { x: number; y: number; a: number; down: boolean }
/** What the ground under a body does to its feet this tick. Lengths are world units, `f` is the way the body faces. */
export interface Ground { x: number; vx: number; f: number; size: number; big: number; drift: number; on: boolean; still: boolean; gait: boolean; quick: boolean; slack: number; pace: number }
type Mode = 'free' | 'down' | 'step'
interface Foot { mode: Mode; x: number; y: number; vx: number; vy: number; lock: number; a: number; t: number; n: number; x0: number; y0: number; v0: number; u0: number; arc: number; air: number; off: boolean }

const RAD = Math.PI / 180, SOLE = 3.4
/** From the ankle to the ball and to the heel. A foot rolls over these two, it does not turn about the ankle. */
const BALL = 7.6, HEEL = -4
const smooth = (t: number): number => t * t * (3 - 2 * t)

/**
 * Two feet that live in the world. A foot is down (its contact does not move at all), stepping (on its way to a new place)
 * or free (a run, a jump, a kick), and every change of mode carries place and speed over. Turning round only changes
 * which foot is near: the legs stay where they stand and the body turns above them, the way a body does.
 */
export class Feet {
  private feet: [Foot, Foot] = [make(), make()]
  private readonly rest = new Rest(6)
  /** Contacts made this tick, 0 near and 1 far, with how hard. */
  readonly landed: { i: number; x: number; power: number }[] = []
  /** Rolled ankle of the last solve, relative to the flat one. */
  private rx = 0; private ry = 0

  place(i: number, g: Ground, w: Want): void { const q = this.feet[i]!; Object.assign(q, make(), { x: g.x + w.x * g.f * g.size, y: w.y * g.size, a: w.a }); this.rest.x[i] = this.rest.x[i + 2] = this.rest.x[i + 4] = this.rest.v[i] = this.rest.v[i + 2] = this.rest.v[i + 4] = 0 }
  /** The far side becomes the near one. */
  turn(): void {
    this.feet.reverse()
    for (const q of this.feet) q.a = -q.a
    for (const v of [this.rest.x, this.rest.v]) for (const k of [0, 2, 4]) { const a = v[k]!; v[k] = v[k + 1]!; v[k + 1] = a; if (k === 4) { v[4] = -v[4]!; v[5] = -v[5]! } }
  }
  x(i: number): number { return this.feet[i]!.x }
  y(i: number): number { return this.feet[i]!.y }
  pitch(i: number): number { return this.feet[i]!.a }
  mode(i: number): Mode { return this.feet[i]!.mode }

  /** A new clip took over: what each foot was doing becomes the remainder over its new path. */
  carry(i: number, g: Ground, w: Want): void {
    const q = this.feet[i]!, r = this.rest
    r.x[i] = q.x - (g.x - g.vx + w.x * g.f * g.size); r.v[i] = q.vx - g.vx
    r.x[i + 2] = q.y - w.y * g.size; r.v[i + 2] = q.vy
    r.x[i + 4] = q.a - w.a; r.v[i + 4] = 0; q.off = false
    if (q.mode === 'step') { const gap = Math.abs(r.x[i]!) / g.size; this.go(q, Math.max(gap > 14 ? 5 : 3, q.n - q.t), this.lift(q, gap, g)) }
  }
  step(want: readonly [Want, Want], g: Ground): void {
    this.landed.length = 0
    for (let i = 0; i < 2; i++) {
      const q = this.feet[i]!, x = q.x, y = q.y, w = want[i]!
      q.x += g.drift; q.lock += g.drift; q.x0 += g.drift
      q.a = w.a + this.rest.step(i + 4, Math.max(g.pace, 0.34))
      if (!w.down) q.off = false
      q.air = q.mode === 'down' ? 0 : q.air + 1
      if (!g.on || !w.down || q.off) this.fly(i, q, w, g)
      else if (q.mode === 'free') this.reach(i, q, w, g)
      else if (q.mode === 'down') this.stand(i, q, want, g)
      if (q.mode === 'step') this.swing(i, q, w, g)
      // A pitched foot has its toe or heel below the ankle: it is held high enough not to sink into the floor.
      if (g.on) this.rise(i, q, w, g)
      q.vx = q.x - x; q.vy = q.y - y
    }
  }
  /** No sole goes through the floor. The toe is there before the ankle: a step that has nearly arrived ends on it instead of dragging it along. */
  private rise(i: number, q: Foot, w: Want, g: Ground): void {
    this.roll(q.a, g)
    if (q.y <= this.ry) return
    q.y = this.ry
    if (q.mode === 'step' && !g.gait && Math.abs(g.x + w.x * g.f * g.size - q.x) < g.slack * g.size) this.touch(i, q, g)
  }
  private fly(i: number, q: Foot, w: Want, g: Ground): void {
    if (q.mode !== 'free') { q.mode = 'free'; this.carryFrom(i, q, w, g) }
    // A foot in a stride has a whole swing to give back what the ground held; a kick has to be on time.
    q.x = g.x + w.x * g.f * g.size + this.rest.step(i, g.pace)
    q.y = Math.min(g.on ? 0 : 1e3, w.y * g.size + this.rest.step(i + 2, g.pace))
  }
  private carryFrom(i: number, q: Foot, w: Want, g: Ground): void {
    const r = this.rest
    r.x[i] = q.x - (g.x - g.vx + w.x * g.f * g.size); r.v[i] = q.vx - g.vx; r.x[i + 2] = q.y - w.y * g.size; r.v[i + 2] = q.vy
  }
  /** The clip wants this foot on the ground and it is in the air: it comes down in a few ticks, faster from low, never at once. */
  private reach(i: number, q: Foot, w: Want, g: Ground): void {
    const h = -q.y / g.size, gap = Math.abs(g.x + w.x * g.f * g.size - q.x) / g.size
    if (h < 1.6 && gap < 9) return this.touch(i, q, g)
    this.go(q, Math.max(2, Math.min(7, Math.round(Math.max(h / (g.quick ? 3.4 : 2.1), gap / 6)))), this.lift(q, gap, g))
  }
  /** A foot that starts from the ground, flat or on its toes, and has far to go is picked up, not pushed along. */
  private lift(q: Foot, gap: number, g: Ground): number { this.roll(q.a, g); const far = Math.max(gap, Math.abs(q.vx) / g.size * 2.5); return q.y > this.ry - 2 * g.size && far > 6 ? Math.min(6, far * 0.2) * g.size : 0 }
  private go(q: Foot, n: number, arc: number): void { Object.assign(q, { mode: 'step', t: 0, n, x0: q.x, y0: q.y, v0: q.vx, u0: q.vy, arc }) }
  private stand(i: number, q: Foot, want: readonly [Want, Want], g: Ground): void {
    const other = this.feet[1 - i]!, off = (w: Want, o: Foot) => Math.abs(g.x + w.x * g.f * g.size - o.lock) / g.size, gap = off(want[i]!, q), far = off(want[1 - i]!, other)
    // One foot at a time, the one further from its place first, unless the body is running away from both.
    if (!g.gait && gap > g.slack && (other.mode !== 'step' && (gap >= far || other.mode !== 'down') || gap > 21)) return this.go(q, Math.max(4, Math.min(9, Math.round(4 + gap / 7 - Math.abs(g.vx) / 3))), Math.min(7, 2.2 + gap * 0.17) * g.size)
    this.hold(q, g)
  }
  private hold(q: Foot, g: Ground): void { this.roll(q.a, g); q.x = q.lock + this.rx; q.y += (this.ry - q.y) * 0.75 }
  private swing(i: number, q: Foot, w: Want, g: Ground): void {
    q.t++
    const t = q.t / q.n, k = smooth(t), to = g.x + w.x * g.f * g.size + Math.max(-14, Math.min(14, g.vx * (q.n - q.t))) * (g.still ? 1 : 0.6), left = (1 - t) * (1 - t) * t * q.n
    q.x = q.x0 + left * q.v0 + (to - q.x0) * k
    q.y = Math.min(0, q.y0 * (1 - k) + left * q.u0 - Math.sin(t * Math.PI) * q.arc)
    if (q.t >= q.n) this.touch(i, q, g)
  }
  private touch(i: number, q: Foot, g: Ground): void {
    this.roll(q.a, g); q.mode = 'down'; q.lock = q.x - this.rx
    if (q.air > 2) this.landed.push({ i, x: q.x, power: Math.min(1, 0.25 + Math.abs(g.vx) / 8 + q.arc / 24) })
  }
  /** Ankle of a foot pitched by `a` that still touches the ground, relative to the same foot flat. */
  private roll(a: number, g: Ground): void {
    const r = Math.max(-90, Math.min(58, a)) * RAD, u = (r > 0 ? BALL : HEEL) * g.big, c = Math.cos(r), s = Math.sin(r), k = g.size
    this.rx = (u - (u * c - SOLE * s)) * g.f * k; this.ry = -(u * s + SOLE * c - SOLE) * k
  }
  /** How low the hips have to be so that every standing leg reaches its foot, in body units; 0 when they already are. */
  sink(hipX: number, hipY: number, yaw: number, g: Ground): number {
    let need = 0
    for (let i = 0; i < 2; i++) {
      const q = this.feet[i]!
      if (q.mode !== 'down') continue
      const dx = (q.x - g.x) * g.f / g.size - hipX - (i ? -2.4 - yaw : 2.2 + yaw) * g.big, up = -bones.hip + hipY, ankle = q.y / g.size - SOLE, most = LEG * 0.965
      need = Math.max(need, ankle - up - Math.sqrt(Math.max(64, most * most - dx * dx)))
    }
    return need
  }
  /** Lets go of a foot the body has left behind. */
  release(i: number, w: Want, g: Ground): void { const q = this.feet[i]!; if (q.mode === 'down') { q.mode = 'free'; q.off = true; this.carryFrom(i, q, w, g) } }
}
const make = (): Foot => ({ mode: 'free', x: 0, y: 0, vx: 0, vy: 0, lock: 0, a: 0, t: 0, n: 1, x0: 0, y0: 0, v0: 0, u0: 0, arc: 0, air: 0, off: false })
