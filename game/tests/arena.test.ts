import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { createSimulation, LATEST } from '../src/sim/adapter'
import { type Board, parts, SCALE } from '../src/view/ash'
import { worldOf } from '../src/view/backdrop'
import { Shelf } from '../src/view/shelf'

const sim = createSimulation(LATEST), board = JSON.parse(readFileSync(new URL('../public/assets/ash.json', import.meta.url), 'utf8')) as Board
describe('which painting an arena gets', () => {
  it('gives Ink & Ash to the Dojo and to nothing else', () => {
    expect(sim.arenas.filter((a) => worldOf(a) === 'ash').map((a) => a.decor)).toEqual(['dojo'])
  })
  it('leaves the arenas of the same light as they were', () => {
    const dusk = sim.arenas.filter((a) => a.theme === 0 && a.decor !== 'dojo')
    expect(dusk.length).toBeGreaterThan(1)
    for (const a of dusk) expect(worldOf(a)).toBe('dusk')
  })
})
describe('the drawing board', () => {
  it('has the five layers and a contact line inside the boards', () => {
    expect(board.layers.map((l) => l.id).sort()).toEqual([...parts].sort())
    const deck = board.layers.find((l) => l.id === 'deck')!
    expect(board.contactY - deck.y).toBe(34)
    // Railings end on the back edge of the boards, not above it.
    for (const id of ['pine', 'banner']) { const l = board.layers.find((q) => q.id === id)!; expect(l.y + l.height).toBeGreaterThanOrEqual(deck.y) }
  })
  it('fits between the walls of the rules', () => {
    const map = sim.arenas.find((a) => a.decor === 'dojo')!, walls = map.solids.filter((q) => q[3] > q[2])
    expect(walls).toHaveLength(2); expect(map.solids.find((q) => q[2] > q[3])![1]).toBe(600)
    expect(board.artboard[0] * SCALE).toBeLessThan(1160 - 120)
  })
})
describe('Shelf', () => {
  const setup = () => {
    const alive = new Map<string, number>(), log: string[] = [], waits = new Map<string, () => void>()
    const load = vi.fn((n: string) => new Promise<string>((ok, no) => waits.set(n, () => { if (n === 'broken') no(new Error('lost')); else { alive.set(n, (alive.get(n) ?? 0) + 1); log.push('+' + n); ok(n) } })))
    const shelf = new Shelf<string>(load, async (n) => { alive.delete(n); log.push('-' + n) })
    const rest = async () => { for (let i = 0; i < 20; i++) await Promise.resolve() }
    const land = async (n: string) => { await rest(); waits.get(n)?.(); waits.delete(n); await rest() }
    return { shelf, load, alive, log, land, rest }
  }
  it('does not hand out a world that came too late', async () => {
    const { shelf, land } = setup(), a = shelf.want('a'), b = shelf.want('b')
    await land('a'); await land('b')
    expect(await a).toBeNull(); expect(await b).toBe('b')
  })
  it('holds one world after any number of changes', async () => {
    const { shelf, land, alive, rest } = setup()
    for (let i = 0; i < 10; i++) { const n = i % 2 ? 'a' : 'b', got = shelf.want(n); await land(n); expect(await got).toBe(n); shelf.keep(n); await rest() }
    expect([...alive]).toEqual([['a', 1]]); expect(shelf.size).toBe(1)
  })
  it('never drops a world that was asked for again', async () => {
    const { shelf, land, rest } = setup()
    const a = shelf.want('a'); await land('a'); await a; shelf.keep('a')
    const b = shelf.want('b'); await land('b'); await b; shelf.keep('b')
    const again = shelf.want('a'); await land('a')
    expect(await again).toBe('a'); await rest(); expect(shelf.ready('a')).toBe('a')
  })
  it('leaves alone what the next match is waiting for', async () => {
    const { shelf, land, rest } = setup(), old = shelf.want('a'); await land('a'); await old
    shelf.pin = 'b'; const next = shelf.warm('b'); shelf.keep('a'); await land('b'); await next; await rest()
    expect(shelf.ready('b')).toBe('b'); shelf.pin = ''; shelf.keep('b'); await rest(); expect(shelf.size).toBe(1)
  })
  it('survives a lost file and can try again', async () => {
    const { shelf, land } = setup(), bad = shelf.want('broken').catch((e: Error) => e.message), next = shelf.want('a')
    await land('broken'); await land('a')
    expect(await bad).toBe('lost'); expect(await next).toBe('a'); expect(shelf.ready('broken')).toBeNull()
  })
})
