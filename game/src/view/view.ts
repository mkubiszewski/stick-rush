import { type Application, Container, Rectangle } from 'pixi.js'
import { fighterIds, loadFighter } from '../anim/assets'
import type { Simulation } from '../sim/adapter'
import type { Body, FxEvent, SimState } from '../sim/types'
import { type Atlas, KIT, kit, loadAtlas } from './atlas'
import { Backdrop } from './backdrop'
import { Camera } from './camera'
import { Cues } from './cues'
import { Dark } from './dark'
import { Effects } from './effects'
import { FighterView, react } from './fighter'
import { Objects } from './objects'
import { Particles } from './particles'
import { Ribbons } from './ribbon'
import { Stage } from './stage'

/**
 * The picture of a match. `tick` is called once per simulated tick, `render` once per screen refresh.
 * It reads the rules and never writes to them.
 */
interface Trace { v: FighterView | null; body: SimState['players'][number]; at: [number, number] }
export class View {
  readonly camera = new Camera(); readonly backdrop = new Backdrop(); readonly bits: Particles; readonly stage: Stage
  onEvent: (e: FxEvent, s: SimState) => void = () => undefined
  /** A sole that came down, and a limb that cut the air: moments only the drawing knows. */
  onStep: (p: Body, x: number, power: number) => void = () => undefined; onSwing: (p: Body, k: string) => void = () => undefined
  readonly node = new Container(); private readonly app: Application; readonly atlas: Atlas
  private readonly world = new Container(); private readonly actors = new Container(); private readonly shadows = new Container()
  private readonly ribbons = new Ribbons(); private readonly objects: Objects; private readonly effects: Effects; private readonly cues = new Cues(); private readonly dark = new Dark()
  private readonly fighters = new Map<number, FighterView>(); private readonly kinds = new Map<number, string>()
  private arena = -1; private round = -1; private building: Promise<void> = Promise.resolve()

  private constructor(app: Application, atlas: Atlas) {
    this.app = app; this.atlas = atlas
    this.bits = new Particles(atlas); this.stage = new Stage(atlas, this.bits); this.objects = new Objects(atlas, this.bits)
    this.effects = new Effects(this.bits, this.camera, this.stage, this.fighters)
    this.world.addChild(this.stage.back, this.shadows, this.ribbons.mesh, this.actors, this.stage.front, this.objects.node, this.bits.node, this.dark.mesh)
    this.node.addChild(this.backdrop.node, this.world); app.stage.addChild(this.node)
  }
  static async create(app: Application): Promise<View> { return new View(app, await loadAtlas()) }

  /** Everything the next match needs, loaded before it starts. */
  async prepare(sim: Simulation, s: SimState): Promise<void> {
    this.ghost(null); await Promise.all([...new Set(s.roster.map((r) => fighterIds[r.fighter] ?? 'scarf')), ...(s.mode === 'coop' ? fighterIds : [])].map((id) => loadFighter(id)).concat(s.roster.map((r) => loadFighter(fighterIds[r.fighter] ?? 'scarf', r.wear?.[3]))))
    this.reset(); this.enter(sim, s); await this.building
    for (const r of s.roster) await this.fighter(sim, r.id, fighterIds[r.fighter] ?? 'scarf', r.wear)
  }
  reset(): void { for (const v of this.fighters.values()) v.destroy(); this.fighters.clear(); this.kinds.clear(); this.cues.reset(); this.bits.clear(); this.arena = this.round = -1 }

