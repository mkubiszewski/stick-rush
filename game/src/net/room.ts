import { LATEST } from '../sim/adapter'
import type { MatchOptions, RosterEntry, Wear } from '../sim/types'
import type { Neighbour } from './rollback'
import type { Transport } from './transport'

/** Both ends must run the same rules on the same inputs, so everything that could differ is agreed first. */
export const PROTOCOL = 3
export const MODES = ['duel', 'ko', 'mix', 'coop'] as const
export type Mode = (typeof MODES)[number]
export interface Card { name: string; fighter: number; wear: Wear }
export interface Match { options: MatchOptions; seat: number; around: Neighbour[] }
interface Hello { k: 'hello'; p: number; v: number; me: Card }
interface News { k: 'room'; seats: Card[]; you: number; mode: Mode; bots: number }
interface Start { k: 'start'; n: number; you: number; o: MatchOptions }
type Word = Hello | News | Start | { k: 'ready'; n: number } | { k: 'no'; why: 'version' | 'full' } | { k: 'left'; seat: number }

const whole = (v: unknown, n: number): number => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : 0)
/** Whatever comes over the line may have been written by anybody. */
export const clean = (c: Partial<Card> | undefined): Card => ({ name: String(c?.name ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 12), fighter: whole(c?.fighter, 6), wear: [8, 7, 20, 10].map((n, i) => whole(c?.wear?.[i], n)) as Wear })
const read = (d: string): Word | null => { try { const m = JSON.parse(d) as Word; return m && typeof m === 'object' ? m : null } catch { return null } }

/** A line that outlives matches: words belong to the room, packets to whichever match is on. */
class Wire implements Transport {
  onMessage: Transport['onMessage'] = () => undefined; onClose: Transport['onClose'] = () => undefined
  onWord: (m: Word) => void = () => undefined; onLost: () => void = () => undefined
  private readonly link: Transport
  constructor(link: Transport) {
    this.link = link
    link.onMessage = (d) => { if (typeof d !== 'string') return this.onMessage(d); const m = read(d); if (m) this.onWord(m) }
    link.onClose = (w) => { this.onClose(w); this.onLost() }
  }
  send(d: string | ArrayBuffer): void { this.link.send(d) }
  say(m: Word): void { this.link.send(JSON.stringify(m)) }
  close(): void { this.link.close() }
}
export interface RoomView { seats: Card[]; you: number; mode: Mode; bots: number; host: boolean; starting: boolean }
interface Heard { changed(v: RoomView): void; start(m: Match): void; left(seat: number): void; away(seat: number): void; over(why: 'lost' | 'version' | 'full'): void }

