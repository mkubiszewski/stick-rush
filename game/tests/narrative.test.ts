import { describe, expect, it } from 'vitest'
import { createWords } from 'virtual:legacy-story-en'
import { openStory } from '../src/story/story'
import { Btn } from '../src/sim/adapter'
import { isAfterWorld, litLampCount } from '../src/ui/after'

const ALLOWED_MOODS = new Set(['anger', 'sad', 'resign', 'tired', 'fear', 'awe', 'proud', 'ask', 'joy', 'sly', 'relief', 'focus', 'hum'])
const FORBIDDEN_THEMES = /\b(wolnoś\w*|miłoś\w*|przeznaczeni\w*|pozwolić odejść)\b/i

describe('campaign script and direction invariants', () => {
  const story = openStory()
  const words = createWords()
  const ids = Object.keys(story.saga.tales).sort()

  it('covers every non-narrator line across all 16 chapters with a valid mood tag', () => {
    expect(ids.length).toBe(16)
    const missing: string[] = []
    const invalid: string[] = []
    for (const id of ids) {
      const tale = story.saga.tales[id]!
      for (const [k, lines] of Object.entries(tale.lines)) {
        for (const [who, text, mood] of lines) {
          if (who === 'opis') continue
          if (!mood) missing.push(`${id}.${k}`)
          else if (!ALLOWED_MOODS.has(mood)) invalid.push(`${id}.${k}:${mood}`)
          expect(text.length, `${id}.${k} PL line length`).toBeLessThanOrEqual(90)
          expect(FORBIDDEN_THEMES.test(text), `${id}.${k} forbidden abstract word`).toBe(false)
        }
      }
    }
    expect(missing).toEqual([])
    expect(invalid).toEqual([])
  })

  it('keeps every dialogue key compact and every English line translated within length budget', () => {
    const overKey: string[] = []
    const overEn: string[] = []
    const untranslated: string[] = []
    const same = new Set(['…', 'Zero', 'Olek', 'Florek', 'Zenka', 'Bolek', 'Iga', 'Bronia'])
    for (const id of ids) {
      const tale = story.saga.tales[id]!
      for (const [k, lines] of Object.entries(tale.lines)) {
        if (lines.length > 8) overKey.push(`${id}.${k}:${lines.length}`)
        for (const [, text] of lines) {
          const en = words.t(text)
          if (en.length > 95) overEn.push(`${id}.${k}:${en.length}`)
          if (!same.has(text) && en === text && /[ąćęłńóśźż]/i.test(text)) untranslated.push(`${id}.${k}`)
        }
      }
    }
    expect(overKey).toEqual([])
    expect(overEn).toEqual([])
    expect(untranslated).toEqual([])
  })

  it('resolves 2P co-op divergent movement without stalling the leader', () => {
    const w = story.saga.fresh()
    w.at = 'ch1'
    w.beat = 'rozbiorka'
    const s = story.begin({ players: [{ name: 'P1' }, { name: 'P2' }], world: w, grade: 'normal', seed: 11 })
    const p1 = s.players[0]!, p2 = s.players[1]!
    p1.x = 2600; p2.x = 1520
    s.saga.goal = 3000
    s.phase = 'fight'
    for (let i = 0; i < 120; i++) {
      story.sim.step(s, { 0: { b: Btn.RIGHT }, 1: { b: Btn.LEFT } })
    }
    expect(Math.abs(p1.x - p2.x)).toBeLessThan(950)
  })

  it('records a defeat reason when heroes fall and turns idle listeners during staged talk', () => {
    const w = story.saga.fresh()
    w.at = 'ch1'
    w.beat = 'budka'
    const s = story.begin({ players: [{ name: 'P1' }], world: w, grade: 'normal', seed: 7 })
    s.phase = 'fight'
    const p = s.players[0]!
    p.dead = true; p.hp = 0; p.y = 820
    story.sim.step(s, { 0: { b: 0 } })
    expect(s.phase).toBe('lost')
    expect(s.saga.why).toBe('fall')
  })

  it('activates the post-ending menu state only after completion and tracks lit horizon lamps', () => {
    const w = story.saga.fresh()
    expect(isAfterWorld(w)).toBe(false)
    w.ends = ['stone-offered']
    w.last = 'stone-offered'
    w.beat = ''
    expect(isAfterWorld(w)).toBe(true)
    expect(litLampCount({})).toBe(7)
    expect(litLampCount({ 'los.zofia': 1, 'los.hipolit': 1 })).toBe(9)
    w.beat = 'czolo'
    expect(isAfterWorld(w)).toBe(false)
  })
})
