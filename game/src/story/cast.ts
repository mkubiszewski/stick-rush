import { type Application, Container, Rectangle } from 'pixi.js'
import type { ClipName } from '../anim/clips'
import type { Pick } from '../anim/animator'
import { loadFighter } from '../anim/assets'
import type { Mood } from '../anim/pose'
import type { FxEvent } from '../sim/types'
import type { Atlas } from '../view/atlas'
import { FighterView, react, type Ground } from '../view/fighter'
import type { Ribbons } from '../view/ribbon'
import { type Art, dress, loadFolk } from './folk'
import type { Voice } from './lens'
import type { Painter } from './paint/painter'
import type { Walker } from './scenery'
import type { Story } from './story'
import type { StoryBody, StoryState } from './types'

export interface Still { canvas: HTMLCanvasElement; x: number; y: number; unit: number }
const HEROES: Record<string, string> = { ja: 'scarf', iga: 'scarf', ty: 'pal', olek: 'pal' }
/** Who sits on a mat and not on a bench. */
const mats = new Set(['lina'])
/** Poses the chapters ask for by name. */
const asked: Record<string, ClipName> = { sit: 'sit', sleep: 'sleep', doze: 'doze', wave: 'wave', cheer: 'cheer', dance: 'dance', flail: 'flail', climb: 'climb', hold: 'carry', carry: 'carry', kneel: 'kneel', point: 'point', bow: 'bow', arms: 'arms', lean: 'lean' }
const spoken: Record<string, ClipName> = { anger: 'scold', sad: 'sorrow', resign: 'sorrow', tired: 'sorrow', fear: 'cower', awe: 'marvel', proud: 'akimbo', ask: 'asking', joy: 'chuckle' }
const faces: Record<string, Mood> = { anger: 'fierce', sad: 'sad', resign: 'sad', tired: 'sad', fear: 'awe', awe: 'awe', joy: 'smile', proud: 'smile', sly: 'smile', relief: 'smile', focus: 'calm' }
const above = new Set(['door', 'roof', 'table', 'stove', 'window', 'shelf', 'deski'])
/** Everybody on the stage of the campaign: who they are, how they stand and what their faces say. */
export class Cast {
  readonly views = new Map<number, FighterView>(); readonly behind = new Container(); readonly front = new Container(); readonly passers = new Container()
  private readonly kinds = new Map<number, string>(); private readonly arts = new Map<string, Art>(); private readonly stills = new Map<string, Still>(); private readonly walks = new Map<string, HTMLCanvasElement>()
  private folk: Awaited<ReturnType<typeof loadFolk>> | null = null; private story!: Story; private voice: Voice | null = null; private age = 0; private danger = false; private fresh = new Set<number>()
  private readonly pals = new Map<string, Awaited<ReturnType<typeof loadFighter>>>()
  constructor(private readonly app: Application, private readonly atlas: Atlas, private readonly shadows: Container) {}

  async prepare(story: Story, _s: StoryState): Promise<void> {
    this.story = story; this.arts.clear()
    const [folk, a, b] = await Promise.all([loadFolk(), loadFighter('scarf'), loadFighter('pal')])
    this.folk = folk; this.pals.set('scarf', a); this.pals.set('pal', b)
  }
  reset(): void { for (const v of this.views.values()) v.destroy(); this.views.clear(); this.kinds.clear() }

  private who(s: StoryState, p: StoryBody): string {
    if (p.kind) return p.kind
    if (p.id === 0) return this.story.saga.look(s, 'ja').name === 'Olek' ? 'olek' : 'ja'
    return this.story.saga.look(s, 'ja').name === 'Olek' ? 'ja' : 'ty'
  }
  private art(s: StoryState, kind: string, size: number): Art {
    const hero = HEROES[kind]
    if (hero && (kind !== 'iga' || size >= 0.7)) return { ...this.pals.get(hero)!, build: 'folk' }
    let a = this.arts.get(kind)
    if (!a) { const q = this.story.saga.look(s, kind); a = dress(this.folk!, kind, q.col, q.hat, size); this.arts.set(kind, a) }
    return a
  }
  private view(s: StoryState, p: StoryBody, place: Ground): FighterView {
    const kind = this.who(s, p), old = this.views.get(p.id)
    if (old && this.kinds.get(p.id) === kind) return old
    old?.destroy()
    const art = this.art(s, kind, p.st.size ?? 1), v = new FighterView(this.atlas, HEROES[kind] ?? art.build, art, this.story.sim.moves)
    v.setMoves(this.story.sim.moves); v.light(place); v.anim.story = (q, tick, phase) => this.pose(q as StoryBody, art.build, tick, phase)
    this.views.set(p.id, v); this.kinds.set(p.id, kind); this.shadows.addChild(v.shadow); this.fresh.add(p.id)
    return v
  }
  light(place: Ground): void { for (const v of this.views.values()) v.light(place) }

