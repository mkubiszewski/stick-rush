import type { Simulation } from '../sim/adapter'
import type { StoryBody, StoryState } from './types'

export interface Screen { w: number; h: number; touch: boolean; tall: boolean; pad: number; padH: number; left: boolean }
export interface Voice { who: string; p?: StoryBody; mood: string; open: boolean }
const { abs, max, min } = Math
const mid = (a: number[]): number => (max(...a) + min(...a)) / 2
/**
 * The camera of the campaign: looks ahead of a walk, stays inside a locked fight, comes close when somebody has something to say.
 * Runs once per tick; the picture is blended between ticks.
 */
export class Lens {
  x = 0; y = 0; z = 0
  motion = 1
  readonly view = { x: 0, y: 0, z: 1, sx: 0, sy: 0 }
  private px = 0; private py = 0; private pz = 1; private shake = 0; private kx = 0; private ky = 0; private t = 0; private snapped = 0; private shot = ''
  private after: { id: number; until: number } | null = null; private was: Voice | null = null; private talked = false
  screen: Screen = { w: 1280, h: 720, touch: false, tall: false, pad: 0, padH: 0, left: false }

  hit(power: number, dx = 0, dy = 0): void {
    const cap = min(14, power)
    if (power > 4.5) this.shake = min(10, max(this.shake, (power - 3.5) * 0.85))
    this.kx = max(-9, min(9, this.kx + dx * cap * 0.58))
    this.ky = max(-7, min(7, this.ky + dy * cap * 0.52))
  }
  reset(): void { this.z = 0; this.shake = this.kx = this.ky = 0; this.after = null; this.was = null }
  /** Screen the thumbs cover, turned to the side they are on. */
  private get side(): number { const s = this.screen; return s.touch && !s.tall ? (s.left ? -s.pad : s.pad) : 0 }
  private lift(floor: number, y: number, z: number): number { const s = this.screen; return s.touch && s.tall ? floor - (s.h / 2 - s.padH - 70) / z : y }

