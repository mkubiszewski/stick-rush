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
  // Almost nothing, then everything: the shape of a blow.
  snap: (t) => (t < 0.35 ? t * 0.2 : 0.07 + 0.93 * (1 - (1 - (t - 0.35) / 0.65) ** 4)),
  over: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
  hold: (t) => (t < 1 ? 0 : 1),
}
export type Hand = 'fist' | 'open'
export type Mood = 'calm' | 'fierce' | 'hurt' | 'blink' | 'smile' | 'talk' | 'sad' | 'awe'
export interface Marks { a: Hand; b: Hand; mood: Mood }
export interface Frame { t: number; v: Float32Array; e: Ease; m: Marks }
export interface Clip { frames: Frame[]; loop: boolean; end: number; plant: boolean }

export type Row = [t: number, key: Key, ease?: Ease, marks?: Partial<Marks>]
/** Each row starts from the row before it, so a key states only what moves. */
export function clip(base: Key, rows: Row[], o: { loop?: boolean; plant?: boolean } = {}): Clip {
  const cur = new Float32Array(N)
  let m: Marks = { a: 'fist', b: 'fist', mood: 'calm' }
  const put = (k: Key) => { for (const c in k) cur[at[c as Channel]] = k[c as Channel]! }
  put(base)
  const frames = rows.map(([t, key, e = 'io', marks]) => { put(key); m = { ...m, ...marks }; return { t, v: cur.slice(), e, m } })
  return { frames, loop: !!o.loop, end: frames.at(-1)!.t, plant: !!o.plant }
}
/** Writes the pose at time t into `out` and returns the marks of the key that is on screen. */
export function sample(c: Clip, t: number, out: Float32Array): Marks {
  const f = c.frames
  if (c.loop) t = ((t % c.end) + c.end) % c.end
  let i = 0
  while (i < f.length - 1 && f[i + 1]!.t <= t) i++
  const a = f[i]!, b = f[i + 1]
  if (!b) { out.set(a.v); return a.m }
  const u = Math.max(0, (t - a.t) / (b.t - a.t)), k = ease[b.e](u)
  for (let n = 0; n < N; n++) out[n] = a.v[n]! + (b.v[n]! - a.v[n]!) * k
  return u > 0.5 ? b.m : a.m
}
