import { Assets, Rectangle, Sprite, type Spritesheet, Texture } from 'pixi.js'

/** The shared artwork sheets. Frames are looked up by name; cut pieces are cached so tiling creates no garbage. */
export interface Atlas { kit: Spritesheet; gear: Spritesheet }
const smooth = { autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear' } as const
/** Half a pixel off every cut side, so tiles never sample the empty gap between frames. */
const EDGE = 0.2
const parts = new Map<string, Texture>()

export async function loadAtlas(): Promise<Atlas> {
  const get = (n: string) => Assets.load<Spritesheet>({ src: `assets/${n}.json`, data: { textureOptions: smooth } })
  const [kit, gear] = await Promise.all([get('kit'), get('gear')])
  for (const s of [kit, gear]) s.textureSource.autoGenerateMipmaps = true
  return { kit, gear }
}
/** Sheets declare their density, so textures already measure in world units; these stay as the one place to change that. */
export const KIT = 1, GEAR = 1

export function kit(a: Atlas, name: string): Sprite {
  const t = a.kit.textures[name]
  if (!t) throw new Error(`kit: no "${name}"`)
  const s = new Sprite(t); s.anchor.set(t.defaultAnchor?.x ?? 0, t.defaultAnchor?.y ?? 0); s.scale.set(1 / KIT)
  return s
}
/** The top left w × h units of a frame. */
export function cut(a: Atlas, name: string, w: number, h: number): Texture {
  const t = a.kit.textures[name]!, W = Math.min(t.frame.width, Math.ceil(w * KIT)), H = Math.min(t.frame.height, Math.ceil(h * KIT)), key = `${name}|${W}|${H}`
  let out = parts.get(key)
  if (!out) { out = new Texture({ source: t.source, frame: new Rectangle(t.frame.x + EDGE, t.frame.y + EDGE, W - EDGE * 2, H - EDGE * 2) }); parts.set(key, out) }
  return out
}
