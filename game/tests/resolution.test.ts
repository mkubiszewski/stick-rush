import { expect, it } from 'vitest'
import { Resolution } from '../src/game/resolution'

it('caps supersampling while keeping large screens at native CSS size', () => {
  const scale = new Resolution()
  expect(scale.target(3, 844, 390)).toBe(2)
  expect(scale.target(2, 1366, 1024)).toBe(1.25)
  expect(scale.target(1, 2560, 1440)).toBe(1)
})
it('recovers particles then pixels only after consecutive clean windows', () => {
  const scale = new Resolution()
  let current = 2
  function windows(count: number, ms: number) {
    for (let i = 0; i < count; i++) current = scale.sample(ms, current, 2)
    return current
  }
  expect(windows(4, 25)).toBe(1)
  expect(scale.density(false)).toBe(0.7)
  expect(windows(4, 17)).toBe(1)
  expect(windows(1, 19)).toBe(1)
  expect(windows(4, 17)).toBe(1)
  expect(scale.density(false)).toBe(0.7)
  expect(windows(1, 17)).toBe(1)
  expect(scale.density(false)).toBe(1)
  expect(windows(5, 17)).toBe(1.25)
  expect(windows(20, 17)).toBe(2)
  expect(scale.density(true)).toBe(0.35)
})
