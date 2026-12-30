import { Assets, type Texture } from 'pixi.js'
import type { FighterSheet } from './figure'

/** Same order as the fighter list in the rules. */
export const fighterIds = ['scarf', 'bull', 'fox', 'crane', 'spark', 'wall'] as const
const cache = new Map<string, Promise<{ texture: Texture; sheet: FighterSheet }>>()
export function loadFighter(id: string): Promise<{ texture: Texture; sheet: FighterSheet }> {
  let p = cache.get(id)
  if (!p) {
    p = (async () => {
      const [texture, res] = await Promise.all([
        Assets.load<Texture>({ src: `assets/fighter-${id}.webp`, data: { autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear' } }),
        fetch(`assets/fighter-${id}.json`),
      ])
      if (!res.ok) throw new Error(`fighter ${id}: ${res.status}`)
      return { texture, sheet: (await res.json()) as FighterSheet }
    })()
    cache.set(id, p)
    p.catch(() => cache.delete(id))
  }
  return p
}
