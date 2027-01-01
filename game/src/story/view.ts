import { AlphaFilter, type Application, BlurFilter, Container, Graphics, Sprite, Texture } from 'pixi.js'
import type { Simulation } from '../sim/adapter'
import type { FxEvent, WorldSolid } from '../sim/types'
import type { Atlas } from '../view/atlas'
import { Cues } from '../view/cues'
import { Effects } from '../view/effects'
import { type FighterView, type Ground } from '../view/fighter'
import { Particles } from '../view/particles'
import { Ribbons } from '../view/ribbon'
import { Cast } from './cast'
import { Glide } from './glide'
import { Lens, type Voice } from './lens'
import { color } from './paint/pages'
import { Painter } from './paint/painter'
import type { Page, Palette, Scenery } from './scenery'
import type { Story } from './story'
import type { StoryBody, StoryState } from './types'

const INK = '#0b0e16'
const rgb = (c: string): [number, number, number] => { const v = color(c); return [v[0] / 255, v[1] / 255, v[2] / 255] }
/** Light of a place, taken from the colours its painter used, so figures belong to the picture they stand in. */
class Place implements Ground {
  theme: Ground['theme'] = { ambient: [1, 1, 1], rim: [1, 0.8, 0.6], shadow: [0.5, 0.46, 0.62], wind: -0.4, dust: 0xffe2c8, glow: 0xffb066, stone: 0xd8c8b0 }
  solids: WorldSolid[] = []; name = ''
  under(x: number, y: number): number { let best = 1e9; for (const q of this.solids) if (x >= q.x && x <= q.x + q.w && q.y >= y - 14 && q.y < best) best = q.y; return best }
  read(p: Palette | undefined): boolean {
    if (!p || p.name === this.name) return false
    this.name = p.name
    const l = rgb(p.light), t = rgb(p.tone[2] ?? p.mist), dim = p.night ? 0.84 : 1.02, hex = (c: string): number => { const v = color(c); return v[0] << 16 | v[1] << 8 | v[2] }
    this.theme = {
      ambient: l.map((v, i) => (0.72 + v * 0.22 + t[i]! * 0.08) * dim) as [number, number, number], rim: l,
      shadow: t.map((v) => 0.34 + v * 0.34) as [number, number, number], wind: -0.4, dust: hex(p.mist), glow: hex(p.lamp ?? p.light), stone: hex(p.tone[1] ?? p.mist),
    }
    return true
  }
}
/**
 * The picture of the campaign. Chapters paint their places through the painter, people are the same skinned figures that fight,
 * and both are placed between two ticks, so the road moves as smoothly as whoever walks on it.
 */
export class StoryView {
  readonly node = new Container(); private readonly sheet = new Container(); private readonly under = new Graphics(); private readonly night: Container; private readonly far: Container; private readonly soft = new BlurFilter({ strength: 0, quality: 3 })
  readonly lens = new Lens(); readonly painter = new Painter(7); readonly bits: Particles
  onEvent: (e: FxEvent, s: StoryState) => void = () => undefined
  calm = false
  private readonly place = new Place(); readonly cast: Cast; private readonly effects: Effects; private readonly cues = new Cues(0); private readonly glide = new Glide()
  private readonly world = [new Container(), new Container(), new Container()] as const; private readonly shadows = new Container(); private readonly ribbons = new Ribbons()
  private readonly impactVeil = new Sprite(Texture.WHITE); private veilAt = 0; private veilMax = 1; private veilAlpha = 0
  private ticks = 0; private voice: Voice | null = null; private round = -1; private map = -1; private scene!: Scenery; private story!: Story

