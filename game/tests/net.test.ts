import { describe, expect, it } from 'vitest'
import { GuestRoom, HostRoom, type Match, type RoomView } from '../src/net/room'
import { type Neighbour, RollbackSession, tuning } from '../src/net/rollback'
import type { Transport } from '../src/net/transport'
import { createSimulation } from '../src/sim/adapter'
import { Cues } from '../src/view/cues'
import type { PadInput, SimState } from '../src/sim/types'

/** Two ends of a bad line under a fake clock. */
function line(delay: number, jitter: number, loss: number, seed = 1) {
  let r = seed, now = 0
  const rnd = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296 }
  const wire: { at: number; to: 0 | 1; d: string | ArrayBuffer }[] = []
  const end = (me: 0 | 1): Transport => ({ send: (d) => { if (rnd() >= loss) wire.push({ at: now + delay + rnd() * jitter, to: me ? 0 : 1, d }); if (rnd() < 0.02) wire.push({ at: now + delay * 2, to: me ? 0 : 1, d }) }, onMessage: () => undefined, onClose: () => undefined, close: () => undefined })
  const ends = [end(0), end(1)] as const
  return { ends, clock: () => now, pass(ms: number) { now += ms; wire.sort((a, b) => a.at - b.at); while (wire.length && wire[0]!.at <= now) { const p = wire.shift()!; ends[p.to]!.onMessage(p.d) } } }
}
function player(seed: number): () => PadInput {
  let r = seed, b = 0, left = 0
  return () => { if (--left <= 0) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; b = [1, 2, 18, 17, 32, 512, 34, 128, 64, 66, 8, 0][(r >>> 8) % 12]!; left = 3 + (r >>> 16) % 22 } return { b, a: null } }
}
function play(l: ReturnType<typeof line>, ticks: number, drift = 0) {
  const o = { roster: [{ name: 'a' }, { name: 'b', fighter: 2 }], mode: 'duel', goal: 3, seed: 77, arena: 16 }
  const s = [0, 1].map((i) => { const sim = createSimulation(2); return new RollbackSession(sim, sim.create(o), i, [{ link: l.ends[i as 0 | 1], gives: [1 - i] }], player(5 + i * 9), l.clock) }) as [RollbackSession, RollbackSession]
  const shown: string[][] = [[], []], cues = [new Cues(), new Cues()] as const
  let n = 0
  while (Math.min(s[0].ticks, s[1].ticks) < ticks && n++ < ticks * 3) { l.pass(1000 / 60); for (const i of [0, 1] as const) if ((i === 0 || n > 12) && !(drift && i === 1 && n % drift === 0) && s[i].advance()) cues[i].take(s[i].state, (e) => shown[i]!.push(`${e.t}:${e.a ?? ''}`)) }
  return { s, shown, n }
}
const settled = (s: RollbackSession[]) => { let n = 0; for (let t = tuning.check; t < 1e6; t += tuning.check) { const a = s[0]!.hashAt(t), b = s[1]!.hashAt(t); if (a === undefined && b === undefined && n) break; if (a !== undefined && b !== undefined) { expect(a).toBe(b); n++ } } return n }