interface Guest { wire: Wire; card: Card | null; ready: number }
/** The room of the host. The channel may lose packets, so what is true now is repeated until it is confirmed. */
export class HostRoom {
  mode: Mode = 'duel'; bots = 0; me: Card
  private guests: Guest[] = []; private readonly on: Heard; private readonly timer: ReturnType<typeof setInterval>
  private serial = 0; private offer: { o: MatchOptions; to: Guest[]; until: number } | null = null; private playing = false; private crew: Guest[] = []; private began = 0
  constructor(me: Card, on: Heard) { this.me = clean(me); this.on = on; this.timer = setInterval(() => this.beat(), 200) }
  get full(): boolean { return this.playing || this.guests.length >= 3 }
  private get here(): Guest[] { return this.guests.filter((g) => g.card) }
  add(link: Transport): void {
    const wire = new Wire(link), g: Guest = { wire, card: null, ready: 0 }
    if (this.full) { wire.say({ k: 'no', why: 'full' }); return wire.close() }
    this.guests.push(g)
    wire.onWord = (m) => this.heard(g, m); wire.onLost = () => { this.guests = this.guests.filter((q) => q !== g); this.offer = this.offer?.to.includes(g) ? null : this.offer; this.tell() }
  }
  private heard(g: Guest, m: Word): void {
    if (m.k === 'hello') {
      if (m.p !== PROTOCOL || m.v !== LATEST) { g.wire.say({ k: 'no', why: 'version' }); if (!g.card) this.on.over('version'); return }
      const card = clean(m.me); if (JSON.stringify(card) !== JSON.stringify(g.card)) { g.card = card; if (!this.playing) this.tell() }
      // Someone who introduces themselves again long after the start is back in the room.
      const seat = this.crew.indexOf(g) + 1; if (this.playing && seat && Date.now() - this.began > 3000) { this.crew[seat - 1] = { ...g }; this.on.away(seat) }
    } else if (m.k === 'ready' && m.n === this.serial) { g.ready = m.n; this.begin() }
  }
  view(): RoomView { return { seats: [this.me, ...this.here.map((g) => g.card!)], you: 0, mode: this.mode, bots: this.bots, host: true, starting: !!this.offer } }
  /** Repaired choices, then everybody hears about them. */
  tell(): void {
    const n = 1 + this.here.length
    if (n > 2 && this.mode === 'duel') this.mode = 'ko'
    this.bots = this.mode === 'duel' ? 0 : Math.min(this.bots, 4 - n)
    if (!this.playing) { this.on.changed(this.view()); this.beat() }
  }
  private beat(): void {
    if (this.playing) return
    if (this.offer) { if (Date.now() > this.offer.until) { this.offer = null; this.tell() } else for (const g of this.offer.to) this.ask(g); return }
    const v = this.view(); this.here.forEach((g, i) => g.wire.say({ k: 'room', seats: v.seats, you: i + 1, mode: v.mode, bots: v.bots }))
  }
  private ask(g: Guest): void { if (this.offer) g.wire.say({ k: 'start', n: this.serial, you: this.offer.to.indexOf(g) + 1, o: this.offer.o }) }
  start(arena: number, bot: (i: number) => RosterEntry): void {
    if (this.offer || this.playing || !this.here.length) return
    const to = this.here, roster: RosterEntry[] = [this.me, ...to.map((g) => g.card!)]
    for (let i = 0; i < this.bots; i++) roster.push(bot(roster.length))
    this.serial++; this.offer = { to, until: Date.now() + 9000, o: { roster, mode: this.mode, goal: this.mode === 'duel' ? 3 : 5, arena: this.mode === 'duel' ? arena : -1, seed: crypto.getRandomValues(new Uint32Array(1))[0]! } }
    this.on.changed(this.view()); this.beat()
  }
  private begin(): void {
    const q = this.offer; if (!q || q.to.some((g) => g.ready !== this.serial)) return
    this.offer = null; this.playing = true; this.crew = [...q.to]; this.began = Date.now()
    this.on.start({ options: q.o, seat: 0, around: q.to.map((g, i) => ({ link: g.wire, gives: [i + 1] })) })
  }
  /** Tells the others who left a running match. Said three times, because a word may get lost. */
  gone(seat: number): void { for (let i = 0; i < 3; i++) for (const g of this.guests) g.wire.say({ k: 'left', seat }) }
  /** Back from a match. */
  reopen(): void { this.playing = false; this.tell() }
  close(): void { clearInterval(this.timer); for (const g of this.guests) g.wire.close(); this.guests = [] }
}
/** A guest repeats who they are, hears what the host decided and confirms the start. */
export class GuestRoom {
  me: Card; private readonly wire: Wire; private readonly on: Heard; private readonly timer: ReturnType<typeof setInterval>
  private last: RoomView | null = null; private serial = 0; private playing = false; private readonly left = new Set<number>(); private since = Date.now()
  constructor(link: Transport, me: Card, on: Heard) {
    this.me = clean(me); this.on = on; this.wire = new Wire(link)
    this.wire.onWord = (m) => this.heard(m); this.wire.onLost = () => this.end('lost')
    this.timer = setInterval(() => this.hello(), 250); this.hello()
  }
  private hello(): void {
    if (this.playing) return
    if (!this.last && Date.now() - this.since > 12000) return this.end('lost')
    this.wire.say({ k: 'hello', p: PROTOCOL, v: LATEST, me: this.me })
  }
  private end(why: 'lost' | 'version' | 'full'): void { clearInterval(this.timer); this.on.over(why) }
  private heard(m: Word): void {
    if (m.k === 'no') { this.close(); return this.end(m.why === 'full' ? 'full' : 'version') }
    if (m.k === 'left' && this.playing && !this.left.has(m.seat)) { this.left.add(m.seat); return this.on.left(m.seat) }
    if (m.k === 'start') return this.begin(m)
    if (m.k !== 'room' || !Array.isArray(m.seats)) return
    this.playing = false
    const v: RoomView = { seats: m.seats.slice(0, 4).map(clean), you: whole(m.you, 4), mode: MODES[MODES.indexOf(m.mode)] ?? 'duel', bots: whole(m.bots, 4), host: false, starting: false }
    if (JSON.stringify(v) !== JSON.stringify(this.last)) { this.last = v; this.on.changed(v) }
  }
  private begin(m: Start): void {
    const list = Array.isArray(m.o?.roster) ? m.o.roster.slice(0, 4) : [], seat = whole(m.you, list.length)
    if (list.length < 2 || !seat) return
    this.wire.say({ k: 'ready', n: m.n })
    if (m.n === this.serial) return
    this.serial = m.n; this.playing = true; this.last = null; this.since = Date.now(); this.left.clear()
    const roster = list.map((q): RosterEntry => ({ ...clean(q as Card), ...(q.bot ? { bot: true, level: whole(q.level, 5) } : {}) }))
    const o: MatchOptions = { roster, mode: MODES[MODES.indexOf(m.o.mode as Mode)] ?? 'duel', goal: m.o.goal === 5 ? 5 : 3, arena: Number(m.o.arena) | 0, seed: Number(m.o.seed) >>> 0 }
    this.on.start({ options: o, seat, around: [{ link: this.wire, gives: roster.map((_, i) => i).filter((i) => i !== seat) }] })
  }
  /** Back from a match; the host may still be looking at the result. */
  reopen(): void { this.playing = false; this.since = Date.now() + 3.6e6 }
  close(): void { clearInterval(this.timer); this.wire.close() }
}
