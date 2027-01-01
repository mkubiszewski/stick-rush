import { Spring } from '../anim/spring'
import type { SimState } from '../sim/types'

export const WORLD_W = 1280, WORLD_H = 720
/** A value that glides to where it is sent and stops there without running past. */
class Glide {
  x: number; was: number; private v = 0
  constructor(x: number) { this.x = this.was = x }
  to(goal: number, pace: number): void { this.was = this.x; const d = this.x - goal, s = this.v + pace * d, e = Math.exp(-pace); this.v = (this.v - pace * s) * e; this.x = goal + (d + s) * e }
  set(x: number): void { this.x = this.was = x; this.v = 0 }
  at(a: number): number { return this.was + (this.x - this.was) * a }
}
/**
 * Frames everyone who matters with as little movement as possible. Evaluated per tick and drawn between ticks.
 * The frame is a decision, not a reaction: it opens as soon as somebody needs room, but closes only when the fight
 * has really moved together, so two people circling each other do not make the picture breathe.
 */
export class Camera {
  private readonly gx = new Glide(640); private readonly gy = new Glide(400); private readonly gh = new Glide(720)
  private goal = 720; private level = 400; private calm = 0; private seed = 0; private shake = 0; private lead = 0
  /** A blow pushes the picture the way it went, once, and it swings back; a great one also brings it closer for a moment. */
  private readonly kickX = new Spring(0.52, 0.68); private readonly kickY = new Spring(0.52, 0.68); private readonly punch = new Spring(0.23, 0.88)
  private focus = { x: 0, left: 0, pull: 0.16 }
  aspect = 16 / 9
  /** 0 turns shake, kicks and zoom punches off. */
  motion = 1
  /** How close the camera may come: phones use less of the world so fighters stay readable. */
  closest = 440
  /** How far the arena reaches. In one wider than a screen only the player is followed, with a look ahead. */
  wide = WORLD_W
  /** Fixed framing for the screen where fighters are chosen: [x, y, height]. */
  still: [number, number, number] | null = null
  readonly view = { x: 640, y: 400, h: 720, sx: 0, sy: 0 }

