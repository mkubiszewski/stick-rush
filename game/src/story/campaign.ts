import type { Application } from 'pixi.js'
import type { Mixer } from '../audio/mixer'
import type { Picture } from '../game/loop'
import type { Session } from '../game/session'
import type { Device, Pads } from '../input/pads'
import type { Touch } from '../input/touch'
import type { Simulation } from '../sim/adapter'
import type { FxEvent, Inputs, SimState } from '../sim/types'
import type { Store } from '../store'
import { CardTable } from '../ui/overlays'
import { getLang, T } from '../ui/text'
import type { Atlas } from '../view/atlas'
import { StorySound } from './sound'
import { openStory, type Story } from './story'
import type { Saved, SagaApi, StoryState } from './types'
import { journal, StoryUi } from './ui'
import { StoryView } from './view'

export interface Deps { app: Application; atlas: Atlas; pads: Pads; touch: Touch; mixer: Mixer; store: Store; root: HTMLElement; pause(): void; ended(words: [string, string, string]): void }

/** One road walked from this machine by one or two people. Any held button makes a scene that only plays run faster. */
class StorySession implements Session {
  readonly canPause = true; readonly mine: number[]
  private eager = 0; private mishaps = 0
  after: () => void = () => undefined
  constructor(readonly story: Story, readonly state: StoryState, private readonly pads: Pads, private readonly devices: Device[], private readonly view: StoryView) { this.mine = devices.map((_, i) => i) }
  get sim(): Simulation { return this.story.sim }
  advance(): boolean {
    const inputs: Inputs = {}
    this.devices.forEach((d, i) => { inputs[i] = this.pads.read(d, this.devices) })
    this.pads.settle(); this.step(inputs)
    if (this.hurried(inputs)) for (let i = 0; i < 2 && this.state.saga.still && this.state.phase === 'fight'; i++) { this.view.tick(this.sim, this.state); this.after(); this.step(inputs) }
    return true
  }
  private hurried(inputs: Inputs): boolean {
    const g = this.state.saga
    if (!g.still || this.state.phase !== 'fight' || g.time < 45) { this.eager = 0; return false }
    this.eager = Object.values(inputs).some((q) => q?.b) ? Math.min(60, this.eager + 2) : Math.max(0, this.eager - 1)
    return this.eager > ((this.state.world.hab.skips ?? 0) >= 2 ? 10 : 16)
  }
  /** A scene that breaks starts again from its beginning. A road that keeps breaking is reported, not hidden. */
  private step(inputs: Inputs): void {
    try { this.story.sim.step(this.state, inputs) } catch (e) {
      console.error(e); if (++this.mishaps > 5) throw e
      this.state.saga.veil = null; this.state.phase = 'fight'; (this.story.saga as SagaApi & { t(s: StoryState): { fail(): void } }).t(this.state).fail()
    }
  }
  close(): void { this.pads.clear() }
}

/** The campaign as the rest of the game sees it: something that opens, plays, pauses and closes. */
export class Campaign implements Picture {
  readonly story: Story; readonly view: StoryView; readonly ui: StoryUi; session: StorySession | null = null
  private readonly cards = new CardTable(); private readonly sound: StorySound; private t: (x: string) => string = (x) => x; private lang = ''; private over = false
  private constructor(private readonly deps: Deps) {
    this.view = new StoryView(deps.app, deps.atlas)
    this.story = openStory(this.view.page((x) => this.t(x), this.view.colors)); this.ui = new StoryUi(this.story, this.view); this.sound = new StorySound(deps.mixer)
    this.ui.onNext = (skip) => { const s = this.session?.state; if (s) this.story.saga.next(s, skip) }
    this.ui.onSpeak = (who, mood, x) => { if (!this.view.calm) this.sound.voice(who, mood, x) }
    this.ui.onAnswer = (n) => { const s = this.session?.state; if (s) this.story.saga.choose(s, n) }
    this.ui.onPause = () => deps.pause(); this.cards.onPick = (seat, at) => { const s = this.session?.state; if (s) this.story.choose(s, seat, at) }
    this.view.onEvent = (e, s) => this.event(e, s)
    this.view.cast.onStep = (p, x, power) => this.sound.step(p, x - this.view.lens.view.x, power); this.view.cast.onSwing = (p, k) => deps.mixer.swing(k, p.x - this.view.lens.view.x)
  }
  static async load(deps: Deps): Promise<Campaign> { const c = new Campaign(deps); await c.words(); return c }
  /** The English dictionary comes only to those who read English. */
  async words(): Promise<void> {
    const l = getLang(); if (l === this.lang) return
    this.lang = l; const book = l === 'en' ? (await import('virtual:legacy-story-en')).createWords() : null
    this.t = book ? (x) => book.t(x) : (x) => x
    this.view.t = this.ui.t = this.t; this.ui.label()
  }
  saved(): Promise<Saved | null> { return this.deps.store.tale((v) => this.story.saga.sound(v)) }
  name(k: Saved | null): string { return k ? this.t(this.story.saga.tales[k.world.at]?.name ?? '') : '' }
  get grades(): [string, string][] { return Object.entries(this.story.saga.cast.grades).map(([k, g]) => [k, this.t(String(g[0]))]) }

