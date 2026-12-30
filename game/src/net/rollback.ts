import type { Pads } from '../input/pads'
import type { Session } from '../game/session'
import type { Simulation } from '../sim/adapter'
import type { PadInput, SimState } from '../sim/types'
import type { Transport } from './transport'

export const tuning = { delay: 2, ahead: 8, check: 30 }
const NO_AIM = 32767, HEAD = 26, KIND = 0x52
type Reader = () => PadInput
export interface NetStats { rollbacks: number; deepest: number; stalls: number; resimulated: number; desync: number; rtt: number }

/**
 * Input-based rollback for two peers. Each side simulates at once with its own buttons and a guess for the other's
 * (they keep holding what they held). When the truth differs, the state from that tick is restored and replayed.
 * Only buttons travel. Every packet repeats all inputs the other side has not confirmed, so a lost packet costs nothing.
 */
export class RollbackSession implements Session {
  readonly sim: Simulation; readonly mine: readonly number[]; readonly canPause = false
  state: SimState
  onDesync: (tick: number) => void = () => undefined
  readonly stats: NetStats = { rollbacks: 0, deepest: 0, stalls: 0, resimulated: 0, desync: 0, rtt: 0 }
  /** What a correction moved on screen, so the picture can glide there. Seat → [x, y]. */
  readonly slide: [number, number][] = [[0, 0], [0, 0]]
  private readonly me: 0 | 1; private readonly you: 0 | 1; private readonly link: Transport; private readonly read: Reader; private readonly now: () => number
  private tick = 0; private readonly own: PadInput[] = []; private readonly theirs: PadInput[] = []
  /** Inputs of the peer known without gaps up to here (exclusive), and what the peer has of ours. */
  private known = 0; private acked = 0
  private readonly guessed: number[] = []; private readonly states = new Map<number, SimState>(); private dirty = -1
  private readonly hashes = new Map<number, number>(); private readonly theirHashes = new Map<number, number>()
  private peerTick = 0; private peerLead = 0; private lead = 0; private skipIn = 0; private sentAt = 0; private echo = 0; private echoAt = 0; private closed = false

  constructor(sim: Simulation, state: SimState, me: 0 | 1, link: Transport, read: Reader, now: () => number = () => performance.now()) {
    this.sim = sim; this.state = state; this.me = me; this.you = me ? 0 : 1; this.mine = [me]; this.link = link; this.read = read; this.now = now
    for (let i = 0; i < tuning.delay; i++) { this.own.push({ b: 0, a: null }); this.theirs.push({ b: 0, a: null }) }
    this.known = this.acked = tuning.delay
    link.onMessage = (d) => { if (typeof d !== 'string') this.receive(d) }
  }
  static reader(pads: Pads): Reader { return () => { const i = pads.read('me'); pads.settle(); return { b: i.b, a: i.a ?? null } } }

  private remote(t: number): PadInput {
    if (t < this.known) return this.theirs[t]!
    const last = this.theirs[this.known - 1]!
    return { b: last.b, a: last.a ?? null }
  }
  private simulate(t: number): void {
    const theirs = this.remote(t), mine = this.own[t]!
    this.guessed[t] = code(theirs)
    this.sim.step(this.state, { [this.me]: mine, [this.you]: theirs })
  }
  private keep(t: number): void { this.states.set(t, this.sim.save(this.state)); this.states.delete(t - tuning.ahead - 4) }

  private correct(): void {
    if (this.dirty < 0) return
    const from = this.dirty; this.dirty = -1
    if (from >= this.tick) return
    const before = this.state.players.slice(0, 2).map((p) => [p.x, p.y] as const), round = this.state.round
    const old = this.states.get(from)
    if (!old) throw new Error(`rollback: no state for tick ${from}`)
    this.state = this.sim.save(old)
    for (let t = from; t < this.tick; t++) { if (t > from) this.keep(t); this.simulate(t) }
    this.stats.rollbacks++; this.stats.deepest = Math.max(this.stats.deepest, this.tick - from); this.stats.resimulated += this.tick - from
    if (this.state.round === round) before.forEach(([x, y], i) => { const p = this.state.players[i], q = this.slide[i]!; if (p) { q[0] = clamp(q[0] + x - p.x); q[1] = clamp(q[1] + y - p.y) } })
  }
  advance(): boolean {
    if (this.closed) return false
    this.correct(); this.verify()
    for (const q of this.slide) { q[0] *= 0.78; q[1] *= 0.78 }
    if (this.tick - this.known >= tuning.ahead) { this.stats.stalls++; this.send(); return false }
    // The one who runs ahead waits a tick now and then until both see the same amount of future.
    this.lead += (this.tick - this.peerTick - this.lead) * 0.1
    if (--this.skipIn <= 0 && this.tick > 60) { const gap = (this.lead - this.peerLead) / 2; if (gap > 0.75) { this.skipIn = 12; this.send(); return false } }
    this.own.push(this.read())
    this.keep(this.tick); this.simulate(this.tick); this.tick++
    this.send()
    return true
  }
  /** States that no late packet can change any more are compared with the peer's. */
  private verify(): void {
    const sure = Math.min(this.known, this.tick)
    for (const [t, s] of this.states) if (t <= sure && t % tuning.check === 0 && !this.hashes.has(t)) this.hashes.set(t, this.sim.hash(s))
    for (const [t, h] of this.theirHashes) { const mine = this.hashes.get(t); if (mine === undefined) continue; this.theirHashes.delete(t); if (mine !== h && !this.stats.desync) { this.stats.desync = t; this.onDesync(t) } }
    for (const t of this.hashes.keys()) if (t < this.tick - 600) this.hashes.delete(t)
  }

