import type { Pads } from '../input/pads'
import type { Session } from '../game/session'
import { Btn, type Simulation } from '../sim/adapter'
import type { PadInput, SimState } from '../sim/types'
import type { Transport } from './transport'

export const tuning = { delay: 1, ahead: 8, relayed: 12, check: 30 }
const NO_AIM = 32767, HEAD = 20, KIND = 0x53, NEUTRAL: PadInput = { b: 0, a: null }
type Reader = () => PadInput
export interface NetStats { rollbacks: number; deepest: number; stalls: number; resimulated: number; desync: number; rtt: number }
/** One neighbour. `gives` are the seats whose buttons arrive from there; everything else is sent to it. */
export interface Neighbour { link: Transport; gives: readonly number[] }
interface Line extends Neighbour { acked: number[]; peerTick: number; peerLead: number; lead: number; echo: number; echoAt: number; hashes: Map<number, number>; open: boolean }

/**
 * Input-based rollback for two to four people. Each side simulates at once with its own buttons and a guess for the others'
 * (they keep holding what they held). When the truth differs, the state from that tick is restored and replayed.
 * Only buttons travel. With more than two, everyone is joined to the host, who passes the buttons on.
 * Every packet repeats all inputs the neighbour has not confirmed, so a lost packet costs nothing.
 */
export class RollbackSession implements Session {
  readonly sim: Simulation; readonly mine: readonly number[]; readonly canPause = false
  state: SimState
  onDesync: (tick: number) => void = () => undefined
  /** Someone left a match of more than two; a bot plays on for them. */
  onLeft: (seat: number) => void = () => undefined
  /** The match cannot go on: the only neighbour is gone. */
  onOver: () => void = () => undefined
  readonly stats: NetStats = { rollbacks: 0, deepest: 0, stalls: 0, resimulated: 0, desync: 0, rtt: 0 }
  /** What a correction moved on screen, so the picture can glide there. Seat → [x, y]. */
  readonly slide: [number, number][]
  private readonly me: number; private readonly n: number; private readonly read: Reader; private readonly now: () => number; private readonly ahead: number
  private readonly lines: Line[]
  /** Seats played from here: the person, and the bots of the host, whose buttons travel like anybody's. */
  private readonly bots = new Map<number, { level: number; mind: object }>()
  /** Buttons of every seat, known without gaps up to `known` (exclusive). */
  private readonly inputs: PadInput[][]; private readonly known: number[]; private readonly guessed: number[][]
  private tick = 0; private readonly states = new Map<number, SimState>(); private dirty = -1
  private readonly hashes = new Map<number, number>(); private skipIn = 0; private closed = false

  constructor(sim: Simulation, state: SimState, me: number, around: readonly Neighbour[], read: Reader, now: () => number = () => performance.now()) {
    this.sim = sim; this.state = state; this.me = me; this.mine = [me]; this.read = read; this.now = now; this.n = state.roster.length
    const seats = Array.from({ length: this.n }, (_, i) => i)
    this.slide = seats.map(() => [0, 0]); this.guessed = seats.map(() => [])
    this.inputs = seats.map(() => Array.from({ length: tuning.delay }, () => NEUTRAL)); this.known = seats.map(() => tuning.delay)
    this.ahead = this.n > 2 ? tuning.relayed : tuning.ahead
    this.lines = around.map((q) => ({ ...q, acked: seats.map(() => tuning.delay), peerTick: 0, peerLead: 0, lead: 0, echo: 0, echoAt: 0, hashes: new Map(), open: true }))
    if (me === 0) for (const r of state.roster) if (r.bot) this.bots.set(r.id, { level: r.level, mind: {} })
    for (const l of this.lines) { l.link.onMessage = (d) => { if (typeof d !== 'string') this.receive(l, d) }; l.link.onClose = () => this.lost(l) }
  }
  static reader(pads: Pads): Reader { return () => { const i = pads.read('me'); pads.settle(); return { b: i.b, a: i.a ?? null } } }