  onStep: (p: StoryBody, x: number, power: number) => void = () => undefined; onSwing: (p: StoryBody, k: string) => void = () => undefined; onSkid: (x: number, y: number, dir: number, power: number) => void = () => undefined
  tick(s: StoryState, place: Ground, voice: Voice | null): void {
    this.voice = voice; this.age++
    this.danger = s.saga.on || s.players.some((p) => p.team === 1 && !p.dead && !p.meek && !p.npc && Math.abs(p.x - (s.players[0]?.x ?? 0)) < 760)
    for (const p of s.players) {
      if (p.look) continue
      const v = this.view(s, p, place), home = p.back ? this.behind : this.front
      if (v.node.parent !== home) home.addChild(v.node)
      v.feel = this.face(s, p)
      v.tick(s, p, place)
      if (!p.hide) {
        for (const q of v.steps) this.onStep(p, q.x, q.power)
        if (v.skid) this.onSkid(p.x, p.y, Math.sign(v.skid), Math.abs(v.skid))
      }
      if (v.swing) this.onSwing(p, v.swing)
    }
    for (const [id, v] of this.views) if (!s.players.some((p) => p.id === id && !p.look)) { v.destroy(); this.views.delete(id); this.kinds.delete(id) }
    this.order(s)
  }
  /** Whoever strikes is in front of whoever is struck; heroes stand before the crowd. */
  private order(s: StoryState): void {
    const list = s.players.filter((p) => !p.back && this.views.has(p.id)).sort((a, b) => this.rank(a) - this.rank(b))
    list.forEach((p, i) => { const n = this.views.get(p.id)!.node; if (n.parent === this.front && this.front.getChildIndex(n) !== i) this.front.setChildIndex(n, Math.min(i, this.front.children.length - 1)) })
  }
  private rank(p: StoryBody): number { return (p.act ? 4 : 0) + (p.id < 4 ? 2 : 0) + (p.npc ? 0 : 1) }