  tick(sim: Simulation, s: StoryState, voice: Voice | null, talkLines: (k: string) => number): void {
    this.px = this.x; this.py = this.y; this.pz = this.z; this.t++; this.shake *= 0.84; this.kx *= 0.78; this.ky *= 0.78
    if (this.shake < 0.15) this.shake = 0
    this.remember(s, voice)
    const snap = !this.z
    this.roam(sim, s, voice, snap, talkLines)
    if (snap || this.cutting) { this.px = this.x; this.py = this.y; this.pz = this.z; this.cutting = false }
  }
  private cutting = false
  /** After heavy words nobody cuts away at once: the lens stays with whoever has just heard them, until somebody moves. */
  private remember(s: StoryState, now: Voice | null): void {
    const was = this.was
    if (!now && was?.p && this.talked && ['sad', 'fear', 'awe', 'anger'].includes(was.mood)) {
      const by = was.p, o = s.roster[by.id] ? by : s.players.find((p) => s.roster[p.id] && !p.dead && abs(p.x - by.x) < 420)
      if (o) this.after = { id: o.id, until: this.t + 95 }
    }
    if (now) this.after = null
    this.was = now; this.talked = s.phase === 'talk'
  }
  private go(x: number, y: number, z: number, k: number, ky = k, kz = k): void { this.x += (x - this.x) * k; this.y += (y - this.y) * ky; this.z += (z - this.z) * kz }
  private roam(sim: Simulation, s: StoryState, voice: Voice | null, snap: boolean, talkLines: (k: string) => number): void {
    if (s.scene) return this.closeUp(s)
    if (voice?.p && this.staged(s, talkLines)) return this.direct(s, voice, snap)
    if (this.after && this.linger(s)) return
    const { w: W, h: H, touch, tall } = this.screen, v = s.saga, own = v.cam, all = s.players.filter((p) => s.roster[p.id] && !p.dead), at = all.length ? all : s.players.slice(0, 1)
    if (!at.length) return
    const talk = s.phase === 'talk' || s.phase === 'menu', xs = at.map((p) => p.x), first = xs[0]!, map = sim.arenas[s.map]!, base = map.base ?? 600
    if (talk) { const o = voice?.p ?? s.players.find((p) => p.boss && !p.dead); if (o && abs(o.x - first) < 1100) xs.push(o.x) }
    else for (const p of s.players) if (p.part && (p.part.st === 'fall' || p.part.st === 'climb') && !p.hide && abs(p.x - first) < 430) xs.push(p.x)
    const foes = s.players.filter((p) => p.team === 1 && !p.dead), boss = s.players.some((p) => p.boss && !p.dead), small = H < 480 ? 1.42 : 1
    const z0 = (talk ? 1.5 : boss ? 1.26 : v.on ? 1.6 : touch ? 1.16 : 1.04) * small * H / 720, pad = abs(this.side)
    const near = v.on && !v.wall && foes.length ? foes.map((p) => p.x).sort((a, b) => abs(a - mid(xs)) - abs(b - mid(xs)))[0] : undefined
    const reach = near === undefined ? 0 : max(near, ...xs) - min(near, ...xs), spread = max(...xs) - min(...xs), duel = near !== undefined && reach < 700
    const z = max(W / 1500, min(z0, (W - pad * 0.55) / (spread + 520), (W - pad) / (min(reach, 560) + 230)))
    let x = duel ? mid([near, ...xs]) : mid(xs) + (talk ? 0 : max(-150, min(150, at[0]!.vx * 26)) + (v.wall ? 120 : 0))
    const hw = W / z / 2, side = this.side * (talk ? 0 : v.on ? 0.5 : 0.4) / z, l = v.on ? v.l - 30 : 0, r = v.on ? v.r + 30 : map.w ?? 1280
    x = r - l < hw * 2 ? (l + r) / 2 + side : max(l + hw + min(0, side * 2), min(r - hw + max(0, side * 2), x + side))
    if (!talk && !tall) x = this.clear(duel ? [near, ...xs] : xs, x, z)
    const y0 = max(...at.map((p) => min(base + 40, p.y))), low = v.on ? max(y0, ...foes.filter((p) => abs(p.x - x) < hw && p.y <= 640 && p.y - y0 < H / z * 0.55).map((p) => p.y)) : y0
    const y = this.lift(low, max(min(y0 - (talk ? 70 : 130), base - H / z * (v.on || talk ? 0.27 : 0.29)), low + 34 - H / z / 2), z)
    const hard = snap || v.snap !== this.snapped, k = hard ? 1 : own?.k || 0.075
    this.snapped = v.snap as number; this.cutting = hard
    if (own && !talk) this.go(own.x === undefined ? x : own.x + (own.free ? 0 : side), own.y ?? y, own.z ? own.z * H / 720 * (H < 480 && !own.far ? 1.2 : 1) : z, k)
    else this.go(x, y, z, k, hard ? 1 : k * 0.8, hard ? 1 : k * 0.7)
  }
  /** Nobody who matters stands under the thumbs. */
  private clear(xs: number[], x: number, z: number): number {
    const { w: W, touch } = this.screen, w = this.side, rim = 46, hold = touch ? max(rim, W * 0.17) : rim, l = ((w < 0 ? rim : hold) - W / 2 - min(0, w)) / z, r = (W / 2 - (w < 0 ? hold : rim) - max(0, w)) / z
    const a = max(...xs) - r, b = min(...xs) - l
    return a > b ? mid(xs) : max(a, min(b, x))
  }
  private staged(s: StoryState, talkLines: (k: string) => number): boolean {
    if (s.talk && s.phase === 'talk') return true
    const v = s.saga
    if (v.cam || v.on || !(v.still || v.say && talkLines(v.say.k) > 1)) return false
    return s.players.every((p) => !s.roster[p.id] || abs(p.vx) < 1.2 && p.ground >= 0) && !s.players.some((p) => p.part && !p.hide)
  }
  /** Both people to begin with, then whoever speaks when the words weigh something. */
  private direct(s: StoryState, voice: Voice, snap: boolean): void {
    const { w: W, h: H } = this.screen, by = voice.p!, n = s.talk ? s.talk.i : s.saga.say?.i ?? 0, full = !!s.talk
    const to = s.players.filter((p) => !p.dead && !p.hide && p !== by && abs(p.x - by.x) < 420 && (s.roster[p.id] || p.npc)).sort((a, b) => Number(!!s.roster[b.id]) - Number(!!s.roster[a.id]) || abs(a.x - by.x) - abs(b.x - by.x))[0]
    const close = !to || n % 3 === 2 || ['anger', 'sad', 'fear', 'awe'].includes(voice.mood) && n > 0, base = H / 720 * (H < 480 ? 1.32 : 1.12), age = (s.talk ? s.talk.age : s.saga.say?.t) ?? 0
    const top = (full ? close ? 2.85 : 2.35 : close ? 2.2 : 1.9) * base * (1 + min(0.05, age / 2600)), z = close || !to ? top : max(W / 1500, min(top, (W - abs(this.side) * (full ? 0 : 0.6)) / (abs(to.x - by.x) + 230)))
    const x = (close || !to ? by.x + by.f * 30 : (by.x + to.x) / 2) + (full ? 0 : this.side * 0.45 / z), feet = close || !to ? by.y : max(by.y, to.y), tall = close && !(to && abs(to.x - by.x) < 190) || !to ? by.h : max(by.h, to.h)
    // Lift framing slightly during full-screen conversations on short phones so the bottom scroll never covers shoes or luggage.
    const liftBar = full ? H / z * (H < 480 ? 0.17 : 0.12) : H / z * 0.02
    const y = this.lift(feet - tall * 0.62, feet - tall * (close ? 0.72 : 0.58) + liftBar, z), shot = [by.id, close, s.round, s.talk?.key ?? s.saga.say?.k].join(), other = shot !== this.shot
    this.shot = shot
    // Cut cleanly only across wide jumps; glide smoothly between nearby speakers so dialogue feels directed, not jittery.
    const cut = snap || other && full && abs(x - this.x) * z > W * 0.42
    this.cutting = cut; this.go(x, y, z, cut ? 1 : 0.12, cut ? 1 : 0.11, cut ? 1 : 0.08)
  }
  private linger(s: StoryState): boolean {
    const p = s.players.find((q) => q.id === this.after!.id), { h: H } = this.screen
    if (this.t > this.after!.until || !p || p.dead || abs(p.vx) > 1 || p.act || p.ground < 0 || s.saga.cam || s.saga.on || s.phase !== 'fight') { this.after = null; return false }
    const z = 2.7 * H / 720 * (H < 480 ? 1.4 : 1.12)
    this.go(p.x + p.f * 16, this.lift(p.y - p.h * 0.62, p.y - p.h * 0.7 + H / z * 0.06, z), z, 0.05, 0.05, 0.035)
    return true
  }
  private closeUp(s: StoryState): void {
    const q = s.scene as { by: number; to: number }, a = s.players.find((p) => p.id === q.by), b = s.players.find((p) => p.id === q.to), { w: W, h: H, touch, tall, padH } = this.screen
    if (!a || !b) return
    const z = min(2.3 * H / 720, W / 420)
    this.go((a.x + b.x) / 2 + this.side * 0.42 / z, (a.y + b.y) / 2 - 62 + (touch && tall ? padH * 0.45 / z : 0), z, 0.14, 0.14, 0.1)
  }
  blend(a: number): void {
    const v = this.view, m = this.motion, t = this.t + a
    v.x = this.px + (this.x - this.px) * a; v.y = this.py + (this.y - this.py) * a; v.z = this.pz + (this.z - this.pz) * a
    v.sx = (Math.sin(t * 2.1) * this.shake * 0.7 + this.kx) * m; v.sy = (Math.cos(t * 2.7) * this.shake * 0.7 + this.ky) * m
  }
}