describe('rollback', () => {
  it('keeps both ends identical on a perfect line without a single correction beyond the first moments', () => {
    const { s } = play(line(8, 0, 0), 900)
    expect(settled(s)).toBeGreaterThan(8); expect(s[0].stats.desync + s[1].stats.desync).toBe(0)
  })
  it('keeps both ends identical with 60 ms each way, jitter, loss and repeats', () => {
    const { s, n } = play(line(60, 30, 0.12), 2400)
    expect(settled(s)).toBeGreaterThan(8); expect(s[0].stats.desync + s[1].stats.desync).toBe(0)
    expect(s[0].stats.rollbacks).toBeGreaterThan(20); expect(s[0].stats.deepest).toBeLessThanOrEqual(tuning.ahead)
    expect(n).toBeLessThan(2400 * 1.12)
  })
  it('evens out a machine that runs slower instead of drifting into stalls', () => {
    const { s } = play(line(35, 8, 0.02), 1800, 40)
    expect(Math.abs(s[0].ticks - s[1].ticks)).toBeLessThan(8); expect(s[0].stats.desync).toBe(0)
  })
  it('measures the round trip', () => { const { s } = play(line(50, 0, 0), 300); expect(s[0].stats.rtt).toBeGreaterThan(90); expect(s[0].stats.rtt).toBeLessThan(125) })
  it('notices when the two ends really differ', () => {
    const l = line(20, 0, 0), o = { roster: [{ name: 'a' }, { name: 'b' }], mode: 'duel', goal: 3, seed: 7, arena: 16 }
    const s = [0, 1].map((i) => { const sim = createSimulation(2); return new RollbackSession(sim, sim.create({ ...o, seed: 7 + i }), i, [{ link: l.ends[i as 0 | 1], gives: [1 - i] }], player(3), l.clock) })
    for (let i = 0; i < 200; i++) { l.pass(16.7); for (const q of s) q.advance() }
    expect(s[0]!.stats.desync).toBeGreaterThan(0)
  })
  it('shows about as many events as a match without corrections: none doubled', () => {
    const calm = play(line(1, 0, 0), 2400), rough = play(line(70, 25, 0.08), 2400)
    // The same inputs reach the same ticks on both lines, so the true timeline has the same events.
    const count = (l: string[], t: string) => l.filter((x) => x.startsWith(t)).length
    for (const t of ['hit:', 'swing:', 'jump:']) { const a = count(calm.shown[0]!, t), b = count(rough.shown[0]!, t); expect(b).toBeGreaterThanOrEqual(a * 0.75); expect(b).toBeLessThanOrEqual(a * 1.25 + 2) }
  })
})
describe('room', () => {
  const me = (name: string, fighter = 0) => ({ name, fighter, wear: [0, 0, 0, 0] as [number, number, number, number] })
  const until = async (ok: () => boolean) => { for (let i = 0; i < 900 && !ok(); i++) await new Promise((r) => setTimeout(r, 4)); expect(ok()).toBe(true) }
  const heard = () => { const h = { views: [] as RoomView[], starts: [] as Match[], left: [] as number[], away: [] as number[], over: [] as string[] }; return { h, on: { changed: (v: RoomView) => h.views.push(v), start: (m: Match) => h.starts.push(m), left: (n: number) => h.left.push(n), away: (n: number) => h.away.push(n), over: (w: string) => h.over.push(w) } } }
  it('agrees on one match over a line that loses a third of the packets, twice in a row', async () => {
    const l = line(30, 20, 0.33, 9), t = setInterval(() => l.pass(16), 1), a = heard(), b = heard()
    const host = new HostRoom(me('Ada', 1), a.on), guest = new GuestRoom(l.ends[1], me('B<b>', 99), b.on); host.add(l.ends[0])
    try {
      await until(() => host.view().seats.length === 2); expect(host.view().seats[1]).toEqual(me('Bb'))
      host.start(3, () => me('bot')); await until(() => a.h.starts.length === 1 && b.h.starts.length === 1)
      expect(a.h.starts[0]!.options).toEqual(b.h.starts[0]!.options); expect(a.h.starts[0]!.options.arena).toBe(3); expect([a.h.starts[0]!.seat, b.h.starts[0]!.seat]).toEqual([0, 1])
      guest.reopen(); host.reopen(); host.mode = 'mix'; host.bots = 2; host.tell(); await until(() => b.h.views.at(-1)?.mode === 'mix' && b.h.views.at(-1)?.bots === 2)
      host.start(3, (i) => ({ ...me('bot' + i, i), bot: true, level: 1 })); await until(() => a.h.starts.length === 2 && b.h.starts.length === 2)
      expect(b.h.starts[1]!.options).toEqual(a.h.starts[1]!.options); expect(b.h.starts[1]!.options.roster.map((r) => !!r.bot)).toEqual([false, false, true, true])
    } finally { clearInterval(t); host.close(); guest.close() }
  }, 20000)
})
describe('a match of four', () => {
  /** A host in the middle and two guests, each on a line of their own; the fourth seat is a bot. */
  const four = (ticks: number, leaveAt = 1e9) => {
    const lines = [line(35, 20, 0.08, 3), line(55, 25, 0.1, 8)] as const, o = { roster: [{ name: 'a' }, { name: 'b', fighter: 2 }, { name: 'c', fighter: 3 }, { name: 'd', fighter: 4, bot: true, level: 2 }], mode: 'ko', goal: 5, seed: 31, arena: 16 }
    const make = (i: number, around: Neighbour[]) => { const sim = createSimulation(2); return new RollbackSession(sim, sim.create(o), i, around, player(4 + i * 7), lines[0].clock) }
    const s = [make(0, [{ link: lines[0].ends[0], gives: [1] }, { link: lines[1].ends[0], gives: [2] }]), make(1, [{ link: lines[0].ends[1], gives: [0, 2, 3] }]), make(2, [{ link: lines[1].ends[1], gives: [0, 1, 3] }])], left: number[] = []
    s[0]!.onLeft = (n) => left.push(n)
    let n = 0; const alive = () => (n > leaveAt ? s.slice(0, 2) : s)
    while (Math.min(...alive().map((q) => q.ticks)) < ticks && n++ < ticks * 3) { for (const l of lines) l.pass(1000 / 60); if (n === leaveAt) { s[2]!.close(); lines[1].ends[0].onClose('left') } for (const q of alive()) q.advance() }
    return { s, left, n }
  }
  it('stays identical on three machines with a relay, a bot, jitter and loss', () => {
    const { s, n } = four(1500)
    for (const q of s) expect(q.stats.desync).toBe(0)
    expect(settled([s[0]!, s[1]!])).toBeGreaterThan(8); expect(settled([s[1]!, s[2]!])).toBeGreaterThan(8); expect(n).toBeLessThan(1500 * 1.15)
    expect(Math.max(...s.map((q) => q.stats.deepest))).toBeLessThanOrEqual(tuning.relayed)
  })
  it('goes on for the others when someone leaves', () => {
    const { s, left } = four(1500, 500)
    expect(left).toEqual([2]); expect(s[1]!.ticks).toBeGreaterThanOrEqual(1500); expect(s[0]!.stats.desync + s[1]!.stats.desync).toBe(0); expect(settled([s[0]!, s[1]!])).toBeGreaterThan(12)
  })
})
void (0 as unknown as SimState)