  async open(two: boolean, name: string): Promise<StorySession> {
    await this.words()
    const { saga } = this.story, kept = await this.saved(), pads = this.deps.pads.connected()
    const devices: Device[] = !two ? ['me'] : pads.length > 1 ? ['pad0', 'pad1'] : pads.length ? ['me', 'pad0'] : ['kb1', 'kb2']
    const names = [saga.tales.ch1 ? 'Iga' : name, 'Olek'], players = devices.map((_, i) => ({ name: names[i]!, ...(kept ? { cards: kept.cards[i] ?? kept.cards[0] ?? [] } : {}) }))
    const s = this.story.begin({ players, world: kept?.world ?? saga.fresh(), grade: this.deps.store.settings.grade, seed: crypto.getRandomValues(new Uint32Array(1))[0]! })
    this.over = false; await this.view.open(this.story, s); this.ui.clear(); this.settings(); this.measure()
    const q = this.session = new StorySession(this.story, s, this.deps.pads, devices, this.view)
    q.after = () => this.heed(s)
    this.deps.root.append(this.ui.node, this.cards.node); this.deps.app.stage.addChild(this.view.node)
    return q
  }
  close(): void {
    this.keep(); this.session?.close(); this.session = null; this.sound.stop(); this.view.reset(); this.view.node.removeFromParent(); this.ui.node.remove(); this.cards.node.remove(); this.deps.touch.only(null)
  }
  settings(): void { const s = this.deps.store.settings; this.view.lens.motion = s.motion && !s.calm ? 1 : 0; this.view.calm = this.ui.calm = s.calm; this.view.bits.density = s.calm ? 0.35 : 1; this.story.scenery?.SagaView.setCalm(s.calm) }
  measure(): void {
    const touch = !this.deps.touch.node.hidden || matchMedia('(pointer:coarse)').matches, w = innerWidth, h = innerHeight
    this.ui.touch = touch; this.view.lens.screen = { w, h, touch, tall: h > w, pad: touch ? Math.min(w * 0.26, 250) : 0, padH: touch ? h * 0.3 : 0, left: false }
  }

  tick(sim: Simulation, state: SimState): void { const s = state as StoryState; this.view.tick(sim, s); this.heed(s) }
  /** What the rules have just said: words, bars, music, saves. */
  private heed(s: StoryState): void {
    if (s.tick % 30 === 0) this.measure()
    this.ui.tick(s); this.cards.tick(this.story.sim, s, this.session?.mine ?? [], { title: T('newCard'), note: T('keepCard') }); this.sound.tick(s)
    const free = s.phase === 'fight' && !s.saga.veil?.again
    this.deps.touch.only(s.saga.keys, !!this.ui.wants, free && (!!s.saga.cue && s.saga.cue !== 'go' || s.saga.near >= 0 || s.players.some((p) => p.give)))
    this.deps.touch.node.classList.toggle('rest', !free || s.saga.still === 1)
    if (s.phase === 'end' && !this.over) { this.over = true; this.keep(); this.deps.ended(this.view.credits(s).map((x) => this.t(x)) as [string, string, string]) }
  }
  render(a: number, dt: number, state: SimState): void { this.view.render(a, dt, state as StoryState); this.ui.place(innerWidth, innerHeight) }
  private event(e: FxEvent, s: StoryState): void {
    if (e.t === 'save') this.keep(); else if (e.t === 'card') setTimeout(() => this.keep(), 900)
    this.ui.event(e, s); this.sound.event(e, s, this.view.lens.view.x)
  }
  keep(): void {
    const s = this.session?.state; if (!s) return
    const now: Saved = { v: 3, world: s.world, cards: s.roster.map((r) => (r as unknown as { cards: number[] }).cards) }
    if (this.story.saga.sound(now)) void this.deps.store.saveTale(now)
  }
  journal(done: () => void): HTMLElement {
    const s = this.session!.state, { saga } = this.story
    return journal(this.story, s, this.t, (to) => {
      const ok = to === 'home' ? saga.home(s) : 'visit' in to ? saga.visit(s, to.visit) : saga.rewind(s, to.rewind)
      if (ok) { s.phase = 'fight'; this.ui.clear(); this.keep(); done() }
    })
  }
}