  private enter(sim: Simulation, s: SimState): void {
    this.arena = s.map; this.round = s.round
    this.stage.build(sim, s); this.flags = null; this.bits.clear(); this.camera.wide = sim.arenas[s.map]?.w ?? 1280; this.camera.aspect = this.app.screen.width / this.app.screen.height; this.camera.cut(s)
    for (const v of this.fighters.values()) v.light(this.stage)
    this.building = this.backdrop.show(this.stage.theme.id).catch((e) => { console.error('backdrop', e) })
  }
  private async fighter(sim: Simulation, id: number, who: string, wear?: number[]): Promise<void> {
    const kind = `${who}|${wear?.[3] ?? 0}`
    if (this.kinds.get(id) === kind) return
    this.kinds.set(id, kind)
    const art = await loadFighter(who, wear?.[3])
    if (this.kinds.get(id) !== kind) return
    this.fighters.get(id)?.destroy()
    const v = new FighterView(this.atlas, who, art, sim.moves); v.setMoves(sim.moves); v.light(this.stage); v.style = wear?.[0] ?? 0
    this.fighters.set(id, v); this.actors.addChild(v.node); this.shadows.addChild(v.shadow)
  }
  /** Reactions a pose machine cannot see in the state alone. */
  private react(e: FxEvent, s: SimState): void {
    react(this.fighters, e, s); this.effects.show(e, s); this.onEvent(e, s)
  }
  tick(sim: Simulation, s: SimState): void {
    if (s.map !== this.arena || s.round !== this.round) this.enter(sim, s)
    this.stage.tick(sim, s); this.objects.tick(s)
    // First what happened, then how the bodies take it: a blow and its reaction share a tick.
    this.cues.take(s, (e) => this.react(e, s))
    for (const p of s.players) {
      if (!this.fighters.has(p.id)) { const r = s.roster[p.id]; void this.fighter(sim, p.id, r ? fighterIds[r.fighter] ?? 'scarf' : p.boss ? 'wall' : fighterIds[1 + p.id % 4]!, r?.wear) }
      const v = this.fighters.get(p.id)
      if (!v) continue
      v.tick(s, p, this.stage); if (v.style) v.shine(this.bits)
      for (const q of v.steps) this.onStep(p, q.x, q.power)
      if (v.swing) this.onSwing(p, v.swing)
    }
    for (const [id, v] of this.fighters) { const here = s.players.some((p) => p.id === id); v.node.visible = here; if (!here) { v.shadow.visible = false; if (id >= s.roster.length) { v.destroy(); this.fighters.delete(id); this.kinds.delete(id) } } }
    this.camera.follow(s)
  }
  /** `a` is how far the screen is between the last two ticks, `dt` the time since the last picture, in ticks. */
  render(a: number, dt: number, s: SimState, slide?: readonly [number, number][]): void {
    const { width: w, height: h } = this.app.screen, c = this.camera
    c.aspect = w / h; c.blend(a)
    const k = h / c.view.h
    const turned = s.twist === 'flip' ? -1 : 1
    this.world.scale.set(k * turned); this.world.position.set(w / 2 - c.view.x * k * turned + c.view.sx, h / 2 - c.view.y * k * turned + c.view.sy)
    this.dark.render(s)
    this.backdrop.update(c, w, h); this.stage.render(a, s); this.objects.render(a, s)
    this.ribbons.begin()
    for (const p of s.players) { const v = this.fighters.get(p.id); if (v?.p) v.render(a, s, this.stage, this.ribbons, this.fighters, slide?.[p.id]) }
    if (this.trace?.v?.p) this.trace.v.render(a, s, this.stage, this.ribbons, this.fighters)
    this.ribbons.end()
    this.bits.update(s.freeze && s.phase === 'fight' ? dt * 0.25 : dt)
  }
  celebrate(k: number, x: number, y: number): void { this.effects.sign(k, x, y) }
  // ---------------------------------------------------------------- the course
  private trace: Trace | null = null; private flags: Container | null = null
  /** Two pennants on poles: where the clock starts and where it stops. */
  poles(xs: number[], floor: number): void {
    this.flags?.destroy({ children: true }); const box = this.flags = new Container()
    for (const x of xs) { const pole = kit(this.atlas, 'body0'), f = kit(this.atlas, 'flag'); pole.anchor.set(0.5, 1); pole.setSize(8, 250); pole.tint = 0x3a2a3c; pole.position.set(x, floor); f.scale.set(1.05 / KIT, 0.5 / KIT); f.position.set(x, floor - 245); box.addChild(pole, f) }
    this.stage.back.addChild(box)
  }
  /** The best run of the course, running beside the player as a pale figure. Null takes it away. */
  ghost(at: [number, number] | null, sim?: Simulation, s?: SimState): void {
    if (!at || !sim || !s) { this.trace?.v?.destroy(); this.trace = null; return }
    let t = this.trace
    if (!t) {
      const body = sim.save(s).players[0]!; Object.assign(body, { act: null, gun: null, stun: 0, down: 0, inv: 0, dead: false, x: at[0], y: at[1] })
      const mine: Trace = t = this.trace = { v: null, body, at }
      void loadFighter('scarf').then((art) => { if (this.trace !== mine) return; const v = mine.v = new FighterView(this.atlas, 'scarf', art, sim.moves); v.pale = true; v.light(this.stage); this.actors.addChildAt(v.node, 0) })
    }
    const b = t.body, dx = at[0] - t.at[0], dy = at[1] - t.at[1], floor = this.stage.under(at[0], at[1] - 8); t.at = at
    Object.assign(b, { x: at[0], y: at[1], vx: dx, vy: dy, ground: Math.abs(floor - at[1]) < 5 ? 0 : -1, run: Math.abs(dx) > 1 ? 1 : 0, f: Math.abs(dx) > 0.4 ? Math.sign(dx) : b.f })
    if (t.v) t.v.tick(s, b, this.stage)
  }
  /** The head of a fighter as a picture for menus and bars, drawn by the same figure that fights. */
  async portrait(sim: Simulation, id: number, suit = 0): Promise<string> {
    const who = fighterIds[id] ?? 'scarf', art = await loadFighter(who, suit), v = new FighterView(this.atlas, who, art, sim.moves)
    const s = sim.create({ roster: [{ name: '', fighter: id }, { name: '' }], mode: 'duel', arena: this.arena < 0 ? 0 : this.arena }), p = s.players[0]!
    s.phase = 'fight'; Object.assign(p, { x: 0, y: 0, f: 1, ground: 0 }); v.figure.light([1.06, 1, 0.94], [1, 0.62, 0.34], [0.56, 0.46, 0.66])
    for (let i = 0; i < 50; i++) v.tick(s, p, this.stage)
    v.render(1, s, this.stage, this.ribbons, this.fighters)
    const h = -78 * (p.st.size ?? 1), node = new Container(); node.addChild(v.figure.mesh)
    const url = await this.app.renderer.extract.base64({ target: node, frame: new Rectangle(-19, h - 9, 44, 44), resolution: 4, antialias: true })
    v.destroy(); node.destroy({ children: true })
    return url
  }
  color(id: number): string { const v = this.fighters.get(id); return '#' + (v?.color ?? 0xffffff).toString(16).padStart(6, '0') }
  toScreen(x: number, y: number): [number, number] { return [this.world.x + x * this.world.scale.x, this.world.y + y * this.world.scale.y] }
}
