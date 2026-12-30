import { expect, it } from 'vitest'
import { defaults, fromLegacy } from '../src/store'

it('takes what it understands from the first release and ignores damage', () => {
  const got = fromLegacy({ 'brawl.volume': '{"music":0.3,"fx":9}', 'brawl.name': '"Zażółć gęślą jaźń"', 'brawl.fighter': '77', 'brawl.calm': 'true', 'brawl.buzz': 'false' })
  expect(got.settings).toMatchObject({ music: 0.3, sounds: defaults.settings.sounds, calm: true, buzz: false }); expect(got.profile.name).toHaveLength(12); expect(got.profile.fighter).toBe(0)
  expect(fromLegacy({ 'brawl.name': '{broken' })).toEqual(defaults)
})
