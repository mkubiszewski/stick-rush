import { at, type Clip, clip, type Frame, type Key, type Lead, N, type Row, sample } from './pose'
import { bones, YAW } from './skeleton'

/** Hips start a blow, the fist ends it: how far ahead of the hands each part reads an attack, in thirds of the move. */
export const BLOW: Lead = [0, 0.17, 0.12, 0.05, 0, 0.1]
const RAD = Math.PI / 180, SOLE = 3.4
/** A kicking leg is drawn by its joints: `thigh` 0 hangs straight down and 90 points ahead, `knee` 0 is straight, `point` stretches the ankle. */
export interface KickKey extends Key { thigh?: number; knee?: number; point?: number }
export type KickRow = [t: number, key: KickKey, ease?: Row[2], marks?: Row[3]]

/** The hip joint of a pose, in body space without the turn of the whole body. */
function joint(p: Float32Array, side: 'n' | 'f'): [number, number] {
  const lean = p[at.t]! * RAD, off = side === 'n' ? 2.2 + p[at.pv]! * YAW : -2.4 - p[at.pv]! * YAW
  return [p[at.x]! + Math.cos(lean) * off, -bones.hip + p[at.y]! + Math.sin(lean) * off]
}
/** Angles of a leg that already stands somewhere, so a kick starts from the stance and ends in one. */
function angles(p: Float32Array, side: 'n' | 'f'): [number, number, number] {
  const [hx, hy] = joint(p, side), dx = p[side === 'n' ? at.nx : at.fx]! - hx, dy = p[side === 'n' ? at.ny : at.fy]! - SOLE - hy
  const { thigh: a, shin: b } = bones, d = Math.min((a + b) * 0.985, Math.max(4, Math.hypot(dx, dy)))
  const knee = Math.PI - Math.acos((a * a + b * b - d * d) / (2 * a * b)), up = Math.acos((a * a + d * d - b * b) / (2 * a * d))
  const thigh = Math.atan2(dx, dy) + up
  return [thigh / RAD, knee / RAD, p[side === 'n' ? at.na : at.fa]! + (thigh - knee) / RAD]
}
/** Slope at a key of a curve that never overshoots it. */
function slope(t: number[], v: number[], i: number): number {
  if (i === 0 || i === t.length - 1) return 0
  const ha = t[i]! - t[i - 1]!, hb = t[i + 1]! - t[i]!, p = (v[i]! - v[i - 1]!) / ha, q = (v[i + 1]! - v[i]!) / hb
  return p * q > 0 ? 3 * (ha + hb) / ((2 * hb + ha) / p + (hb + 2 * ha) / q) : 0
}
function curve(t: number[], v: number[], x: number): number {
  let i = 0
  while (i < t.length - 2 && t[i + 1]! <= x) i++
  const h = t[i + 1]! - t[i]!, u = Math.min(1, Math.max(0, (x - t[i]!) / h)), w = 1 - u
  return (1 + 2 * u) * w * w * v[i]! + u * w * w * h * slope(t, v, i) + u * u * (3 - 2 * u) * v[i + 1]! - u * u * w * h * slope(t, v, i + 1)
}
/**
 * A blow whose kicking foot travels on arcs. A foot sent along a straight line passes close to its own hip, and there inverse
 * kinematics has to fold the knee and throw it open again within a tick or two. Here thigh and knee are interpolated instead and
 * the foot follows from them, baked into the same foot targets every other clip uses. `lead` is how the clip will be read.
 */
export function kick(side: 'n' | 'f', base: Key, rows: KickRow[], lead: Lead | undefined = BLOW, step = 0.04): Clip {
  const plain = clip(base, rows.map(([t, { thigh: _t, knee: _k, point: _p, ...key }, e, m]) => [t, key, e, m] as Row))
  const drawn = rows.map((r) => r[1].thigh !== undefined), from = Math.max(0, drawn.indexOf(true) - 1), to = Math.min(rows.length - 1, drawn.lastIndexOf(true) + 1)
  const span = rows.slice(from, to + 1), times = span.map((r) => r[0]), pose = new Float32Array(N)
  // As in every clip, a key states only what moves: the rest stays as the key before left it.
  let last: number[] = [0, 0, 20]
  const keys = span.map(([t, k]) => { if (k.thigh !== undefined) return last = [k.thigh, k.knee ?? last[1]!, k.point ?? last[2]!]; sample(plain, t, pose, lead); return angles(pose, side) })
  const [th, kn, pt] = [0, 1, 2].map((j) => keys.map((k) => k[j]!)) as [number[], number[], number[]], frames: Frame[] = [], [X, Y, A] = side === 'n' ? [at.nx, at.ny, at.na] : [at.fx, at.fy, at.fa]
  for (let i = 0, n = Math.round(plain.end / step); i <= n; i++) {
    const t = i / n * plain.end, v = new Float32Array(N), m = sample(plain, t, v)
    if (t > times[0]! && t < times.at(-1)!) {
      sample(plain, t, pose, lead)
      const [hx, hy] = joint(pose, side), a = curve(times, th, t), shin = a - curve(times, kn, t)
      v[X] = hx + bones.thigh * Math.sin(a * RAD) + bones.shin * Math.sin(shin * RAD)
      v[Y] = hy + bones.thigh * Math.cos(a * RAD) + bones.shin * Math.cos(shin * RAD) + SOLE
      v[A] = curve(times, pt, t) - shin
    }
    frames.push({ t, v, e: 'lin', m })
  }
  return { ...plain, frames }
}
