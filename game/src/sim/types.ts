/** Shapes of the legacy simulation state that the new code reads. The state itself stays plain JSON. */
export interface FxEvent {
  id: number; at: number; t: string; x: number; y: number
  a?: number; b?: number; n?: number; k?: string; big?: number; c?: number; d?: number; w?: number; r?: number
}
export interface Act {
  k: string; age: number; hit: boolean; ang: number; hits: number[]
  at?: [number, number]; len?: number; spin?: number; to?: number; x?: number; y?: number
}
export interface Body {
  id: number; team: number; x: number; y: number; vx: number; vy: number; w: number; h: number; f: 1 | -1; aim: number
  hp: number; max: number; jumps: number; coy: number; buf: number; wall: number; ground: number; ride: number
  stun: number; inv: number; guard: number; stam: number; dash: number; dashDir: number; chase: number; act: Act | null; calm: number
  gun: { k: string; n: number } | null; frozen: number; burn: number; cold: number; dead: boolean; run: number
  kd: number; down: number; stick: number; splat: number; zone: string; held: number; lock: number; pace: number; rage: number
  silk: number; tie: number; tied: number; grip: number; flung: number; fall: number; flow: number; bump: number; bumpT: number
  talk: number; boss: boolean; kind?: string; st: Record<string, number>
  /** Controller channels, see controller.ts. Absent until the body first moves. */
  own?: number; ownAt?: number; shove?: number
}
export interface Shot { id?: number; k: string; x: number; y: number; vx: number; vy: number; r: number; a?: number }
export interface Item { x: number; y: number; k: string; vy: number }
export interface Seat {
  id: number; name: string; bot: boolean; level: number; fighter: number; wins: number; rage: number; wear?: number[]
  tally: Record<string, number>
}
export interface SimState {
  v: number; seed: number; tick: number; time: number; phase: string; wait: number; mode: string; goal: number; round: number
  map: number; kind: string; blocks: number[]; players: Body[]; pads: Record<number, { b: number; tap: number; a: number | null }>
  shots: Shot[]; items: Item[]; fx: FxEvent[]; serial: number; freeze: number; slow?: number; walls: [number, number]
  won: number[]; roster: Seat[]; ready: number[]; scene: unknown; flood: number; twist: string
}
export type Solid = [number, number, number, number, number, number[]?]
export interface ArenaMap {
  name: string; theme: number; decor?: string; arena?: boolean; yard?: boolean; w?: number; base?: number; sky?: string; night?: boolean; gravity?: number; level?: number
  spawn: [number, number][]; solids: Solid[]; hooks: [number, number][]; saws?: number[][]
}
export interface WorldSolid { x: number; y: number; w: number; h: number; t: number; i: number; dx: number; dy: number }
export interface PadInput { b: number; a?: number | null }
export type Inputs = Record<number, PadInput>
/** What a player wears: trail of blows, sign of a knock-out, title, outfit. Shown only, never read by the rules. */
export type Wear = [number, number, number, number]
export interface RosterEntry { name: string; bot?: boolean; level?: number; fighter?: number; wear?: Wear }
export interface MatchOptions { roster: RosterEntry[]; mode?: string; goal?: number; seed?: number; arena?: number }

export interface BrawlApi {
  bits: Record<string, number>; limit: number
  create(o: MatchOptions): SimState
  step(s: SimState, i?: Inputs): void
  solids(s: SimState): WorldSolid[]
  saws(s: SimState): { x: number; y: number; r: number }[]
  again(s: SimState, id: number): void
  escape(s: SimState, p: Body): number
}
export interface GearApi { moves: Record<string, (number | string)[]>; fighters: { name: string; text: string; hat: string }[]; titles: Record<string, string>; cards: Card[]; twists: Record<string, unknown>; kinds: Record<string, unknown> }
export interface Card { name: string; text: string; icon: string; curse: boolean }
export interface BotApi { think(s: SimState, id: number, mem: object, level?: number): PadInput }

export interface MoverEnv {
  ice(p: Body): boolean; turbo(s: SimState): boolean; light(s: SimState): boolean; wide(s: SimState): boolean
  sprint(s: SimState, p: Body): number; vault(s: SimState, p: Body, dir: number): boolean
  trick(p: Body): void; emit(s: SimState, t: string, x: number, y: number, extra?: object): void
}
export interface Mover {
  walk(env: MoverEnv, s: SimState, p: Body, dir: number, b: number, tap: number): void
  leap(env: MoverEnv, s: SimState, p: Body, b: number, dir: number): void
}
