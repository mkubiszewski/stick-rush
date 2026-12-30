import type { WorldSolid } from '../sim/types'
import type { Painter } from './paint/painter'
import type { StoryBody, StoryState } from './types'
import type { Voice } from './lens'

/** The palette of a place, as its painter mixed it. */
export interface Palette { name: string; light: string; body: string; dark: string; mist: string; tone: string[]; sky: string[]; sun: (number | string)[]; lamp?: string; night?: boolean; top?: string }
export interface Camera2 { x: number; y: number; z: number }
/** What the scenery of the chapters offers. It draws with a painter and never changes the state. */
export interface Scenery {
  World: {
    look(): Palette | undefined; stand(g: Painter, x: number, y: number, h: number, own: boolean): void; solid(g: Painter, q: WorldSolid, shake: number, hurt: boolean): boolean
    front(g: Painter, cam: Camera2, low: boolean): void; mix(a: string, b: string, k: number): string; rich(): void; calm(v: boolean): void
  }
  Life: { front(g: Painter, s: StoryState, t: number, calm: boolean): void }
  Props: Record<string, unknown>
  SagaView: {
    backdrop(g: Painter, w: number, h: number, cam: Camera2, s: StoryState, t: number, kit: object): void
    behind(s: StoryState): void; middle(s: StoryState): void; front(s: StoryState): void; lens(s: StoryState): void; screen(g: Painter, w: number, h: number, t: number, s: StoryState): void
    solid(g: Painter, q: WorldSolid, s: StoryState): boolean; beast(p: StoryBody): void; dress(p: StoryBody, joints: number[][], g: Painter, k: number): void
    voice(s: StoryState): Voice | null; tone(text: string): string; bars(s: StoryState): boolean; mouthAt(s: StoryState, who: string, by: number): [number, number] | null; credits?(s: StoryState): [string, string, string]; setCalm(v: boolean): void; clear(): void
  }
}
/** The page the scenery believes it lives on. */
export interface Page { document: Document; Lang: { t(x: string): string; add(x: string): void }; BrawlView: { colors: string[]; cam(): Camera2 }; figure: (g: Painter, joints: number[][], o: Walker) => void }
export interface Walker { k: number; f: number; col: string; hat: string; ticks: number; id: number }
