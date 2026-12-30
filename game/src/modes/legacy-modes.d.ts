declare module 'virtual:legacy-modes' {
  import type { Modes } from './modes'
  export function createModes(Brawl: unknown, Arenas: unknown): Modes
}
