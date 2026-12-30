import { expect, it } from 'vitest'
import { RollbackSession, tuning } from '../src/net/rollback'
import type { Transport } from '../src/net/transport'
import { Btn, createSimulation } from '../src/sim/adapter'
import type { PadInput, SimState } from '../src/sim/types'

/**
 * The questions the first release asks in tests/even.cjs, on a fake clock without drawing:
 * how soon does the own body answer, how long is a kick visible before it lands, and does anybody start ahead.
 */
function measure(rtt: number, jitter = rtt * 0.2) {
  let now = 0, r = 5; const wire: { at: number; to: number; d: ArrayBuffer }[] = [], rnd = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296 }
  const ends = [0, 1].map((me): Transport => ({ send: (d) => { wire.push({ at: now + rtt * 0.4 + rnd() * jitter, to: 1 - me, d: d as ArrayBuffer }) }, onMessage: () => undefined, onClose: () => undefined, close: () => undefined }))
  const press = [0, 0], s = [0, 1].map((i) => {
    const sim = createSimulation(), st = sim.create({ roster: [{ name: 'a' }, { name: 'b' }], mode: 'duel', goal: 3, seed: 7, arena: sim.arenas.findIndex((a) => a.name === 'Dojo') })
    while (st.phase !== 'fight') sim.step(st, {})
    Object.assign(st, { drop: 1e9 })
    return new RollbackSession(sim, st, i, [{ link: ends[i]!, gives: [1 - i] }], (): PadInput => ({ b: press[i]!, a: null }), () => now)
  })
  const pass = () => { now += 1000 / 60; wire.sort((a, b) => a.at - b.at); while (wire.length && wire[0]!.at <= now) { const p = wire.shift()!; ends[p.to]!.onMessage(p.d) } for (const q of s) q.advance() }
  const run = (n: number) => { for (let i = 0; i < n; i++) pass() }, gap = () => Math.abs(s[0]!.state.players[0]!.x - s[0]!.state.players[1]!.x)
  const meet = () => { for (let i = 0; i < 300 && gap() > 62; i++) { press[0] = Btn.RIGHT; press[1] = Btn.LEFT; pass() } press.fill(0); run(80) }
  const swings = (st: SimState, id: number) => !!st.players[id]!.act
  meet()
  const own: number[] = [], warn: number[] = [], race: number[] = []
  // First, while nobody is worn down: later a round may end in the middle of the question.
  for (let i = 0; i < 4; i++) { press.fill(Btn.HEAVY); let a = -1, b = -1; for (let k = 0; k < 30; k++) { pass(); if (k === 3) press.fill(0); const st = s[0]!.state; if (a < 0 && swings(st, 0)) a = st.tick - (st.players[0]!.act as { age: number }).age; if (b < 0 && swings(st, 1)) b = st.tick - (st.players[1]!.act as { age: number }).age } if (a >= 0 && b >= 0) race.push(b - a); run(110); meet() }
  for (let i = 0; i < 6; i++) for (const me of [0, 1]) {
    const you = 1 - me; let seen = -1, land = -1, felt = -1; const hp = s[you]!.state.players[you]!.hp
    press[me] = Btn.HEAVY
    for (let k = 1; k < 90 && land < 0; k++) { pass(); if (k === 4) press[me] = 0; if (felt < 0 && swings(s[me]!.state, me)) felt = k; if (seen < 0 && swings(s[you]!.state, me)) seen = k; if (s[you]!.state.players[you]!.hp < hp) land = k }
    own.push(felt); if (land > 0) warn.push(land - seen)
    press.fill(0); run(130); meet()
  }
  const mid = (l: number[]) => l.slice().sort((x, y) => x - y)[l.length >> 1] ?? NaN, ms = (n: number) => Math.round(n * 1000 / 60)
  return { rtt, own: ms(mid(own)), warn: ms(mid(warn)), race: mid(race), blows: warn.length, deepest: s[0]!.stats.deepest, desync: s[0]!.stats.desync + s[1]!.stats.desync }
}
it('both ends feel their own blow at once, see a kick coming in time and start even', () => {
  const got = [50, 100, 150, 200].map((r) => measure(r)); for (const q of got) console.log(JSON.stringify(q))
  for (const q of got) { expect(q.desync).toBe(0); expect(q.own).toBeLessThanOrEqual(ticks(tuning.delay + 1)); expect(Math.abs(q.race)).toBeLessThanOrEqual(1); expect(q.blows).toBeGreaterThan(6); expect(q.warn).toBeGreaterThan(120) }
})
const ticks = (n: number): number => Math.round(n * 1000 / 60)
