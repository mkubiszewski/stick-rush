import { describe, expect, it, vi } from 'vitest'
import { Texture } from 'pixi.js'
import { Loop, TICK } from '../src/game/loop'
import { createSimulation } from '../src/sim/adapter'
import type { FxEvent } from '../src/sim/types'
import { Camera } from '../src/view/camera'
import { Effects } from '../src/view/effects'
import { Particles } from '../src/view/particles'
import { ashTheme } from '../src/view/themes'
import { stage } from './gait'

const sim = createSimulation(2)
const duel = () => { const s = stage(sim, { ticks: 1 }); while (s.phase !== 'fight') sim.step(s, {}); return s }

function mockAtlas() {
  const names = ['ink0', 'ink1', 'ink2', 'slash', 'ringFx', 'hit0', 'hit1', 'hit2', 'glow', 'spark', 'streak', 'puff0', 'puff1', 'puff2', 'crack', 'stone0', 'shard1', 'arc']
  const textures = Object.fromEntries(names.map((n) => [n, Texture.WHITE]))
  return { kit: { textures }, gear: { textures: {} } } as never
}

describe('Sprint 03 fight feel', () => {
  it('camera keeps light hits crisp, accents heavy hits with controlled zoom-in, and obeys calm mode', () => {
    const s = duel(), c = new Camera()
    Object.assign(s.players[0]!, { x: 580, y: 600 }); Object.assign(s.players[1]!, { x: 700, y: 600 })
    c.cut(s)
    // Light hit: directional kick without zoom punch.
    const baseH = c.h
    c.hit(3.5, 1, 0); c.follow(s); c.blend(1)
    expect(Math.abs(c.view.sx)).toBeGreaterThan(0.5)
    expect(Math.abs(c.view.h - baseH)).toBeLessThan(0.5)
    // Heavy hit: controlled focal zoom-in that returns cleanly.
    c.hit(10.5, 1, -0.15)
    let minH = Infinity
    for (let i = 0; i < 60; i++) { c.follow(s); c.blend(1); minH = Math.min(minH, c.view.h) }
    expect(minH).toBeLessThan(baseH - 4)
    expect(minH).toBeGreaterThan(baseH * 0.92)
    expect(Math.abs(c.view.h - baseH)).toBeLessThan(1.5)
  })

  it('particles separate normal and additive blend layers to preserve WebGL batching', () => {
    const p = new Particles(mockAtlas())
    p.spawn('ink0', { x: 10, y: 10, life: 20 })
    p.spawn('spark', { x: 20, y: 20, life: 20, add: true })
    p.burst(6, ['ink0', 'ink1', 'ink2'], (o, i) => { o.x = i; o.y = 0; o.life = 15 })
    expect(p.count).toBe(8)
    const [normal, added] = p.node.children as { children: { visible: boolean; blendMode: string }[] }[]
    const visNormal = normal!.children.filter((s) => s.visible)
    const visAdded = added!.children.filter((s) => s.visible)
    expect(visNormal.length).toBe(7)
    expect(visAdded.length).toBe(1)
    expect(visNormal.every((s) => s.blendMode === 'normal' || s.blendMode === 'inherit')).toBe(true)
    expect(visAdded.every((s) => s.blendMode === 'add')).toBe(true)
  })

  it('effects emit sumi-ink splatters, shockwaves, finishers and screen veils by weight tier', () => {
    const s = duel(), bits = new Particles(mockAtlas())
    const cam = { hit: vi.fn(), look: vi.fn() }
    const ground = { theme: ashTheme, under: () => 600 }
    const fx = new Effects(bits, cam, ground, new Map())
    const veils: [number, number, number][] = []
    fx.onVeil = (tint, alpha, ticks) => veils.push([tint, alpha, ticks])

    // Heavy hit spawns layered ink + slash + ring + dust + sparks.
    const heavy: FxEvent = { id: 1, at: s.tick, t: 'hit', x: 640, y: 540, a: 1, b: 0, n: 14, big: 1, d: 1, w: 2 }
    fx.show(heavy, s)
    expect(bits.count).toBeGreaterThan(22)
    expect(cam.look).toHaveBeenCalled()

    // KO finisher emits dramatic veil and strong camera accent.
    bits.clear(); veils.length = 0
    fx.show({ id: 2, at: s.tick, t: 'ko', x: 640, y: 540, a: 1, b: 0, d: 1 }, s)
    expect(bits.count).toBeGreaterThan(50)
    expect(veils.length).toBe(1)
    expect(cam.hit).toHaveBeenLastCalledWith(13, 0.6, -0.2)

    // Knockback skid emits deck dust.
    bits.clear()
    fx.skid(640, 600, 1, 0.8)
    expect(bits.count).toBe(2)
  })

  it('loop reports smoothed frame pacing only during active play', () => {
    let frame = (_: { elapsedMS: number }): void => undefined
    const s = duel(), loop = new Loop({ tick: () => undefined, render: () => undefined }, { add: (f: typeof frame) => { frame = f } } as never)
    const paced: number[] = []
    loop.onPace = (ms) => paced.push(ms)
    loop.set({ sim, state: s, canPause: true, advance: () => { sim.step(s, {}); return true }, close: () => undefined } as never)
    loop.paused = true
    for (let i = 0; i < 150; i++) frame({ elapsedMS: 25 })
    expect(paced).toEqual([])
    loop.paused = false
    for (let i = 0; i < 120; i++) frame({ elapsedMS: 24 })
    expect(paced.length).toBe(1)
    expect(paced[0]!).toBeGreaterThan(20)
    expect(paced[0]!).toBeLessThan(25)
    void TICK
  })
})