  private face(s: StoryState, p: StoryBody): Mood | null {
    const v = this.voice
    if (v?.p?.id === p.id) { const open = v.open && Math.sin(this.age * 0.9) + Math.sin(this.age * 0.37 + 1) > -0.35; return open ? 'talk' : faces[v.mood] ?? null }
    if (v?.p && Math.abs(v.p.x - p.x) < 420) return v.mood === 'fear' ? 'awe' : v.mood === 'sad' ? 'sad' : v.mood === 'joy' ? 'smile' : null
    if (p.pose === 'cheer' || p.pose === 'dance' || p.pose === 'wave') return 'smile'
    return p.id < 4 && s.phase === 'fight' && this.danger ? 'fierce' : null
  }
  private pose(p: StoryBody, build: Art['build'], tick: number, phase: number): Pick | null {
    const r = (name: ClipName, t = tick, blend = 8, key: string = name): Pick => ({ name, t, key, blend }), part = p.part?.st
    if (part === 'fall') return r('flail', tick, 4)
    if (part === 'climb') return r('climb', tick, 5)
    if (part === 'reel') return r('dangle', tick, 4)
    if (p.ground < 0) return p.pose && asked[p.pose] ? r(asked[p.pose]!) : null
    const v = Math.abs(p.vx) / (p.st.size ?? 1), says = this.voice?.p?.id === p.id
    if (p.pose && (v < 0.6 || p.pose === 'dance')) { const c = asked[p.pose]; if (c) return r(c === 'sit' && mats.has(p.kind ?? '') ? 'sitLow' : c === 'sit' && says && this.voice!.open ? 'sitTell' : c === 'kneel' && p.hold ? 'work' : c) }
    if (p.warn! > 0) return r('coil', tick, 5)
    if (p.stance) return r('bide', tick, 6)
    if (p.guard || p.dash || p.chase >= 0) return null
    const calm = !!p.npc || !!p.meek || p.id < 4 && !this.danger
    if (v > 0.7 && p.run) return calm && v < 3 && p.vx * p.f > 0 ? r(p.hold ? 'carryWalk' : 'stroll', phase, 5) : p.hold && p.vx * p.f > 0 && v < 4 ? r('carryWalk', phase, 5) : null
    if (v > 1.2 || !calm) return null
    if (p.hold) return r(above.has(p.hold) ? 'hoist' : 'carry')
    if (says) return r(this.voice!.open ? spoken[this.voice!.mood] ?? 'tell' : 'listen', tick, 9)
    if (this.voice?.p && Math.abs(this.voice.p.x - p.x) < 420) return r('listen', tick + p.id * 31, 9)
    if (p.id < 4) return p.hp < p.max * 0.22 ? null : r('ready', tick, 9)
    return r(build === 'big' ? 'standBig' : build === 'old' ? 'standOld' : 'stand', tick + p.id * 37, 9)
  }
  react(e: FxEvent, s: StoryState): void { react(this.views, e, s) }
  render(a: number, s: StoryState, place: Ground, ribbons: Ribbons, dt = 1): void {
    for (const p of s.players) {
      const v = this.views.get(p.id)
      if (!v) continue
      const seen = !p.hide && !(p.dead && p.team === 1 && p.ground >= 0 && s.tick - (this.fell.get(p.id) ?? s.tick) > 80)
      v.node.visible = seen; v.shadow.visible = seen
      if (p.dead && !this.fell.has(p.id)) this.fell.set(p.id, s.tick); else if (!p.dead) this.fell.delete(p.id)
      if (seen) v.render(a, s, place, ribbons, this.views, undefined, dt)
    }
    this.fresh.clear()
  }
  private readonly fell = new Map<number, number>()
  /** Things in hands and on feet are painted by the chapters; they only need to know where the hands are. */
  dress(_a: number, paint: (p: StoryBody, joints: number[][], k: number) => void): void {
    for (const v of this.views.values()) {
      const p = v.p as StoryBody
      if (!p || p.hide || p.dead || !(p.shoes || p.luggage || p.hold || p.wet)) continue
      const f = v.figure, k = f.skeleton, at = (x: number, y: number): number[] => [f.worldX(x), f.worldY(y)]
      const { armN: a, armF: b, legN: c, legF: d } = k
      // A suitcase hangs 29 units below the far hand and stands on the floor when the hand is lower than that.
      const far = at(b[4]!, b[5]!); if (p.luggage) far[1] = Math.min(far[1]!, p.y - 29 * (p.st.size ?? 1))
      // Head, neck, hips, then elbow and hand, knee and foot for the near and the far side, shoulders and waist.
      paint(p, [at(k.neckX, k.neckY - 8), at(k.neckX, k.neckY), at(k.hipX, k.hipY), at(a[2]!, a[3]!), at(a[4]!, a[5]!), at(b[2]!, b[3]!), far, at(c[2]!, c[3]!), at(c[4]!, c[5]! + 3), at(d[2]!, d[3]!), at(d[4]!, d[5]! + 3), at(a[0]!, a[1]!), at(b[0]!, b[1]!), at(k.waistX, k.waistY)], p.st.size ?? 1)
    }
  }