  private own(seat: number): boolean { return seat === this.me || this.bots.has(seat) }
  private at(seat: number, t: number): PadInput { const l = this.inputs[seat]!, k = this.known[seat]!; return t < k ? l[t]! : l[k - 1]! }
  private simulate(t: number): void {
    const all: Record<number, PadInput> = {}
    for (let i = 0; i < this.n; i++) { const q = all[i] = this.at(i, t); this.guessed[i]![t] = code(q) }
    this.sim.step(this.state, all)
  }
  private keep(t: number): void { this.states.set(t, this.sim.save(this.state)); this.states.delete(t - this.ahead - 4) }
  /** The next button press of a seat. A guess that was wrong marks where the replay has to begin. */
  private learn(seat: number, q: PadInput): void {
    const t = this.known[seat]!; this.inputs[seat]![t] = q; this.known[seat] = t + 1
    if (t < this.tick && this.guessed[seat]![t] !== code(q) && (this.dirty < 0 || t < this.dirty)) this.dirty = t
  }
  private correct(): void {
    if (this.dirty < 0) return
    const from = this.dirty; this.dirty = -1
    if (from >= this.tick) return
    const before = this.state.players.slice(0, this.n).map((p) => [p.id, p.x, p.y] as const), round = this.state.round
    const old = this.states.get(from)
    if (!old) throw new Error(`rollback: no state for tick ${from}`)
    this.state = this.sim.save(old)
    for (let t = from; t < this.tick; t++) { if (t > from) this.keep(t); this.simulate(t) }
    this.stats.rollbacks++; this.stats.deepest = Math.max(this.stats.deepest, this.tick - from); this.stats.resimulated += this.tick - from
    if (this.state.round === round) for (const [id, x, y] of before) { const p = this.state.players.find((k) => k.id === id), q = this.slide[id]; if (p && q) { q[0] = clamp(q[0] + x - p.x); q[1] = clamp(q[1] + y - p.y) } }
  }
  /** The one who runs ahead waits a tick now and then until everybody sees the same amount of future. */
  private early(): boolean {
    let gap = 0
    for (const l of this.lines) if (l.open) { l.lead += (this.tick - l.peerTick - l.lead) * 0.1; gap = Math.max(gap, (l.lead - l.peerLead) / 2) }
    if (--this.skipIn > 0 || this.tick <= 60 || gap <= 0.75) return false
    this.skipIn = 12; return true
  }
  advance(): boolean {
    if (this.closed) return false
    this.correct(); this.verify()
    for (const q of this.slide) { q[0] *= 0.78; q[1] *= 0.78 }
    if (this.tick - Math.min(...this.known) >= this.ahead) { this.stats.stalls++; this.send(); return false }
    if (this.early()) { this.send(); return false }
    this.learn(this.me, this.read())
    for (const [seat, q] of this.bots) if (this.known[seat]! <= this.tick + tuning.delay) this.learn(seat, this.robot(seat, q))
    this.keep(this.tick); this.simulate(this.tick); this.tick++
    this.send()
    return true
  }
  /** Someone who left keeps saying yes to cards and rematches, so nobody waits for them. */
  private robot(seat: number, q: { level: number; mind: object }): PadInput {
    const s = this.state
    if (s.phase !== 'fight' && !s.roster[seat]!.bot) return { b: s.tick % 40 < 3 ? Btn.HIT : 0, a: null }
    return { a: null, ...this.sim.think(s, seat, q.mind, q.level) }
  }
  /** A neighbour went back to the room while the match runs. */
  quit(seat: number): void { const l = this.lines.find((q) => q.gives.includes(seat)); if (l) this.lost(l) }
  /** States that no late packet can change any more are compared with the neighbours'. */
  private verify(): void {
    const sure = this.certain
    for (const [t, s] of this.states) if (t <= sure && t % tuning.check === 0 && !this.hashes.has(t)) this.hashes.set(t, this.sim.hash(s))
    for (const l of this.lines) for (const [t, h] of l.hashes) { const mine = this.hashes.get(t); if (mine === undefined) continue; l.hashes.delete(t); if (mine !== h && !this.stats.desync) { this.stats.desync = t; this.onDesync(t) } }
    for (const t of this.hashes.keys()) if (t < this.tick - 600) this.hashes.delete(t)
  }
  private lost(l: Line): void {
    if (!l.open || this.closed) return
    l.open = false
    if (this.me !== 0 || this.lines.filter((q) => q.open).length === 0) return this.onOver()
    // Nobody else has more of this person's buttons than the host, so the host may write the rest.
    for (const seat of l.gives) { while (this.known[seat]! < this.tick + tuning.delay) this.learn(seat, NEUTRAL); this.bots.set(seat, { level: 1, mind: {} }); this.onLeft(seat) }
  }

