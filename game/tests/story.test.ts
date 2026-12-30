import Module, { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createStory } from 'virtual:legacy-story'
import { dicedMath } from '../src/sim/adapter'
import { newArenas } from '../src/sim/arenas'
import { controllerV2 } from '../src/sim/controller'

/** The bots that walk the first release walk the new one: same keys, same chapters, new controller and rules bundle. */
/** Chapter 3 is walked by a bot that fights badly on purpose; with some seeds it gives up in either release. */
const SEEDS: Record<string, string> = { ch3: '2' }
const root = resolve(import.meta.dirname, '../..'), parts = createStory(dicedMath().math, controllerV2, newArenas)
const swap: Record<string, unknown> = { 'brawl.js': parts.Brawl, 'saga.js': parts.Saga, 'brawl-maps.js': parts.Arenas, 'brawl-gear.js': parts.Gear, 'saga-cast.js': parts.SagaCast }
const loader = Module as unknown as { _load(q: string, from: { filename?: string } | undefined, main: boolean): unknown }, real = loader._load
loader._load = function (q, from, main) { const name = q.split('/').at(-1)!; return q.startsWith('.') && swap[name] && from?.filename?.startsWith(resolve(root, 'tests')) ? swap[name] : real.call(this, q, from, main) }
const load = createRequire(resolve(root, 'tests/x.cjs')), only = process.env.TALE
export function story(ids: string[]): void {
  describe('story', () => {
    for (const id of ids) if (!only || only.split(',').includes(id)) it(id, () => {
      const said: string[] = [], log = console.log; console.log = (...a) => said.push(a.join(' '))
      try { if (id.startsWith('s')) { process.argv[2] = id; load('./side.cjs') } else { Object.assign(process.env, { FROM: id, TO: id, V: '1', SEED: SEEDS[id] ?? '3' }); load('./route.cjs') } } finally { console.log = log; for (const k in load.cache) if (k.startsWith(resolve(root, 'tests'))) delete load.cache[k]; if (process.env.SAY) log(said.join('\n').slice(-3000)) }
      expect(said.length).toBeGreaterThan(0)
    }, 120_000)
  })
}
story(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 's1', 's2', 's3', 's4', 's5', 's6', 's7'])

it('no floor leaves near a player in the opening chapter', () => {
  const { start, B } = load('./play.cjs') as { start(at: string, o: object): Probe; B: { step(s: unknown, i: unknown): void } }, step = B.step
  interface Probe { s: { blocks: number[]; players: { id: number; x: number }[]; world: { at: string }; phase: string }; beat: string }
  const near: string[] = []; let was: number[] = [], beat = '', game: Probe | undefined
  B.step = (s, i) => {
    step(s, i); const q = s as Probe['s'], now = game?.beat ?? ''
    if (now === beat && q.world.at === 'ch1' && !['lot', 'sen'].includes(now)) q.blocks.forEach((b, n) => { if (!b && was[n] && q.players.some((p) => p.id === 0 && Math.abs(n * 160 + 80 - p.x) < 900)) near.push(`${now}:${n}`) })
    was = [...q.blocks]; beat = now
  }
  try { (load('./bots/ch1.cjs') as (o: object) => void)({ start: (at: string, o: object) => (game = start(at, { ...o, text: 'skip' })) }) } finally { B.step = step }
  expect(near).toEqual([])
})
