import { Assets, type Texture } from 'pixi.js'
import type { FighterSheet } from './figure'

/** Same order as the fighter list in the rules. */
export const fighterIds = ['scarf', 'bull', 'fox', 'crane', 'spark', 'wall'] as const
const cache = new Map<string, Promise<{ texture: Texture; sheet: FighterSheet }>>()
/** `suit` is an outfit from the wardrobe: the same frames in other cloth. */
export function loadFighter(id: string, suit = 0): Promise<{ texture: Texture; sheet: FighterSheet }> {
  const key = suit ? `${id}-${suit}` : id
  let p = cache.get(key)
  if (!p) {
    p = (async () => {
      const [texture, res] = await Promise.all([
        Assets.load<Texture>({ src: `assets/fighter-${key}.webp`, data: { autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear' } }),
        fetch(`assets/fighter-${id}.json`),
      ])
      if (!res.ok) throw new Error(`fighter ${id}: ${res.status}`)
      return { texture, sheet: (await res.json()) as FighterSheet }
    })()
    cache.set(key, p)
    p.catch(() => cache.delete(key))
  }
  return p
}
