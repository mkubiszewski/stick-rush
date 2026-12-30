import type { Ticker } from 'pixi.js'
import type { View } from '../view/view'
import type { Session } from './session'

export const TICK = 1000 / 60
const MOST = 5
/** Fixed 60 Hz simulation under a screen of any refresh rate. */
export class Loop {
  session: Session | null = null
  paused = false
  onTick: (s: Session) => void = () => undefined
  private acc = 0; private readonly view: View
  /** Filled while measuring: milliseconds spent on simulation and on building the picture. */
  readonly cost = { sim: 0, view: 0, frames: 0 }
  constructor(view: View, ticker: Ticker) { this.view = view; ticker.add((t) => this.frame(Math.min(t.elapsedMS, 250))) }
  set(s: Session | null): void { this.session = s; this.acc = 0 }
  private frame(ms: number): void {
    const s = this.session
    if (!s) return
    const t0 = performance.now()
    let ran = 0
    if (!this.paused) {
      this.acc += ms
      while (this.acc >= TICK && ran < MOST) {
        if (!s.advance()) { this.acc = Math.min(this.acc, TICK); break }
        this.acc -= TICK; ran++
        this.view.tick(s.sim, s.state); this.onTick(s)
        if (this.session !== s) return
      }
      // After a long stall the game continues from now instead of racing to catch up.
      if (ran === MOST) this.acc = 0
    }
    const t1 = performance.now()
    this.view.render(this.paused ? 1 : Math.min(1, this.acc / TICK), this.paused ? 0 : ms / TICK, s.state, s.slide)
    this.cost.sim += t1 - t0; this.cost.view += performance.now() - t1; this.cost.frames++
  }
}
