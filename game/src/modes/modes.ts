import { createModes } from 'virtual:legacy-modes'
import type { Simulation } from '../sim/adapter'
import type { Body, FxEvent, Seat, SimState } from '../sim/types'
import type { Store } from '../store'

export interface Lesson { t: string; keys: string[]; tip: string; hold?: boolean; up?: boolean; hits?: boolean }
export interface Rival { name: string; fighter: number; level: number; goal: number; arena: number; place: string; say: string }
export interface Run { t: number; log: number[]; name?: string }
export interface RoadState { xp: number; lvl: number; wear: [number, number, number, number]; tasks: number[]; got: number[]; next: number; done: number; wins: number[]; matches: number; extra: string[] }
export interface Gain { xp: number; done: string[]; from: [number, number]; ups: number; news: string[] }
type Feats = Record<string, number>
export interface Feud { a: number; b: number; row: number; who: string; best: number; last: string[]; broke?: number }
/** The bookkeeping of the first release, typed where the new code touches it. */
export interface Modes {
  Solo: { rivals: Rival[]; lessons: Lesson[]; stars(s: SimState): number; start(): void; stop(): void; lesson(): Lesson | undefined; saw(e: FxEvent): void; tick(s: SimState): boolean; dummy(s: SimState, id: number): number; at(): number; passed(): boolean; on(): boolean; met(): Set<string>; next(s: SimState): string; stuck(): boolean }
  Course: { from: number; to: number; medals: [string, number][]; medal(t: number): string; tricks: { id: string; t: string }[]; start(rival: Run | null): void; saw(e: FxEvent, done: string[]): string; tick(p: Body | undefined): (Run & { lands: number }) | null; ended(r: Run & { lands: number }, done: string[]): string[]; ghost(): { path: [number, number][]; name: string; done: boolean } | null; gap(): number | null; pack(r: Run, name: string): string; unpack(text: string): Run | null; foe(): Run | null; on(): boolean; time(): number }
  Road: { need(l: number): number; kinds: string[]; looks: [string, number | string][][]; tasks: [string, number, string][]; how(n: number | string): string; open(p: RoadState, kind: number, i: number): boolean; clean(w: unknown): [number, number, number, number]; total(): number; owned(p: RoadState): number; report(r: Seat, feats: Feats, won: boolean, fighter: number): Feats; bring(p: RoadState, k: number): void; add(p: RoadState, rep: Feats, fighter: number): Gain; deed(p: RoadState, name: string): string[]; ahead(p: RoadState): { lvl: number; text: string } | null; sound(q: unknown): RoadState; note(book: object, winner: string, loser: string, score: [number, number, number]): Feud; duel(book: object, a: string, b: string): Feud; familyOf(k: string): string; lesson(hits: Feats | undefined): { what: string; share: number; how: string } | null }
}

/** Everything a player has gathered outside a single match. */
export class Progress {
  readonly modes: Modes
  road!: RoadState; tour: number[] = []; run: Run | null = null; tricks: string[] = []; school = false; flown = 0; feud: Record<string, object> = {}
  private readonly store: Store
  constructor(sim: Simulation, store: Store) { this.modes = createModes(sim.rules.Brawl, sim.rules.Arenas); this.store = store }
  async load(): Promise<void> {
    const [road, tour, run, tricks, school, flown, feud] = await Promise.all(['road', 'tour', 'run', 'tricks', 'school', 'flown', 'feud'].map((k) => this.store.progress(k)))
    const { Road, Solo, Course } = this.modes, q = run as Run | null
    this.road = Road.sound(road)
    this.tour = Solo.rivals.map((_, i) => { const n = Array.isArray(tour) ? Number(tour[i]) : 0; return n > 0 && n < 4 ? n | 0 : 0 })
    // A stored run passes the same check as one that came in a link.
    this.run = q && typeof q.t === 'number' && Array.isArray(q.log) ? Course.unpack(Course.pack(q, '')) : null
    this.tricks = Array.isArray(tricks) ? Course.tricks.map((k) => k.id).filter((k) => tricks.includes(k)) : []
    this.school = !!school; this.flown = Number(flown) | 0; this.feud = feud && typeof feud === 'object' && !Array.isArray(feud) ? (feud as Record<string, object>) : {}
  }
  save(...keys: ('road' | 'tour' | 'run' | 'tricks' | 'school' | 'flown' | 'feud')[]): void { for (const k of keys) void this.store.saveProgress(k, this[k]) }
  get name(): string { return this.store.profile.name }
  get wear(): [number, number, number, number] { return [...this.road.wear] }
  /** The first rival not beaten yet, or how many there are. */
  get rung(): number { const i = this.tour.findIndex((n) => !n); return i < 0 ? this.tour.length : i }
}

/** What happened in a match, read from events that are already certain, so both screens of a duel count the same. */
export class Deeds {
  private feats: Feats[] = []; private by: Feats[] = []; private tug = false; private judged = -1
  private bump(id: number | undefined, k: string): void { if (id === undefined || id < 0) return; const q = (this.feats[id] ??= {}); q[k] = (q[k] ?? 0) + 1 }
  saw(e: FxEvent, s: SimState, family: (k: string) => string): void {
    if (e.t === 'finish' || e.t === 'fury' || e.t === 'slip' || e.t === 'counter') this.bump(e.a, e.t)
    else if (e.t === 'hit' && (e.n ?? 0) > 0 && e.a !== e.b) { const f = family(e.k ?? ''); if (f && e.a !== undefined) { const q = (this.by[e.a] ??= {}); q[f] = (q[f] ?? 0) + e.n! } }
    else if ((e.t === 'splat' || e.t === 'bound') && s.roster.length === 2 && (e.a === 0 || e.a === 1)) this.bump(1 - e.a, e.t)
    else if (e.t === 'clash') for (const r of s.roster) this.bump(r.id, 'clash')
    else if (e.t === 'grind') this.tug = true
    else if (e.t === 'scene' && this.tug) { this.tug = false; this.bump(e.a, 'tug') }
  }
  tick(s: SimState): void {
    if (s.phase !== 'outro' || this.judged === s.round || !s.won?.length) return
    this.judged = s.round
    const p = s.won.length === 1 && s.kind === 'ko' ? s.players.find((q) => q.id === s.won[0]) : undefined
    if (!p || p.dead) return
    const k = p.hp / p.max; if (k >= 0.995) this.bump(p.id, 'clean'); if (k < 0.12) this.bump(p.id, 'close')
  }
  of(id: number): Feats { return this.feats[id] ?? {} }
  took(id: number): Feats | undefined { return this.by[id] }
}