  constructor(private readonly app: Application, atlas: Atlas) {
    this.bits = new Particles(atlas); this.cast = new Cast(app, atlas, this.shadows)
    this.effects = new Effects(this.bits, this.lens, this.place, this.cast.views as Map<number, FighterView>)
    this.effects.onVeil = (tint, alpha, ticks) => {
      if (!this.lens.motion) return
      this.impactVeil.tint = tint; this.veilAlpha = alpha; this.veilMax = ticks; this.veilAt = ticks
    }
    this.cast.onSkid = (x, y, dir, power) => this.effects.skid(x, y, dir, power)
    this.impactVeil.visible = false
    const [back, mid, top] = this.world, l = this.painter.layers.map((q) => q.node), night = new Container()
    back.addChild(this.cast.passers, this.shadows, this.ribbons.mesh, this.cast.behind); mid.addChild(this.cast.front); top.addChild(this.bits.node)
    // The dark is painted apart, so that light can rub holes in it without touching the world below.
    night.addChild(l[4]!); night.filters = [new AlphaFilter({ alpha: 1 })]; this.night = night; this.far = l[0]!
    // The painter's layers are drawn by hand and have no bounds of their own, so a filter must be told how big the picture is.
    night.filterArea = this.far.filterArea = app.screen
    this.sheet.addChild(l[0]!, l[1]!, back, l[2]!, mid, l[3]!, top, night, l[5]!, l[6]!)
    this.node.addChild(this.under, this.sheet, this.impactVeil)
  }
  /** What the scenery needs from its page. */
  page(t: (x: string) => string, colors: string[]): Page {
    return { document, Lang: { t, add: () => undefined }, BrawlView: { colors, cam: () => this.lens.view }, figure: this.cast.passer }
  }
  async open(story: Story, s: StoryState): Promise<void> {
    this.story = story; this.scene = story.scenery!; this.scene.SagaView.clear(); this.scene.World.rich(); this.reset()
    await this.cast.prepare(story, s)
    // The lens needs one look before anything is drawn: without a zoom a chapter would paint an endless road.
    this.tick(story.sim, s)
  }
  reset(): void { this.lens.reset(); this.cues.reset(); this.bits.clear(); this.cast.reset(); this.glide.clear(); this.veilAt = 0; this.impactVeil.visible = false; this.round = this.map = -1 }