  get x(): number { return this.gx.x }
  get y(): number { return this.gy.x }
  get h(): number { return this.gh.x }
  hit(power: number, dx = 0, dy = 0): void {
    const cap = Math.min(14, power)
    this.kickX.v = Math.max(-10, Math.min(10, this.kickX.v + dx * cap * 0.82))
    this.kickY.v = Math.max(-8, Math.min(8, this.kickY.v + dy * cap * 0.78))
    // Light jabs keep the image razor sharp; heavy blows and finishers add controlled tremor and focal zoom-in.
    if (power > 5.2) {
      this.shake = Math.min(7.2, Math.max(this.shake, (power - 4.6) * 0.76))
      this.punch.v = Math.min(0.036, this.punch.v + Math.min(0.026, (power - 4.2) * 0.0026))
    }
  }
  /** Something decided the exchange here: the frame leans towards it for a moment. */
  look(x: number, ticks: number, pull = 0.18): void { this.focus.x = x; this.focus.left = Math.max(this.focus.left, ticks); this.focus.pull = Math.max(this.focus.pull, pull) }
  cut(s: SimState): void { const [x, y, h] = this.frame(s); this.goal = h; this.level = y; this.gx.set(x); this.gy.set(y); this.gh.set(h); this.calm = 0; this.shake = 0; this.kickX.clear(); this.kickY.clear(); this.punch.clear(); this.focus.left = 0 }
  follow(s: SimState): void {
    this.seed++
    const frozen = s.freeze > 0 && s.phase === 'fight'
    // Damp shake a touch slower while impact freeze holds so the weight lands, then settle briskly.
    this.shake = this.shake < 0.14 ? 0 : this.shake * (frozen ? 0.91 : 0.83)
    this.kickX.step(); this.kickY.step(); this.punch.step()
    if (this.punch.x > 0.068) this.punch.x = 0.068
    if (this.still) { const [x, y, h] = this.still; this.gx.set(x); this.gy.set(y); this.gh.set(h); return }
    const [x, y, h] = this.frame(s)
    this.decide(h, y)
    const wider = this.goal > this.gh.x
    let near = 0
    if (this.focus.left > 0) {
      if (!frozen) this.focus.left--
      const fade = Math.min(1, this.focus.left / 12)
      near = (this.focus.x - x) * this.focus.pull * fade * this.motion
      if (this.focus.left === 0) this.focus.pull = 0.16
    }
    this.gx.to(this.inside(x + near, this.gh.x), 0.125)
    this.gy.to(Math.max(this.goal / 2 - 40, Math.min(WORLD_H - this.goal / 2, this.level)), 0.105)
    this.gh.to(this.goal, wider ? 0.135 : 0.062)
  }
  /** Opens at once with some room to spare; closes when the room is really spare, or after a while of standing still. */
  private decide(h: number, y: number): void {
    this.calm = Math.abs(h - this.goal) < 12 ? 0 : this.calm + 1
    if (h > this.goal) { this.goal = Math.min(WORLD_H, h * 1.05); this.calm = 0 } else if (h < this.goal * 0.8 || this.calm > 100) { this.goal = h; this.calm = 0 }
    if (Math.abs(y - this.level) > 14 || this.calm === 0 || this.calm % 30 === 29) this.level = y
  }
  private inside(x: number, h: number): number { const w = h * this.aspect; return w >= this.wide ? this.wide / 2 : Math.max(w / 2, Math.min(this.wide - w / 2, x)) }
  /** Middle and height of the picture everybody fits in. */
  private frame(s: SimState): [number, number, number] {
    const long = this.wide > WORLD_W
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (let i = 0; i < s.players.length; i++) {
      const p = s.players[i]!
      if (p.dead && p.id >= s.roster.length || long && p.id) continue
      const x = Math.max(-80, Math.min(this.wide + 80, p.x)), y = Math.max(0, Math.min(WORLD_H + 40, p.y))
      // A look ahead belongs to the long arena, where the player runs somewhere; in a duel both edges are fighters already.
      if (long) this.lead += (Math.max(-260, Math.min(260, p.stun ? 0 : p.vx * 26)) - this.lead) * 0.08; else this.lead = 0
      x0 = Math.min(x0, x, x + this.lead); x1 = Math.max(x1, x, x + this.lead); y0 = Math.min(y0, y - 80); y1 = Math.max(y1, y)
    }
    if (x0 > x1) { x0 = 400; x1 = 880; y0 = 300; y1 = 600 }
    const final = (s.phase === 'outro' || s.phase === 'end') && s.won.length === 1
    if (final) { const p = s.players.find((q) => q.id === s.won[0]); if (p) { x0 = p.x - 86; x1 = p.x + 86; y0 = p.y - 108; y1 = p.y } }
    const near = long ? Math.max(560, this.closest) : final ? this.closest * 0.78 : this.closest
    const h = Math.max(near, Math.min(WORLD_H, Math.max((x1 - x0 + 270) / this.aspect, y1 - y0 + 210)))
    return [this.inside((x0 + x1) / 2, h), Math.max(h / 2 - 40, Math.min(WORLD_H - h / 2, y1 - y0 > h * 0.55 ? (y0 + y1) / 2 - h * 0.04 : y1 - h * 0.25)), h]
  }
  blend(a: number): void {
    const v = this.view, m = this.motion, t = this.seed + a
    v.h = this.gh.at(a) * (1 - Math.max(0, Math.min(0.068, this.punch.x)) * m)
    v.x = this.gx.at(a); v.y = this.gy.at(a)
    v.sx = (Math.sin(t * 1.9) * this.shake * 0.48 + this.kickX.x) * m
    v.sy = (Math.cos(t * 2.3) * this.shake * 0.52 + this.kickY.x) * m
  }
}
