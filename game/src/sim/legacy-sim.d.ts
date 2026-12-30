declare module 'virtual:legacy-sim' {
  import type { ArenaMap, BotApi, BrawlApi, GearApi, Mover } from './types'
  export function createLegacy(
    math: unknown,
    mover: Mover | null,
    extraMaps?: ArenaMap[],
  ): { Arenas: { maps: ArenaMap[]; pitch: number; types: Record<string, number> }; Gear: GearApi; Brawl: BrawlApi; Bot: BotApi }
}