  // ---------------------------------------------------------------- people who are part of the scenery
  private pocket: { v: FighterView; key: string } | null = null
  private model(kind: string, col: string, hat: string, size: number): FighterView {
    const key = [kind, col, hat].join()
    if (this.pocket?.key === key) return this.pocket.v
    this.pocket?.v.destroy()
    const hero = hat === 'scarf' ? 'scarf' : kind.startsWith('olek') ? 'pal' : null, art: Art = hero ? { ...this.pals.get(hero)!, build: 'folk' } : dress(this.folk!, kind, col, hat, size)
    const v = new FighterView(this.atlas, hero ?? art.build, art, this.story.sim.moves)
    v.figure.light([1, 1, 1], [0.6, 0.5, 0.35], [0.56, 0.5, 0.66]); this.pocket = { v, key }
    return v
  }
  private print(v: FighterView, clip: ClipName, t: number, box: Rectangle, unit: number): HTMLCanvasElement {
    v.pose(clip, t)
    return this.app.renderer.extract.canvas({ target: v.figure.mesh, frame: box, resolution: unit, clearColor: [0, 0, 0, 0] }) as unknown as HTMLCanvasElement
  }
  still(col: string, hat: string, f: number, key: string): Still | null {
    if (!this.folk) return null
    const id = key + col + hat + f
    let q = this.stills.get(id)
    if (!q) {
      const box = new Rectangle(-44, -104, 88, 110), v = this.model(key, col, hat, 1), c = this.print(v, key.startsWith('wosk') ? 'akimbo' : 'stand', key.length * 9, box, 3)
      q = { canvas: f < 0 ? mirror(c) : c, x: 44 * 3, y: 104 * 3, unit: 1 / 3 }
      if (this.stills.size > 40) this.stills.delete(this.stills.keys().next().value!)
      this.stills.set(id, q)
    }
    return q
  }
  private readonly heads = new Map<string, string>()
  /** The face beside the words, lips closed or moving. */
  head(s: StoryState, who: string, mood: string, open: boolean): string {
    const look = this.story.saga.look(s, who); if (!look || !this.folk) return ''
    const at = who === 'ja' ? 0 : who === 'ty' ? 1 : -1, kind = at < 0 ? who : this.who(s, { id: at } as StoryBody), id = [kind, look.col, look.hat, open ? 'talk' : mood].join()
    let url = this.heads.get(id)
    if (url === undefined) {
      const art = this.art(s, kind, 1), v = new FighterView(this.atlas, HEROES[kind] ?? art.build, art, this.story.sim.moves)
      v.figure.light([1.05, 1, 0.95], [1, 0.7, 0.42], [0.58, 0.5, 0.68]); v.pose('listen', 30, open ? 'talk' : faces[mood] ?? 'calm')
      const k = v.figure.skeleton, x = v.figure.worldX(k.neckX), y = v.figure.worldY(k.neckY)
      const c = this.app.renderer.extract.canvas({ target: v.figure.mesh, frame: new Rectangle(x - 20, y - 31, 44, 44), resolution: 4, clearColor: [0, 0, 0, 0] }) as unknown as HTMLCanvasElement
      url = c.toDataURL(); v.destroy(); this.heads.set(id, url)
    }
    return url
  }
  /** Passers-by: a dozen drawings of a walk, printed once for each kind of person. */
  readonly passer = (g: Painter, joints: number[][], o: Walker): void => {
    if (!this.folk) return
    const FRAMES = 14, W = 72, H = 104, U = 2, id = o.hat + o.col
    let strip = this.walks.get(id)
    if (!strip) {
      strip = document.createElement('canvas'); strip.width = W * U * FRAMES; strip.height = H * U
      const c = strip.getContext('2d')!, v = this.model('p' + o.hat + o.col, o.col, o.hat, o.hat === 'kid' ? 0.6 : 1), box = new Rectangle(-W / 2, -H + 6, W, H)
      for (let i = 0; i < FRAMES; i++) c.drawImage(this.print(v, 'stroll', i / FRAMES, box, U), i * W * U, 0)
      if (this.walks.size > 24) this.walks.delete(this.walks.keys().next().value!)
      this.walks.set(id, strip)
    }
    const a = joints[8]!, b = joints[10]!, x = (a[0]! + b[0]!) / 2, y = Math.max(a[1]!, b[1]!), k = o.k, n = Math.floor((((x * o.f) / (68 * k)) % 1 + 1) % 1 * FRAMES)
    g.save(); g.translate(x, y); g.scale(o.f * k, k); g.drawImage(strip, n * W * U, 0, W * U, H * U, -W / 2, -H + 6, W, H); g.restore()
  }
}
function mirror(c: HTMLCanvasElement): HTMLCanvasElement {
  const o = document.createElement('canvas'), q = o.getContext('2d')!
  o.width = c.width; o.height = c.height; q.translate(c.width, 0); q.scale(-1, 1); q.drawImage(c, 0, 0)
  return o
}
