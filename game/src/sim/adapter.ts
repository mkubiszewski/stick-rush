import { createLegacy } from 'virtual:legacy-sim'
import { newArenas } from './arenas'
import { controllerV2 } from './controller'
import { detMath } from './detmath'
import type { ArenaMap, Body, Card, Inputs, MatchOptions, PadInput, SimState, WorldSolid } from './types'

/** Rule sets a match can run on. Peers must agree on this before the first tick. */
export type SimVersion = 1 | 2
export const LATEST: SimVersion = 2

export const Btn = { LEFT: 1, RIGHT: 2, UP: 4, DOWN: 8, JUMP: 16, HIT: 32, GUARD: 64, THROW: 128, TAUNT: 256, HEAVY: 512, FURY: 1024 } as const

/** Everything outside `sim/` talks to the rules through this, never to the legacy globals. */
export interface Simulation {
  /** The rules themselves, for the bookkeeping of the modes that is written against them. */
  readonly rules: Rules
  readonly version: SimVersion
  readonly arenas: readonly ArenaMap[]
  readonly pitch: number
  readonly fighters: readonly { name: string; text: string; hat: string }[]
  readonly moves: Record<string, (number | string)[]>
  readonly cards: readonly Card[]
  readonly titles: Readonly<Record<string, string>>
  readonly twists: Readonly<Record<string, unknown>>; readonly kinds: Readonly<Record<string, unknown>>
  create(o: MatchOptions): SimState
  step(s: SimState, inputs: Inputs): void
  solids(s: SimState): WorldSolid[]
  saws(s: SimState): { x: number; y: number; r: number }[]
  rematch(s: SimState, id: number): void
  think(s: SimState, id: number, mind: object, level: number): PadInput
  save(s: SimState): SimState
  hash(s: SimState): number
}

/** Structured copy of a JSON-shaped value. Several times faster than JSON or structuredClone on this state. */
function copy<T>(v: T): T {
  if (v === null || typeof v !== 'object') return v
  if (Array.isArray(v)) { const out = new Array(v.length); for (let i = 0; i < v.length; i++) out[i] = copy(v[i]); return out as T }
  const out: Record<string, unknown> = {}
  for (const k in v) out[k] = copy((v as Record<string, unknown>)[k])
  return out as T
}

const cell = new DataView(new ArrayBuffer(8))
const mix = (h: number, v: number): number => {
  cell.setFloat64(0, v)
  h = Math.imul(h ^ cell.getInt32(0), 0x01000193)
  return Math.imul(h ^ cell.getInt32(4), 0x01000193)
}
const watched: (keyof Body)[] = ['x', 'y', 'vx', 'vy', 'hp', 'stun', 'inv', 'ground', 'rage', 'stam', 'down', 'held']

type Rules = ReturnType<typeof createLegacy>
/** One interface over a set of rules. `seed` turns the shared dice before a bot thinks. */
export function adapt({ Arenas, Gear, Brawl, Bot }: Rules, version: SimVersion, seed: (n: number) => void): Simulation {
  return {
    rules: { Arenas, Gear, Brawl, Bot }, version, arenas: Arenas.maps, pitch: Arenas.pitch, fighters: Gear.fighters, moves: Gear.moves, cards: Gear.cards, titles: Gear.titles, twists: Gear.twists, kinds: Gear.kinds,
    create: (o) => Brawl.create(o),
    step: (s, i) => Brawl.step(s, i),
    solids: (s) => Brawl.solids(s),
    saws: (s) => Brawl.saws(s),
    rematch: (s, id) => Brawl.again(s, id),
    think(s, id, mind, level) {
      // Seeded per tick and seat, so a recorded match replays the same bot.
      seed((s.seed ^ Math.imul(s.tick + 1, 0x9e3779b1) ^ Math.imul(id + 7, 0x85ebca6b)) >>> 0)
      return Bot.think(s, id, mind, level)
    },
    save: copy,
    hash(s) {
      let h = mix(mix(0x811c9dc5, s.tick), s.seed)
      for (const p of s.players) for (const k of watched) h = mix(h, p[k] as number)
      for (const b of s.blocks) h = mix(h, b)
      return h >>> 0
    },
  }
}
/** Shared trigonometry with its own seeded dice. */
export function dicedMath(): { math: ReturnType<typeof detMath>; seed(n: number): void } {
  let dice = 1
  return { math: detMath(() => { dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0; return dice / 4294967296 }), seed: (n) => { dice = n } }
}
export function createSimulation(version: SimVersion = LATEST): Simulation {
  const { math, seed } = dicedMath()
  // Version 1 keeps the legacy movement bit for bit apart from the shared trigonometry.
  return adapt(createLegacy(math, version === 2 ? controllerV2 : null, version === 2 ? newArenas : []), version, seed)
}
