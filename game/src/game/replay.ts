import type { Simulation } from '../sim/adapter'
import type { SimState } from '../sim/types'
import type { Session } from './session'

const KEEP = 210, AFTER = 70
/** Remembers the last moments of a match, so its final blow can be seen once more. */
export class Film {
  frames: SimState[] = []; peak = 0; private late = 0; private round = -1
  record(sim: Simulation, s: SimState): void {
    if (s.phase !== 'fight' && s.phase !== 'outro') return
    if (s.round !== this.round) { this.round = s.round; this.clear(); this.round = s.round }
    if (s.phase === 'outro') { if (!this.late) { this.late = 1; this.peak = this.frames.length } else if (!s.freeze) this.late++; if (this.late > AFTER) return }
    this.frames.push(sim.save(s)); if (this.frames.length > KEEP) { this.frames.shift(); this.peak-- }
  }
  clear(): void { this.frames = []; this.late = 0; this.round = -1; this.peak = 0 }
  get ready(): boolean { return this.frames.length > 40 && this.late > 0 }
}
/** Plays recorded states through the same picture, slowest around the blow. */
export class ReplaySession implements Session {
  readonly mine: number[] = []; readonly canPause = true; state: SimState; private at = 0
  constructor(readonly sim: Simulation, private readonly film: readonly SimState[], private readonly peak: number, private readonly over: () => void) { this.state = this.shown(0) }
  private shown(i: number): SimState { const s = this.film[i]!; return s.phase === 'fight' ? s : { ...s, phase: 'fight' } }
  get pace(): number { return this.at > this.peak - 24 && this.at < this.peak + 16 ? 0.3 : 0.75 }
  advance(): boolean {
    if (this.at + 1 >= this.film.length) { this.over(); return false }
    this.state = this.shown(++this.at); return true
  }
  close(): void { /* nothing is held */ }
}
