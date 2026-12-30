/**
 * A pose is what an animator draws on a key: where the hips are, how the spine bends, and where hands and feet go.
 * Limbs are solved from hand and foot targets, so a planted foot stays planted while everything above it moves.
 * Units are world units, x points where the fighter faces, y points down, 0 is the ground under the body.
 */
export const CH = [
  'x', 'y', // hips, from a straight stand
  'rot', // whole body about the hips, degrees
  't', 'c', 'h', // lean of the hips, extra bend of the chest, extra turn of the head
  'sh', // shoulder line: 1 brings the near shoulder forward
  'nx', 'ny', 'na', // near foot: place and pitch
  'fx', 'fy', 'fa', // far foot
  'ax', 'ay', // near hand, from its shoulder
  'bx', 'by', // far hand
  'ae', 'be', // elbow side, 1 bends down and back
  'sq', // stretch, 0 is none
  'pv', // pelvis: 1 brings the near hip forward, against the shoulders in a step, ahead of them in a blow
] as const
export type Channel = (typeof CH)[number]
export const N = CH.length
export type Key = Partial<Record<Channel, number>>
export const at = Object.fromEntries(CH.map((c, i) => [c, i])) as Record<Channel, number>

export type Ease = 'lin' | 'in' | 'out' | 'io' | 'snap' | 'over' | 'hold'
export const ease: Record<Ease, (t: number) => number> = {
  lin: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  io: (t) => t * t * (3 - 2 * t),
  // Slow, then everything, still travelling when it arrives: the shape of a blow.
  snap: (t) => (t < 0.3 ? t * 0.4 : 0.12 + 0.88 * (1 - (1 - (t - 0.3) / 0.7) ** 2.4)),
  over: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
  hold: (t) => (t < 1 ? 0 : 1),
}
export type Hand = 'fist' | 'open'
export type Mood = 'calm' | 'fierce' | 'hurt' | 'blink' | 'smile' | 'talk' | 'sad' | 'awe'
export interface Marks { a: Hand; b: Hand; mood: Mood }
export interface Frame { t: number; v: Float32Array; e: Ease; m: Marks }
/** `d` are the speeds of every channel at a key, only in clips that flow through their keys instead of resting on them. */
export interface Clip { frames: Frame[]; loop: boolean; end: number; plant: boolean; d: Float32Array[] | null }
/** Body parts in the order force travels through them. Each may read the clip a little ahead or behind, so a body never moves as one plate. */
export const PARTS = ['feet', 'hips', 'torso', 'chest', 'hands', 'head'] as const
const part: Record<Channel, number> = { nx: 0, ny: 0, na: 0, fx: 0, fy: 0, fa: 0, x: 1, y: 1, rot: 1, pv: 1, sq: 1, t: 2, c: 3, sh: 3, ax: 4, ay: 4, bx: 4, by: 4, ae: 4, be: 4, h: 5 }
const partOf = Uint8Array.from(CH, (c) => part[c])
export type Lead = readonly [number, number, number, number, number, number]

export type Row = [t: number, key: Key, ease?: Ease, marks?: Partial<Marks>]
/** Each row starts from the row before it, so a key states only what moves. */
export function clip(base: Key, rows: Row[], o: { loop?: boolean; plant?: boolean; flow?: boolean } = {}): Clip {
  const cur = new Float32Array(N)
  let m: Marks = { a: 'fist', b: 'fist', mood: 'calm' }
  const put = (k: Key) => { for (const c in k) cur[at[c as Channel]] = k[c as Channel]! }
  put(base)
  const frames = rows.map(([t, key, e = 'io', marks]) => { put(key); m = { ...m, ...marks }; return { t, v: cur.slice(), e, m } })
  return { frames, loop: !!o.loop, end: frames.at(-1)!.t, plant: !!o.plant, d: o.flow ? slopes(frames, !!o.loop) : null }
}
/** Speeds at the keys for a curve that never overshoots one: a foot that rests on the ground in two keys rests between them too. */
function slopes(f: Frame[], loop: boolean): Float32Array[] {
  const last = f.length - 1
  return f.map((_, i) => {
    const d = new Float32Array(N), a = i ? i - 1 : loop ? last - 1 : 0, b = i < last ? i + 1 : loop ? 1 : last
    const ha = i ? f[i]!.t - f[a]!.t : f[last]!.t - f[last - 1]!.t, hb = i < last ? f[b]!.t - f[i]!.t : f[1]!.t - f[0]!.t
    if (!loop && (i === 0 || i === last)) return d
    for (let n = 0; n < N; n++) {
      const v = f[i]!.v[n]!, p = (v - f[a]!.v[n]!) / ha, q = (f[b]!.v[n]! - v) / hb
      if (p * q > 0) d[n] = 3 * (ha + hb) / ((2 * hb + ha) / p + (hb + 2 * ha) / q)
    }
    return d
  })
}
/** Writes the pose at time t into `out` and returns the marks of the key that is on screen. */
export function sample(c: Clip, t: number, out: Float32Array, lead?: Lead): Marks {
  if (lead) for (let g = 0; g < PARTS.length; g++) read(c, t + lead[g]!, out, g)
  else read(c, t, out, -1)
  const f = c.frames, i = find(c, t = turn(c, t)), a = f[i]!, b = f[i + 1]
  return b && t - a.t > (b.t - a.t) / 2 ? b.m : a.m
}
const turn = (c: Clip, t: number): number => (c.loop ? ((t % c.end) + c.end) % c.end : t)
function find(c: Clip, t: number): number { const f = c.frames; let i = 0; while (i < f.length - 1 && f[i + 1]!.t <= t) i++; return i }
function read(c: Clip, time: number, out: Float32Array, only: number): void {
  const t = turn(c, time), i = find(c, t), a = c.frames[i]!, b = c.frames[i + 1], h = b ? b.t - a.t : 1, u = b ? Math.max(0, (t - a.t) / h) : 0
  const da = c.d?.[i], db = c.d?.[i + 1], k = b ? ease[b.e](u) : 0, uu = u * u, v = 1 - u
  for (let n = 0; n < N; n++) {
    if (only >= 0 && partOf[n] !== only) continue
    const p = a.v[n]!, q = b ? b.v[n]! : p
    out[n] = da && db ? (1 + 2 * u) * v * v * p + u * v * v * h * da[n]! + uu * (3 - 2 * u) * q - uu * v * h * db[n]! : p + (q - p) * k
  }
}
