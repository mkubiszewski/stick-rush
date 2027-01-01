import type { Body, SimState } from '../sim/types'

/** Shapes of the scenario engine that the picture, the sound and the interface read. */
export type Line = [who: string, text: string, mood?: string]
export interface StoryProp { id: number; k: string; x: number; y: number; w?: number; h?: number; high?: number; got?: number; silk?: number; front?: number; mid?: number; who?: string }
export interface Hazard { k: string; x: number; y: number; w: number; h: number; age: number; warn: number; live: number; dmg: number; vx: number }
export interface Say { k: string; i: number; t: number; by: number }
export interface Saga {
  b: { k: string; t: number } | null; on: boolean; l: number; r: number; time: number; snap?: number; still?: number
  haz: Hazard[]; food: { x: number; y: number }[]; props: StoryProp[]; solids: { id: number; x: number; y: number; w: number; h: number; t: number }[]
  say: Say | null; cue: string | null; tip: string; tipAt: number; wall: { x: number } | null; wind: number; goal: number | null
  cam: { x?: number; y?: number; z?: number; k?: number; free?: number; far?: number } | null
  veil: { t: number; to?: string; again?: number; line?: string; col?: string; end?: number } | null
  card: { a: string; b: string; at: number } | null; hush: number; tune: string; mood: number; bpm: number; keys: string[] | null; near: number; palm: { to: number } | null; why?: string
}
export interface World { v: number; at: string; beat: string; f: Record<string, unknown>; hab: Record<string, unknown> & { skips?: number }; done: string[]; ends: string[]; hp: number; falls: number; tries: number; clock: number; back: { at: string; beat: string } | null; last?: string }
export interface StoryBody extends Body {
  npc?: number; pose?: string; hide?: number; tag?: string; look?: string; hold?: string; shoes?: number; luggage?: number; wet?: number; give?: number; palm?: number; back?: number | boolean
  warn?: number; broken?: number; stance?: number; meek?: number; named?: number; poise?: number; poiseMax?: number; cover?: number
  part?: { st: string; a: number; v: number } | null
}
export interface StoryState extends SimState {
  players: StoryBody[]; saga: Saga; world: World; grade: string; ending?: string
  talk: { key: string; i: number; age: number; wait?: number } | null
  menu: { k: string; title: string; at: number; age: number; items: [string, unknown][] } | null
  picks: { id: number; at: number; done: number }[]
}
export interface Saved { v: 3; world: World; cards: number[][] }
export interface Door { k: string; name: string; side?: number; near?: string; done: boolean; here: boolean; open: boolean }
export interface Look { name: string; col: string; hat: string; arms?: number }
export interface SagaApi {
  tales: Record<string, { id: string; name: string; tips: Record<string, string>; lines: Record<string, Line[]>; people: Record<string, unknown[]>; foes: Record<string, { col: string; hat: string; size: number; boss?: boolean }>; beats: Record<string, { map?: string }>; first: string; notes?: (w: World) => ([string, string] | null)[]; knot?: boolean }>
  cast: { people: Record<string, unknown[]>; foes: Record<string, { col: string; hat: string; size: number }>; grades: Record<string, unknown[]>; order: string[]; sides: string[] }
  look(s: StoryState, who: string): Look
  lines(s: StoryState, key: string): Line[] | undefined
  fresh(): World
  sound(k: unknown): boolean
  older(k: unknown): boolean
  progress(w: World): number
  doors(w: World): Door[]
  visit(s: StoryState, k: string): boolean
  home(s: StoryState): boolean
  rewind(s: StoryState, k: string): boolean
  next(s: StoryState, skip?: boolean): void
  choose(s: StoryState, n: number): void
  useful(s: StoryState, p: StoryBody): { x: number; y: number; label: string } | null
  floorAt(s: StoryState, x: number, from?: number): number | null
  def(s: StoryState, p: { kind?: string }): { title?: string; sub?: string; col: string; size: number; phases?: unknown[] }
}