  // ---------------------------------------------------------------- packets
  private send(): void { for (const l of this.lines) if (l.open) this.pack(l) }
  private pack(l: Line): void {
    const give: [number, number, number][] = []; let size = HEAD + this.n * 4
    for (let i = 0; i < this.n; i++) if (!l.gives.includes(i)) { const from = l.acked[i]!, k = Math.min(64, this.known[i]! - from); give.push([i, from, k]); size += 6 + k * 4 }
    const v = new DataView(new ArrayBuffer(size)), last = [...this.hashes.keys()].at(-1) ?? 0, t = this.now()
    v.setUint8(0, KIND); v.setUint8(1, this.n); v.setUint32(2, this.tick); v.setInt16(6, Math.round(l.lead * 16)); v.setUint32(8, last); v.setUint32(12, this.hashes.get(last) ?? 0)
    // The round trip is measured on the clock of the sender: its stamp goes out and comes back as the echo.
    v.setUint16(16, l.echoAt ? ((l.echo + Math.round(t - l.echoAt)) & 0x7fff) | 0x8000 : 0); v.setUint16(18, t & 0x7fff)
    let at = HEAD
    for (const k of this.known) { v.setUint32(at, k); at += 4 }
    for (const [seat, from, k] of give) {
      v.setUint8(at, seat); v.setUint8(at + 1, k); v.setUint32(at + 2, from); at += 6
      for (let i = 0; i < k; i++, at += 4) { const q = this.inputs[seat]![from + i]!; v.setUint16(at, q.b); v.setInt16(at + 2, q.a == null ? NO_AIM : Math.round(q.a * 100)) }
    }
    l.link.send(v.buffer)
  }
  private receive(l: Line, buf: ArrayBuffer): void {
    if (this.closed || !l.open || buf.byteLength < HEAD + this.n * 4) return
    const v = new DataView(buf); if (v.getUint8(0) !== KIND || v.getUint8(1) !== this.n) return
    let at = HEAD + this.n * 4
    while (at + 6 <= buf.byteLength) {
      const seat = v.getUint8(at), k = v.getUint8(at + 1), from = v.getUint32(at + 2); at += 6
      if (at + k * 4 > buf.byteLength) return
      if (l.gives.includes(seat) && !this.own(seat)) this.take(v, at, seat, from, k)
      at += k * 4
    }
    for (let i = 0; i < this.n; i++) { const k = v.getUint32(HEAD + i * 4); if (k > l.acked[i]! && k <= this.known[i]!) l.acked[i] = k }
    const peer = v.getUint32(2); if (peer < l.peerTick) return
    l.peerTick = peer; l.peerLead = v.getInt16(6) / 16
    const ht = v.getUint32(8); if (ht && !l.hashes.has(ht) && ht > this.tick - 500) l.hashes.set(ht, v.getUint32(12))
    l.echo = v.getUint16(18); l.echoAt = this.now()
    const back = v.getUint16(16); if (back & 0x8000) { const rtt = ((this.now() & 0x7fff) - (back & 0x7fff) + 0x8000) & 0x7fff; if (rtt < 5000) this.stats.rtt += (rtt - this.stats.rtt) * (this.stats.rtt ? 0.08 : 1) }
  }
  private take(v: DataView, at: number, seat: number, from: number, n: number): void {
    if (from > this.known[seat]!) return
    for (let i = this.known[seat]! - from; i < n; i++) {
      if (from + i > this.tick + 240) break
      const a = v.getInt16(at + i * 4 + 2); this.learn(seat, { b: v.getUint16(at + i * 4) & 2047, a: a === NO_AIM ? null : a / 100 })
    }
  }
  /** Ends the match here. The lines belong to the room and stay. */
  close(): void { this.closed = true }
  /** The newest tick everybody's buttons are known for. */
  get certain(): number { return Math.min(...this.known, this.tick) }
  get ticks(): number { return this.tick }
  hashAt(t: number): number | undefined { return this.hashes.get(t) }
}
const code = (q: PadInput): number => q.b * 65536 + (q.a == null ? NO_AIM : Math.round(q.a * 100) & 0xffff)
const clamp = (v: number): number => Math.max(-90, Math.min(90, v))
