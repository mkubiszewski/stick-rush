import type { SimState } from '../sim/types'

export const WORLD_W = 1280, WORLD_H = 720
/** Frames everyone who matters with as little movement as possible. Evaluated per tick and drawn between ticks. */
export class Camera {
  x = 640; y = 400; h = 720
  private px = 640; private py = 400; private ph = 720
  private shake = 0; private seed = 0; private kickX = 0; private kickY = 0; private punch = 0
  aspect = 16 / 9
  /** 0 turns shake and zoom punches off. */
  motion = 1
  /** How close the camera may come: phones use less of the world so fighters stay readable. */
  closest = 440
  /** How far the arena reaches. In one wider than a screen only the player is followed, with a look ahead. */
  wide = WORLD_W
  /** Fixed framing for the screen where fighters are chosen: [x, y, height]. */
  still: [number, number, number] | null = null
  readonly view = { x: 640, y: 400, h: 720, sx: 0, sy: 0 }

  hit(power: number, dx = 0, dy = 0): void {
    this.shake = Math.min(16, Math.max(this.shake, power)); this.kickX += dx * power * 0.6; this.kickY += dy * power * 0.6
    if (power > 6) this.punch = Math.min(0.09, power * 0.006)
  }
  cut(s: SimState): void { this.follow(s, 1); this.px = this.x; this.py = this.y; this.ph = this.h }
  follow(s: SimState, k = 0.085): void {
    this.px = this.x; this.py = this.y; this.ph = this.h
    this.shake *= 0.86; this.kickX *= 0.78; this.kickY *= 0.78; this.punch *= 0.8; this.seed++
    if (this.shake < 0.15) this.shake = 0
    if (this.still) { [this.x, this.y, this.h] = this.still; return }
    const long = this.wide > WORLD_W
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (const p of s.players) {
      if (p.dead && p.id >= s.roster.length || long && p.id) continue
      const reach = long ? 260 : 60, lead = p.stun ? 0 : Math.max(-reach, Math.min(reach, p.vx * (long ? 26 : 9)))
      const x = Math.max(-80, Math.min(this.wide + 80, p.x)), y = Math.max(0, Math.min(WORLD_H + 40, p.y))
      x0 = Math.min(x0, x + Math.min(0, lead)); x1 = Math.max(x1, x + Math.max(0, lead)); y0 = Math.min(y0, y - 90); y1 = Math.max(y1, y)
    }
    if (x0 > x1) { x0 = 400; x1 = 880; y0 = 300; y1 = 600 }
    const final = (s.phase === 'outro' || s.phase === 'end') && s.won.length === 1
    if (final) { const p = s.players.find((q) => q.id === s.won[0]); if (p) { x0 = p.x - 90; x1 = p.x + 90; y0 = p.y - 110; y1 = p.y } }
    const near = long ? Math.max(560, this.closest) : final ? this.closest * 0.8 : this.closest
    const h = Math.max(near, Math.min(WORLD_H, Math.max((x1 - x0 + 250) / this.aspect, y1 - y0 + 210)))
    const w = h * this.aspect
    const tx = w >= this.wide ? this.wide / 2 : Math.max(w / 2, Math.min(this.wide - w / 2, (x0 + x1) / 2))
    const ty = Math.max(h / 2 - 40, Math.min(WORLD_H - h / 2, y1 - y0 > h * 0.55 ? (y0 + y1) / 2 - h * 0.04 : y1 - h * 0.25))
    this.h += (h - this.h) * (h > this.h ? k * 1.5 : k * 0.55); this.x += (tx - this.x) * k; this.y += (ty - this.y) * k
  }
  blend(a: number): void {
    const v = this.view, m = this.motion, t = this.seed + a
    v.h = (this.ph + (this.h - this.ph) * a) * (1 - this.punch * m)
    v.x = this.px + (this.x - this.px) * a; v.y = this.py + (this.y - this.py) * a
    v.sx = (Math.sin(t * 2.1) * this.shake * 0.7 + this.kickX) * m; v.sy = (Math.cos(t * 2.7) * this.shake * 0.7 + this.kickY) * m
  }
}