  // ---------------------------------------------------------------- packets
  private send(): void {
    const from = this.acked, n = Math.min(64, this.own.length - from), v = new DataView(new ArrayBuffer(HEAD + n * 4)), last = [...this.hashes.keys()].at(-1) ?? 0
    v.setUint8(0, KIND); v.setUint8(1, n); v.setUint32(2, from); v.setUint32(6, this.known); v.setUint32(10, this.tick)
    v.setInt16(14, Math.round(this.lead * 16)); v.setUint32(16, last); v.setUint32(20, this.hashes.get(last) ?? 0)
    // One round trip is measured on ticks: ours goes out, comes back as the echo.
    const t = this.now(); this.sentAt = t & 0x7fff; v.setUint16(24, this.echoAt ? (this.echo + Math.round(t - this.echoAt)) & 0x7fff | 0x8000 : 0)
    const out = new Uint8Array(v.buffer.byteLength + 2); out.set(new Uint8Array(v.buffer)); new DataView(out.buffer).setUint16(out.length - 2, this.sentAt)
    const w = new DataView(out.buffer)
    for (let i = 0; i < n; i++) { const q = this.own[from + i]!; w.setUint16(HEAD + i * 4, q.b); w.setInt16(HEAD + i * 4 + 2, q.a == null ? NO_AIM : Math.round(q.a * 100)) }
    this.link.send(out.buffer)
  }
  private receive(buf: ArrayBuffer): void {
    if (this.closed || buf.byteLength < HEAD + 2) return
    const v = new DataView(buf), n = v.getUint8(1), from = v.getUint32(2)
    if (v.getUint8(0) !== KIND || buf.byteLength !== HEAD + n * 4 + 2 || from > this.known) return
    for (let i = Math.max(0, this.known - from); i < n; i++) {
      const t = from + i, a = v.getInt16(HEAD + i * 4 + 2), q: PadInput = { b: v.getUint16(HEAD + i * 4) & 2047, a: a === NO_AIM ? null : a / 100 }
      if (t > this.tick + 240) break
      this.theirs[t] = q; this.known = t + 1
      if (t < this.tick && this.guessed[t] !== code(q) && (this.dirty < 0 || t < this.dirty)) this.dirty = t
    }
    const ack = v.getUint32(6); if (ack > this.acked && ack <= this.own.length) this.acked = ack
    const peer = v.getUint32(10); if (peer < this.peerTick) return
    this.peerTick = peer; this.peerLead = v.getInt16(14) / 16
    const ht = v.getUint32(16); if (ht && !this.theirHashes.has(ht) && ht > this.tick - 500) this.theirHashes.set(ht, v.getUint32(20))
    this.echo = v.getUint16(buf.byteLength - 2); this.echoAt = this.now()
    const back = v.getUint16(24); if (back & 0x8000) { const rtt = ((this.now() & 0x7fff) - (back & 0x7fff) + 0x8000) & 0x7fff; if (rtt < 5000) this.stats.rtt += (rtt - this.stats.rtt) * (this.stats.rtt ? 0.08 : 1) }
  }
  close(): void { if (!this.closed) { this.closed = true; this.link.close() } }
  /** For tests: the newest tick both ends are certain about. */
  get certain(): number { return Math.min(this.known, this.tick) }
  get ticks(): number { return this.tick }
  hashAt(t: number): number | undefined { return this.hashes.get(t) }
}
const code = (q: PadInput): number => q.b * 65536 + (q.a == null ? NO_AIM : Math.round(q.a * 100) & 0xffff)
const clamp = (v: number): number => Math.max(-90, Math.min(90, v))
