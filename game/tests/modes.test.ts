import { describe, expect, it } from 'vitest'
import { Deeds, Progress } from '../src/modes/modes'
import { Btn, createSimulation } from '../src/sim/adapter'
import type { SimState } from '../src/sim/types'
import type { Store } from '../src/store'

const sim = createSimulation(), kept = new Map<string, unknown>()
const progress = (): Progress => new Progress(sim, { profile: { name: 'Ada' }, progress: async (k: string) => kept.get(k) ?? null, saveProgress: async (k: string, v: unknown) => { kept.set(k, v) } } as unknown as Store)
const lab = (name: string, roster: number): SimState => { const s = sim.create({ roster: Array.from({ length: roster }, (_, i) => ({ name: 'p' + i, fighter: i ? 1 : 0 })), mode: 'lab', seed: 4, arena: sim.arenas.findIndex((a) => a.name === name) }); (s as SimState & { drop: number }).drop = 1e9; return s }

describe('school', () => {
  it('every lesson can be passed on the current rules with the buttons it shows', () => {
    const { Solo } = progress().modes, s = lab('Dojo', 2), seen = new Set<unknown>(), took: number[] = []
    let at = -1, since = 0, was = '', i = 0, over = false
    const near = (gap: number) => { const [a, b] = s.players; for (const k of [a!, b!]) Object.assign(k, { stun: 0, down: 0, act: null, inv: 0, vx: 0, vy: 0, y: 599, hp: k.max, str: '', held: -1, grab: 0, silk: 0 }); a!.x = 560; b!.x = 560 + gap; a!.f = 1; b!.f = -1 }
    Solo.start()
    for (; i < 14000 && !over; i++) {
      const k = Solo.at(), les = Solo.lesson(), gap = k < 2 ? 190 : k === 3 ? 380 : 52
      if (s.phase === 'fight') {
        if (k !== at) { if (at >= 0) took.push(i - since); at = k; since = i; near(gap) }
        if ((i - since) % 500 === 499) near(gap)
      } else since = i
      const swing = s.players[1]!.act, parry = les?.hits && les.keys[0] === 'GUARD' && Solo.next(s) !== 'HIT'
      const next = Solo.passed() ? '' : parry ? (swing && swing.age >= 1 && swing.age < 7 ? 'GUARD' : '') : Solo.next(s)
      let b = les?.up ? Btn.UP : 0
      if (next && (les?.hold ? (i - since) % 200 < 120 : next !== was || (!les?.hits && (i - since) % 30 === 0))) b |= Btn[next as keyof typeof Btn]
      was = next
      sim.step(s, { 0: { b }, 1: { b: Solo.dummy(s, 1) } })
      for (const e of s.fx) if (!seen.has(e)) { seen.add(e); if (s.tick - e.at < 2) Solo.saw(e) }
      over = s.phase === 'fight' && Solo.tick(s)
    }
    expect([over, took.length]).toEqual([true, Solo.lessons.length - 1])
  })
})
describe('course', () => {
  it('a run made with running and jumping counts, becomes a ghost and survives a link', () => {
    const { Course } = progress().modes, s = lab('Plac zabaw', 4); let last = 0, stuck = 0, run: ReturnType<typeof Course.tick> = null
    Course.start(null)
    for (let i = 0; i < 6000 && !run; i++) {
      const p = s.players[0]!; stuck = p.x - last < 2 ? stuck + 1 : 0; last = p.x
      const jump = (p.ground >= 0 && (stuck > 3 || i % 50 === 0)) || (stuck > 16 && i % 14 === 0)
      sim.step(s, { 0: { b: Btn.RIGHT | (jump ? Btn.JUMP : 0) | (i % 90 > 50 ? Btn.THROW : 0) } }); run = Course.tick(s.players[0])
    }
    expect(run?.t).toBeGreaterThan(8); expect(run?.t).toBeLessThan(40)
    const back = Course.unpack('#' + Course.pack(run!, 'Ada')); expect(back?.name).toBe('Ada'); expect(back?.t).toBeCloseTo(run!.t, 2)
    expect(Course.unpack('#bieg=0100..AAAAAAAAAAAAAAAA')).toBeNull(); expect(Course.unpack('#bieg=<b>')).toBeNull()
  })
})
describe('progress', () => {
  it('repairs a damaged save and keeps what is won', async () => {
    kept.set('tour', [3, 9, 'x']); kept.set('road', { lvl: 'a', wear: [99, -1], tasks: [1, 1, 1] }); kept.set('tricks', ['nope']); kept.set('run', { t: 1, log: ['x'] })
    const g = progress(); await g.load()
    expect(g.tour).toEqual([3, 0, 0, 0, 0, 0, 0, 0]); expect(g.rung).toBe(1); expect(g.road.lvl).toBeGreaterThan(0); expect(g.road.wear).toHaveLength(4); expect(g.tricks).toEqual([]); expect(g.run).toBeNull()
    const before = g.road.matches; const got = g.modes.Road.add(g.road, g.modes.Road.report({ wins: 3, tally: { dmg: 40, parry: 5, kills: 3, throws: 2, combo: 6, falls: 0, shots: 0, goals: 0 } } as never, {}, true, 0), 0)
    expect(got.xp).toBeGreaterThan(0); expect(g.road.matches).toBe(before + 1); g.save('road'); const again = progress(); await again.load(); expect(again.road).toEqual(g.road)
  })
  it('counts feats once and for the right person', () => {
    const d = new Deeds(), s = { roster: [{ id: 0 }, { id: 1 }], phase: 'fight', round: 1, players: [{ id: 0, hp: 100, max: 100, dead: false }], won: [0], kind: 'ko' } as unknown as SimState
    d.saw({ t: 'counter', a: 0, at: 1 } as never, s, () => ''); d.saw({ t: 'hit', a: 1, b: 0, n: 7, k: 'jab1', at: 1 } as never, s, (k) => k.slice(0, 3)); d.tick(s); s.phase = 'outro'; d.tick(s); d.tick(s)
    expect(d.of(0)).toEqual({ counter: 1, clean: 1 }); expect(d.took(1)).toEqual({ jab: 7 })
  })
})