  tick(sim: Simulation, s: StoryState): void {
    if (s.round !== this.round || s.map !== this.map) { if (this.round !== s.round) this.lens.reset(); this.round = s.round; this.map = s.map; this.bits.clear(); this.glide.clear() }
    this.ticks++; this.place.solids = sim.solids(s)
    this.voice = this.scene.SagaView.voice(s)
    this.cues.take(s, (e) => this.react(e, s))
    this.cast.tick(s, this.place, this.voice); this.glide.tick(s)
    if (this.veilAt > 0) this.veilAt--
    this.lens.tick(sim, s, this.voice, (k) => this.story.saga.lines(s, k)?.length ?? 0)
  }
  private react(e: FxEvent, s: StoryState): void {
    if (e.t === 'shake') this.lens.hit(e.n ?? 5)
    this.cast.react(e, s); this.effects.show(e, s); this.onEvent(e, s)
  }
  render(a: number, dt: number, s: StoryState): void {
    if (!this.lens.z) return
    const { width: w, height: h } = this.app.screen, l = this.lens, v = l.view, g = this.painter
    l.blend(a)
    const q = this.glide.at(s, a), t = this.ticks + a, x = w / 2 + v.sx, y = h / 2 + v.sy
    this.shown = q; g.begin(w, h, this.app.renderer.resolution)
    this.back(g.to(0), q, w, h, t); this.middle(g, q, x, y); this.front(g.to(3), q, x, y, t, a)
    g.to(6).setTransform(1, 0, 0, 1, 0, 0); this.scene.SagaView.lens(q); this.scene.SagaView.screen(g, w, h, t, q)
    if (this.place.read(this.scene.World.look())) this.cast.light(this.place)
    for (const c of this.world) { c.scale.set(v.z); c.position.set(x - v.x * v.z, y - v.y * v.z) }
    this.ribbons.begin(); this.cast.render(a, s, this.place, this.ribbons, dt); this.ribbons.end()
    this.bits.update(s.freeze && s.phase === 'fight' ? dt * 0.25 : dt); g.end(); this.wishes(w, h)
    this.impactVeil.visible = this.veilAt > 0 && !!this.lens.motion
    if (this.impactVeil.visible) { this.impactVeil.setSize(w, h); this.impactVeil.alpha = this.veilAlpha * (this.veilAt / this.veilMax) }
  }
  /** What a chapter asked for as a whole: weak eyes, a dark night, a picture turned upside down. */
  private wishes(w: number, h: number): void {
    const { fog, turn, layers } = this.painter, turned = turn.x !== 1 || turn.y !== 1
    this.night.visible = layers[4]!.list.length > 0
    this.soft.strength = fog * 7; this.far.filters = fog > 0.02 ? [this.soft] : []
    this.under.visible = turned; this.sheet.scale.set(turn.x, turn.y); this.sheet.pivot.set(w / 2, h / 2); this.sheet.position.set(w / 2, h / 2)
    if (turned) this.under.clear().rect(0, 0, w, h).fill(0x1a0c14)
  }
  private enter(g: Painter, x: number, y: number): void { const v = this.lens.view; g.setTransform(v.z, 0, 0, v.z, x - v.x * v.z, y - v.y * v.z); g.globalAlpha = 1 }
  private back(g: Painter, s: StoryState, w: number, h: number, t: number): void {
    const { SagaView, World } = this.scene, v = this.lens.view, half = w / v.z / 2 + 40
    SagaView.backdrop(g, w, h, v, s, t, { label: this.label, line: this.line, person: this.person, dpr: Math.min(2, this.app.renderer.resolution), tall: this.lens.screen.touch && this.lens.screen.tall, colors: this.colors, touch: this.lens.screen.touch })
    this.enter(g.to(1), w / 2 + v.sx, h / 2 + v.sy)
    SagaView.behind(s)
    for (const q of this.story.sim.solids(s)) if (q.x < v.x + half && q.x + q.w > v.x - half) {
      g.globalAlpha = 1
      if (SagaView.solid(g, q, s)) continue
      const hp = s.blocks[q.i] ?? 99
      World.solid(g, q, q.t === 5 && hp < 38 ? Math.sin(t * 1.7) * 2.5 : 0, hp < (q.t === 2 ? 15 : 38))
    }
    for (const [x, y] of this.story.sim.arenas[s.map]!.hooks ?? []) this.ring(g, s, x, y, t)
    for (const p of s.players) if (!p.dead && !p.hide) World.stand(g, p.x, p.y, p.h, p.id < 4)
  }
  private middle(g: Painter, s: StoryState, x: number, y: number): void {
    g.to(1); for (const p of s.players) if (p.back && this.beastly(p)) { this.enter(g, x, y); this.scene.SagaView.beast(p) }
    this.enter(g.to(2), x, y); this.scene.SagaView.middle(s)
  }
  private beastly(p: StoryBody): boolean { return !!p.look && !p.dead && !p.hide }
  private front(g: Painter, s: StoryState, x: number, y: number, t: number, a: number): void {
    this.enter(g, x, y)
    for (const p of s.players) if (!p.back && this.beastly(p)) this.scene.SagaView.beast(p)
    this.cast.dress(a, (p, joints, k) => this.scene.SagaView.dress(p, joints, g, k))
    g.globalAlpha = 1
    this.scene.SagaView.front(s); this.scene.Life.front(g, s, t, this.calm)
    g.globalAlpha = 1
    for (const p of s.players) if (!p.dead && !p.hide) this.marks(g, p, t)
  }
  /** Over a foe that is about to strike, over a cracked one, over one who waits for a mistake. */
  private marks(g: Painter, p: StoryBody, t: number): void {
    const y = p.y - p.h - 30
    if (p.npc) return
    if (p.warn! > 0) { const k = 1 + 0.18 * Math.sin(t / 2); this.label('!', p.x, y, 44 * k, p.poiseMax ? '#ff3b4e' : '#ffd23f') }
    if (p.stance) this.eye(g, p.x, y + 12)
    if (p.broken) for (let i = 0; i < 4; i++) { const u = t / 9 + i * Math.PI / 2; this.label('★', p.x + Math.cos(u) * 34, y + 8 + Math.sin(u) * 8, 19, '#ffd23f') }
    if (p.team === 1 && !p.boss && !p.meek && p.hp < p.max) { const w = 50, k = Math.max(0, p.hp / p.max); g.fillStyle = '#0b0e16b8'; g.fillRect(p.x - w / 2 - 1, y - 5, w + 2, 6); g.fillStyle = k < 0.3 ? '#ff3b4e' : '#f0e7d3'; g.fillRect(p.x - w / 2, y - 4, k * w, 4) }
  }
  private eye(g: Painter, x: number, y: number): void { g.strokeStyle = '#8ff4ff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 13, y); g.quadraticCurveTo(x, y - 14, x + 13, y); g.quadraticCurveTo(x, y + 14, x - 13, y); g.stroke(); g.fillStyle = '#8ff4ff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill() }
  private ring(g: Painter, s: StoryState, x: number, y: number, t: number): void {
    const near = s.players.some((p) => p.id < 4 && !p.dead && !p.act && Math.hypot(p.x - x, p.y - p.h * 0.62 - y) < 330), used = s.players.find((p) => p.act?.k === 'swing' && p.act.at?.[0] === x)
    const lean = used ? Math.max(-1, Math.min(1, (used.x - x) / 170)) * 7 : Math.sin(t / 50 + x) * 2
    this.line(INK, 4, x, y - 900, x, y - 26); this.line(INK, 4, x, y - 26, x + lean, y - 12)
    if (near || used) g.soft(x + lean, y, 70, 70, '#dcb871', used ? 0.5 : 0.22 + 0.08 * Math.sin(t / 12))
    for (const [w, c] of [[7, INK], [2.8, near || used ? '#f2cf86' : '#a08c6c']] as const) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x + lean, y, 12, 0, 7); g.stroke() }
  }
  colors: string[] = ['#d8402c', '#f0c23c']
  t: (x: string) => string = (x) => x
  /** Where a voice comes from, in points of the screen. */
  mouth(who: string, by: number): [number, number] | null {
    const s = this.shown, at = s && this.scene.SagaView.mouthAt(s, who, by); if (!at) return null
    return this.spot(at[0], at[1])
  }
  spot(x: number, y: number): [number, number] { const v = this.lens.view, { width: w, height: h } = this.app.screen; return [w / 2 + v.sx + (x - v.x) * v.z, h / 2 + v.sy + (y - v.y) * v.z] }
  head(who: string, mood: string, open: boolean): string { return this.shown ? this.cast.head(this.shown, who, mood, open) : '' }
  bars(s: StoryState): boolean { return this.scene.SagaView.bars(s) }
  tone(text: string): string { return this.scene.SagaView.tone(text) }
  credits(s: StoryState): [string, string, string] { return this.scene.SagaView.credits?.(s) ?? ['', '', ''] }
  /** The state as it was last shown, between two ticks. */
  shown: StoryState | null = null
  private readonly line = (c: string, w: number, ...p: number[]): void => { const g = this.painter; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!); g.stroke() }
  private readonly label = (text: string | number, x: number, y: number, size: number, col: string, align = 'center', edge: string | null = INK): void => {
    const g = this.painter
    g.font = size >= 26 ? `400 ${size}px Marcellus, Georgia, serif` : `700 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.textAlign = align; g.textBaseline = 'alphabetic'
    const say = this.t(String(text))
    if (edge) { g.strokeStyle = edge.length === 7 ? edge + 'b0' : edge; g.lineWidth = Math.max(2.5, size * 0.13); g.strokeText(say, x, y) }
    g.fillStyle = col; g.fillText(say, x, y)
  }
  /** A person who is part of a thing: a wax figure, a portrait, somebody in a basket. */
  private readonly person = (x: number, y: number, col: string, hat: string, f: number, size: number, key: string): void => {
    const c = this.cast.still(col, hat, f, key); if (c) { const k = size * c.unit; this.painter.drawImage(c.canvas, x - c.x * k, y - c.y * k, c.canvas.width * k, c.canvas.height * k) }
  }
}
