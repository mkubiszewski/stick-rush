import type { Device, Pads } from '../input/pads'
import type { Simulation } from '../sim/adapter'
import type { Inputs, SimState } from '../sim/types'

/** Where a match comes from: this machine, a rollback link, a recording. The loop and the picture do not care. */
export interface Session {
  readonly sim: Simulation
  readonly state: SimState
  /** Seats controlled from this machine. */
  readonly mine: readonly number[]
  readonly canPause: boolean
  /** Seat → how far a late correction moved it, for the picture to smooth out. */
  readonly slide?: readonly [number, number][]
  /** How fast time runs, 1 when absent. */
  readonly pace?: number
  /** Advances one fixed tick. False when it has to wait (a peer too far behind). */
  advance(): boolean
  close(): void
}
export type Driver = { device: Device } | { bot: number } | { mind: (s: SimState, id: number) => number } | { idle: true; mode: 'still' | 'blocks' }

export class LocalSession implements Session {
  readonly sim: Simulation; readonly state: SimState; readonly mine: number[]; readonly canPause = true
  readonly drivers: Driver[]
  private readonly pads: Pads; private readonly minds: Record<number, object> = {}; private readonly taken: Device[]
  constructor(sim: Simulation, state: SimState, pads: Pads, drivers: Driver[]) {
    this.sim = sim; this.state = state; this.pads = pads; this.drivers = drivers
    this.mine = drivers.flatMap((d, i) => ('device' in d ? [i] : [])); this.taken = drivers.flatMap((d) => ('device' in d ? [d.device] : []))
  }
  advance(): boolean {
    const s = this.state, inputs: Inputs = {}
    this.drivers.forEach((d, i) => {
      if ('device' in d) inputs[i] = this.pads.read(d.device, this.taken)
      else if ('bot' in d) inputs[i] = this.sim.think(s, i, (this.minds[i] ??= {}), d.bot)
      else if ('mind' in d) inputs[i] = { b: d.mind(s, i) }
      else inputs[i] = { b: d.mode === 'blocks' ? 64 : 0 }
    })
    // Opponents the rules bring in themselves (waves) think at a level that rises with the wave.
    for (const p of s.players) if (p.id >= this.drivers.length) inputs[p.id] = this.sim.think(s, p.id, (this.minds[p.id] ??= {}), Math.min(2, s.round / 5 | 0))
    this.pads.settle()
    this.sim.step(s, inputs)
    return true
  }
  close(): void { this.pads.clear() }
}
