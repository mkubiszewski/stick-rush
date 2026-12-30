import type { StoryBody, StoryState } from './types'

interface Moving { id: number; x: number; y: number }
interface Was { x: number; y: number; at: number }
/** A copy of the state for the eye: every body, board and thing stands between its last two places. The rules never see it. */
export class Glide {
  private readonly was = new Map<string, Was>(); private readonly now = new Map<string, Was>(); private time = 0
  private readonly shells = new Map<string, Record<string, unknown>>()
  clear(): void { this.was.clear(); this.now.clear(); this.shells.clear() }
  private note(k: string, q: Moving): void {
    const n = this.now.get(k)
    if (!n) { this.now.set(k, { x: q.x, y: q.y, at: this.time }); this.was.set(k, { x: q.x, y: q.y, at: this.time }); return }
    const w = this.was.get(k)!, far = Math.abs(n.x - q.x) + Math.abs(n.y - q.y) > 120
    w.x = far ? q.x : n.x; w.y = far ? q.y : n.y; n.x = q.x; n.y = q.y; n.at = this.time
  }
  tick(s: StoryState): void {
    this.time++
    for (const p of s.players) this.note('p' + p.id, p)
    for (const q of s.saga.props) this.note('t' + q.id, q)
    for (const q of s.saga.solids) this.note('s' + q.id, q)
    if (this.time % 120 === 0) for (const [k, n] of this.now) if (n.at < this.time) { this.now.delete(k); this.was.delete(k); this.shells.delete(k) }
  }
  private copy<T extends Moving>(kind: string, q: T, a: number): T {
    const k = kind + q.id, w = this.was.get(k)
    if (!w || w.x === q.x && w.y === q.y) return q
    let o = this.shells.get(k)
    if (!o) { o = {}; this.shells.set(k, o) }
    for (const n in o) if (!(n in q)) delete o[n]
    Object.assign(o, q); o.x = w.x + (q.x - w.x) * a; o.y = w.y + (q.y - w.y) * a
    return o as unknown as T
  }
  at(s: StoryState, a: number): StoryState {
    const g = s.saga
    return { ...s, players: s.players.map((p) => this.copy<StoryBody>('p', p, a)), saga: { ...g, props: g.props.map((q) => this.copy('t', q, a)), solids: g.solids.map((q) => this.copy('s', q, a)) } }
  }
}
