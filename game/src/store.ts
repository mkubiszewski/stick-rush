import { type DBSchema, type IDBPDatabase, openDB } from 'idb'
import type { SimState } from './sim/types'
import type { Saved as Tale } from './story/types'

/** Where the thumbs find the buttons: all of them, only four with jumping on the stick, or everything on the other side. */
export type Plan = 'full' | 'simple' | 'lefty'
const plans: Plan[] = ['full', 'simple', 'lefty']
export interface Settings { music: number; sounds: number; motion: boolean; calm: boolean; buzz: boolean; lang: 'pl' | 'en' | ''; touch: number; plan: Plan; grade: string }
export interface Profile { name: string; fighter: number; foe: number; level: number; arena: number; wins: number; losses: number; bestChain: number }
export interface Saved { version: number; state: SimState; level: number }
interface Schema extends DBSchema {
  kv: { key: string; value: unknown }
  /** The first release kept everything in localStorage. A copy is stored here untouched, for the campaign and for safety. */
  legacy: { key: string; value: string }
}
export const defaults: { settings: Settings; profile: Profile } = {
  settings: { music: 0.7, sounds: 0.9, motion: true, calm: false, buzz: true, lang: '', touch: 1, plan: 'full', grade: 'normal' },
  profile: { name: '', fighter: 0, foe: 1, level: 1, arena: -1, wins: 0, losses: 0, bestChain: 0 },
}
/** Bump when a stored shape changes and add a step below. Steps are never edited after release. */
const DB = 'stick-rush', VERSION = 1

const num = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && v >= lo && v <= hi ? v : d)
/** Reads the first release's values. Pure, so it can be tested without a browser. */
export function fromLegacy(raw: Record<string, string>): { settings: Settings; profile: Profile } {
  const get = (k: string): unknown => { try { return JSON.parse(raw['brawl.' + k] ?? 'null') } catch { return null } }
  const v = (get('volume') ?? {}) as Record<string, unknown>, d = defaults
  return {
    settings: { ...d.settings, music: num(v.music, 0, 1, d.settings.music), sounds: num(v.fx ?? v.sound, 0, 1, d.settings.sounds), calm: get('calm') === true, buzz: get('buzz') !== false, plan: plans[num(get('plan'), 0, 2, 0)] ?? 'full', grade: ['easy', 'normal', 'hard'].includes(get('grade') as string) ? (get('grade') as string) : 'normal' },
    profile: { ...d.profile, name: typeof get('name') === 'string' ? (get('name') as string).slice(0, 12) : '', fighter: num(get('fighter'), 0, 5, 0) },
  }
}
export class Store {
  settings: Settings = { ...defaults.settings }; profile: Profile = { ...defaults.profile }
  private db: IDBPDatabase<Schema> | null = null
  async open(): Promise<void> {
    try {
      const db = await openDB<Schema>(DB, VERSION, {
        upgrade(d, old) { if (old < 1) { d.createObjectStore('kv'); d.createObjectStore('legacy') } },
        blocking: (_c, _v, e) => (e.target as IDBDatabase).close(),
      })
      this.db = db
      if (!(await db.get('kv', 'imported'))) await this.adopt(db)
      this.settings = { ...defaults.settings, ...((await db.get('kv', 'settings')) as Partial<Settings>) }
      this.profile = { ...defaults.profile, ...((await db.get('kv', 'profile')) as Partial<Profile>) }
    } catch (e) { console.warn('storage is not available, playing without saves', e) }
  }
  /** One transaction: either the whole import is there or none of it. localStorage itself is left as it was. */
  private async adopt(db: IDBPDatabase<Schema>): Promise<void> {
    const raw: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith('brawl.') || k === 'rushRed') raw[k] = localStorage.getItem(k)! }
    const tx = db.transaction(['kv', 'legacy'], 'readwrite'), got = fromLegacy(raw)
    for (const k in raw) void tx.objectStore('legacy').put(raw[k]!, k)
    void tx.objectStore('kv').put(got.settings, 'settings'); void tx.objectStore('kv').put(got.profile, 'profile'); void tx.objectStore('kv').put(true, 'imported')
    await tx.done
  }
  /** Progress of a mode: what was won here, else what the first release left behind. The caller checks the shape. */
  async progress(key: string): Promise<unknown> {
    try {
      const own = await this.db?.get('kv', 'mode.' + key); if (own !== undefined) return own
      const old = await this.db?.get('legacy', 'brawl.' + key); return old === undefined ? null : JSON.parse(old)
    } catch { return null }
  }
  saveProgress(key: string, v: unknown): Promise<void> { return this.put('mode.' + key, structuredClone(v)) }
  /** Committed at once: left to itself a write waits for an answer to reach the page, and is lost when the page is closed before that. */
  private put(k: string, v: unknown): Promise<void> { return this.write({ [k]: v }) }
  private async write(all: Record<string, unknown>): Promise<void> {
    if (!this.db) return
    try { const tx = this.db.transaction('kv', 'readwrite'), stored = Object.entries(all).map(([k, v]) => tx.store.put(v, k)); tx.commit(); await Promise.all([...stored, tx.done]) } catch (e) { console.warn('save', e) }
  }
  saveSettings(): Promise<void> { return this.put('settings', this.settings) }
  saveProfile(): Promise<void> { return this.put('profile', this.profile) }
  saveMatch(m: Saved | null): Promise<void> { return this.put('match', m) }
  /**
   * The road of the campaign, with a second copy from the previous place in case the first is ever damaged. The first time,
   * the journey made in the first release is taken over; its own copy in localStorage stays where it is.
   */
  async tale(sound: (v: unknown) => boolean): Promise<Tale | null> {
    const old = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
    for (const k of ['tale', 'tale.spare']) { const v = await this.db?.get('kv', k).catch(() => null); if (v && sound(v)) return v as Tale }
    if (await this.db?.get('kv', 'tale.wiped').catch(() => null)) return null
    for (const k of ['brawl.world', 'brawl.world.spare']) { const v = old(k); if (sound(v)) return v as Tale }
    return null
  }
  private place = ''
  saveTale(v: Tale): Promise<void> {
    // A copy now: the rules go on changing the same objects while the database writes.
    const now = structuredClone(v), moved = this.place !== now.world.at
    this.place = now.world.at
    // Transactions on one store keep their order, so nothing has to wait for the one before.
    return this.write(moved ? { 'tale.spare': now, tale: now } : { tale: now })
  }
  async wipeTale(): Promise<void> { this.place = ''; await this.write({ tale: null, 'tale.spare': null, 'tale.wiped': true }) }
  async match(version: number): Promise<Saved | null> {
    const m = (await this.db?.get('kv', 'match').catch(() => null)) as Saved | null | undefined
    return m && m.version === version ? m : null
  }
}
