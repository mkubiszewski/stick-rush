import { Assets, Container, Sprite, Texture } from 'pixi.js'
import type { ArenaMap } from '../sim/types'
import { type Ash, AshSky, dropAsh, loadAsh } from './ash'
import type { Camera } from './camera'
import { Shelf } from './shelf'
import { themes } from './themes'

const layers = [['sky', 0.02], ['far', 0.07], ['mid', 0.16], ['near', 0.34]] as const
interface World { ash: Ash | null; tex: Texture[] }
/** Which painting belongs to an arena. Only the Dojo has its own; others that share its light keep theirs. */
export const worldOf = (map: Pick<ArenaMap, 'theme' | 'decor'>): string => (map.decor === 'dojo' ? 'ash' : (themes[map.theme] ?? themes[0]!).id)
/** Shown for the moment a painting is not there yet, instead of the one of another place. */
const plain: Record<string, number> = { ash: 0xe7c3a8, dusk: 0xc98a86, night: 0x27304f, forge: 0x5a2f35, forest: 0x7fa08f, works: 0x9b8a76, space: 0x1d1638 }

async function load(name: string): Promise<World> {
  if (name === 'ash') { const ash = await loadAsh(); return { ash, tex: Object.values(ash.tex) } }
  return { ash: null, tex: await Promise.all(layers.map(([n]) => Assets.load<Texture>(`assets/${name}-${n}.webp`))) }
}
async function drop(name: string, w: World): Promise<void> {
  if (w.ash) return dropAsh(w.ash.board)
  await Promise.allSettled(layers.map(([n]) => Assets.unload(`assets/${name}-${n}.webp`)))
}
/** Painted layers that slide at their own depth. They live in screen space, so any aspect ratio is covered. */
export class Backdrop {
  readonly node = new Container()
  readonly shelf = new Shelf<World>(load, drop)
  private readonly plate = new Sprite(Texture.WHITE); private readonly four = new Container(); private readonly sprites: Sprite[] = []; private sky: AshSky | null = null
  shown = ''
  constructor() { for (const _ of layers) { const s = new Sprite(); s.anchor.set(0.5); this.sprites.push(s); this.four.addChild(s) } this.node.addChild(this.plate, this.four) }

  /** The painting of the Dojo, when it can be used at once. */
  get ash(): Ash | null { return this.shelf.ready('ash')?.ash ?? null }
  /** Puts a world on screen, now if it is loaded. Until it is, only its colour is seen. False when something newer came meanwhile. */
  async show(name: string): Promise<boolean> {
    if (name === this.shown) { this.shelf.keep(name); return true }
    const now = this.shelf.ready(name)
    if (now) { this.hang(name, now); return true }
    this.clear(name)
    const w = await this.shelf.want(name)
    if (!w) return false
    this.hang(name, w)
    return true
  }
  private clear(name: string): void {
    this.sky?.destroy(); this.sky = null; this.four.visible = false; this.shown = ''; this.plate.tint = plain[name] ?? 0x1a1226
    for (const s of this.sprites) s.texture = Texture.EMPTY
  }
  private hang(name: string, w: World): void {
    this.clear(name)
    if (w.ash) { this.sky = new AshSky(w.ash); this.node.addChild(this.sky.node) } else { w.tex.forEach((t, i) => { this.sprites[i]!.texture = t }); this.four.visible = true }
    // One world at a time stays in graphics memory.
    this.shown = name; this.shelf.keep(name)
  }
  update(cam: Camera, w: number, h: number, dt: number, ground = h): void {
    this.plate.visible = !this.shown
    if (this.plate.visible) this.plate.setSize(w, h)
    if (this.sky) this.sky.update(cam, w, h, dt, ground); else if (this.four.visible) this.slide(cam, w, h)
  }
  private slide(cam: Camera, w: number, h: number): void {
    const v = cam.view, px = h / v.h, zoom = 720 / v.h
    for (let i = 0; i < layers.length; i++) {
      const s = this.sprites[i]!, f = layers[i]![1], t = s.texture
      if (!t || t.width < 2) continue
      // A spare margin for the slide, plus the ragged painted border.
      const k = Math.max(w / 1920, h / 1080) * (1.08 + f * 0.24 + (zoom - 1) * f * 0.5)
      const spareX = Math.max(0, (1920 * k - w) / 2 - 8), spareY = Math.max(0, (1080 * k - h) / 2 - 6)
      const dx = (cam.wide > 1280 ? (0.5 - v.x / cam.wide) * 2 * spareX * Math.min(1, 0.4 + f) : -(v.x - 640) * f * px * 0.8) + v.sx * f, dy = -(v.y - 420) * f * px * 0.6 + v.sy * f
      s.scale.set(k * 1920 / t.width, k * 1080 / t.height)
      s.position.set(w / 2 + Math.max(-spareX, Math.min(spareX, dx)), h / 2 + Math.max(-spareY, Math.min(spareY, dy)))
    }
  }
}
