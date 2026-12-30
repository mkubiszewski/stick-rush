import { describe, expect, it } from 'vitest'
import { agree } from '../src/net/handshake'
import { RollbackSession, tuning } from '../src/net/rollback'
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
  const s = [0, 1].map((i) => { const sim = createSimulation(2); return new RollbackSession(sim, sim.create(o), i as 0 | 1, l.ends[i as 0 | 1], player(5 + i * 9), l.clock) }) as [RollbackSession, RollbackSession]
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
    const s = [0, 1].map((i) => { const sim = createSimulation(2); return new RollbackSession(sim, sim.create({ ...o, seed: 7 + i }), i as 0 | 1, l.ends[i as 0 | 1], player(3), l.clock) })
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
describe('handshake', () => {
  it('agrees on one match over a line that loses a third of the packets', async () => {
    const l = line(30, 20, 0.33, 9), t = setInterval(() => l.pass(16), 1)
    const [a, b] = await Promise.all([agree(l.ends[0], 0, { name: 'Ada', fighter: 1, wear: [0, 0, 0, 0] }, 3), agree(l.ends[1], 1, { name: 'B<b>', fighter: 99, wear: [0, 0, 0, 0] }, 5)])
    clearInterval(t)
    expect(a).toEqual(b); expect(a.arena).toBe(3); expect(a.roster[1]).toEqual({ name: 'Bb', fighter: 0, wear: [0, 0, 0, 0] })
  })
})
void (0 as unknown as SimState)
