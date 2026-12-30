import type { FxEvent, SimState } from '../sim/types'

/**
 * Hands every event of the rules to sight and sound exactly once.
 * After a rollback the same moment is simulated again and its events come back, possibly a tick or two away
 * and under other numbers. An event counts as already shown when the same thing happened to the same body nearby in time.
 */
export class Cues {
  private readonly seen: { t: string; a: number; k: string; at: number }[] = []
  private readonly slack: number
  constructor(slack = 3) { this.slack = slack }
  take(s: SimState, show: (e: FxEvent) => void): void {
    while (this.seen.length && this.seen[0]!.at < s.tick - 40) this.seen.shift()
    for (const e of s.fx) {
      if (s.tick - e.at > 10) continue
      const a = e.a ?? -1, k = e.k ?? ''
      let old = false
      for (const q of this.seen) if (q.t === e.t && q.a === a && q.k === k && Math.abs(q.at - e.at) <= (q.at === e.at ? 0 : this.slack) && !this.twice(s, e, q.at)) { old = true; break }
      if (old) continue
      this.seen.push({ t: e.t, a, k, at: e.at }); show(e)
    }
  }
  /** Two equal events in the current timeline really are two. */
  private twice(s: SimState, e: FxEvent, at: number): boolean {
    if (at === e.at) return false
    for (const o of s.fx) if (o !== e && o.t === e.t && o.at === at && (o.a ?? -1) === (e.a ?? -1) && (o.k ?? '') === (e.k ?? '')) return true
    return false
  }
  reset(): void { this.seen.length = 0 }
}
