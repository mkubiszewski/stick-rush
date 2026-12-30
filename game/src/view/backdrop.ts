import { Assets, Container, Sprite, type Texture } from 'pixi.js'
import type { Camera } from './camera'

const layers = [['sky', 0.02], ['far', 0.07], ['mid', 0.16], ['near', 0.34]] as const
/** Four painted layers that slide at their own depth. They live in screen space, so any aspect ratio is covered. */
export class Backdrop {
  readonly node = new Container()
  private readonly sprites: Sprite[] = []
  private theme = ''
  constructor() { for (const _ of layers) { const s = new Sprite(); s.anchor.set(0.5); this.sprites.push(s); this.node.addChild(s) } }

  static load(theme: string): Promise<Texture[]> {
    return Promise.all(layers.map(([n]) => Assets.load<Texture>(`assets/${theme}-${n}.webp`)))
  }
  async show(theme: string): Promise<void> {
    if (theme === this.theme) return
    const old = this.theme, set = await Backdrop.load(theme)
    this.theme = theme
    set.forEach((t, i) => { this.sprites[i]!.texture = t })
    // One world at a time stays in graphics memory.
    if (old) for (const [n] of layers) void Assets.unload(`assets/${old}-${n}.webp`).catch(() => undefined)
  }
  update(cam: Camera, w: number, h: number): void {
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
