import { createStory } from 'virtual:legacy-story'
import { newArenas } from '../sim/arenas'
import { adapt, dicedMath, type Simulation } from '../sim/adapter'
import { controllerV2 } from '../sim/controller'
import type { MatchOptions } from '../sim/types'
import type { Scenery } from './scenery'
import type { SagaApi, StoryState, World } from './types'

export interface StoryOptions { players: { name: string; fighter?: number; cards?: number[] }[]; world: World; grade: string; seed?: number }
/** The campaign: the match rules and the new controller, plus the scenario engine of the first release. */
export interface Story { readonly sim: Simulation; readonly saga: SagaApi; readonly scenery: Scenery | null; readonly parts: ReturnType<typeof createStory>; begin(o: StoryOptions): StoryState; choose(s: StoryState, id: number, at: number): void }

export function openStory(page: Parameters<typeof createStory>[3] = null): Story {
  const { math, seed } = dicedMath(), parts = createStory(math, controllerV2, newArenas, page)
  const sim = adapt(parts, 2, seed)
  return {
    sim, parts, saga: parts.Saga, scenery: parts.scene,
    begin: (o) => parts.Brawl.create({ roster: o.players, mode: 'saga', world: o.world, grade: o.grade, seed: o.seed ?? 1 } as unknown as MatchOptions) as StoryState,
    choose: (s, id, at) => (parts.Brawl as unknown as { choose(s: StoryState, id: number, at: number): void }).choose(s, id, at),
  }
}
