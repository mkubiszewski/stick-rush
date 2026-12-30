declare module 'virtual:legacy-story' {
  import type { ArenaMap, BotApi, BrawlApi, GearApi, Mover } from '../sim/types'
  import type { SagaApi } from './types'
  import type { Scenery } from './scenery'
  export function createStory(math: unknown, mover: Mover | null, extraMaps?: ArenaMap[], page?: { document: unknown; Lang: { t(x: string): string }; BrawlView: unknown } | null): {
    Arenas: { maps: ArenaMap[]; pitch: number; types: Record<string, number> }; Gear: GearApi; Brawl: BrawlApi; Bot: BotApi
    Saga: SagaApi; SagaCast: SagaApi['cast']; scene: Scenery | null
  }
}
declare module 'virtual:legacy-story-en' { export function createWords(): { t(x: string): string } }
