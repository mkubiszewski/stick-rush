import { Application, TextureSource, UPDATE_PRIORITY } from 'pixi.js'
import { Mixer } from './audio/mixer'
import { canFilm, film, give } from './game/clip'
import { Resolution } from './game/resolution'
import { Loop } from './game/loop'
import { Film, ReplaySession } from './game/replay'
import { type Driver, LocalSession, type Session } from './game/session'
import { type Device, Pads } from './input/pads'
import { Touch } from './input/touch'
import { type Card, GuestRoom, HostRoom, type Match, type Mode, type RoomView } from './net/room'
import { peerMeeting } from './net/peer'
import { RollbackSession } from './net/rollback'
import { Deeds, Progress, type Run } from './modes/modes'
import { type Around, School, type Side, Yard } from './modes/side'
import type { Room, Transport } from './net/transport'
import { Btn, createSimulation, LATEST } from './sim/adapter'
import type { SimState, Wear } from './sim/types'
import { type Saved, Store } from './store'
import type { Campaign } from './story/campaign'
import { Hud } from './ui/hud'
import { AfterSky, isAfterWorld } from './ui/after'
import { type Host, Menu, type Party, type TaleDoor } from './ui/menu'
import { CardTable, endSheet, pauseSheet, taleEnd, talePause } from './ui/overlays'
import { L, setLang, T } from './ui/text'
import { View } from './view/view'

type Scene = 'demo' | 'preview' | 'match' | 'story' | 'replay'
/** What a match brings beside itself. */
interface Extra { side?: () => Side; lonely?: boolean; next?: (s: SimState) => { notes: string[]; next?: { label: string; go(): void } } }
const ui = document.getElementById('ui')!, seed = (): number => crypto.getRandomValues(new Uint32Array(1))[0]!
const div = (cls: string): HTMLElement => { const d = document.createElement('div'); d.className = cls; return d }

class Game implements Host {
  readonly sim = createSimulation(LATEST); readonly store = new Store(); faces: string[] = []; resume: (() => void) | null = null; readonly progress = new Progress(this.sim, this.store)
  private readonly app = new Application(); private view!: View; private loop!: Loop
  private readonly mixer = new Mixer(); private readonly input = new Pads(window); private readonly touch = new Touch(this.input)
  private readonly hud = new Hud(); private readonly cards = new CardTable(); private readonly afterSky = new AfterSky(); private menu!: Menu; private sheet: HTMLElement | null = null
  private scene: Scene = 'demo'; private room: Room | null = null; private again: () => void = () => undefined; private change: (() => void) | null = null; private level = 1; private ended = false; private busy = 0
  private readonly terrace = this.sim.arenas.findIndex((a) => a.decor === 'terrace')

  async start(): Promise<void> {
    const load = div('load'); load.innerHTML = '<h1 class="title">Stick <b>Rush</b></h1><i><b></b></i>'; ui.append(load)
    const step = (p: number) => load.style.setProperty('--p', String(p))
    await this.store.open(); await this.progress.load(); if (this.store.settings.lang) setLang(this.store.settings.lang)
    step(0.15)
    TextureSource.defaultOptions.scaleMode = 'linear'
    try { await this.app.init({ canvas: document.getElementById('scene') as HTMLCanvasElement, resizeTo: window, background: 0x1a1226, antialias: true, preference: 'webgl', powerPreference: 'high-performance', resolution: this.quality.target(devicePixelRatio, innerWidth, innerHeight), autoDensity: true }) } catch (e) { console.error(e); load.textContent = T('noGl'); return }
    step(0.35)
    // Signs in the world are painted once, so their letters must be there first.
    await Promise.all(['700 20px "Barlow Condensed"', '400 20px Marcellus'].flatMap((f) => ['a', 'ąż'].map((t) => document.fonts.load(f, t)))).catch(() => undefined)
    this.view = await View.create(this.app); this.loop = new Loop(this.view, this.app.ticker); this.sparingly(); this.loop.onTick = (s) => this.tick(s); this.loop.onPace = (ms) => this.pace(ms)
    this.view.onEvent = (e, s) => { if (this.scene === 'match') { this.mixer.event(e, s); this.hud.event(e, s, this.sim); this.side?.event(e, s); this.deeds.saw(e, s, this.progress.modes.Road.familyOf); this.feel(e.t, e.a, e.b, e.n) } else if (this.scene === 'replay') this.mixer.event(e, s) }
    // Steps and swings come from the drawing, once per tick that was really shown: no doubles after a rollback, none in a pause.
    const heard = () => this.scene === 'match' || this.scene === 'replay'
    this.view.onStep = (p, x, power) => { if (heard()) this.mixer.step(x - 640, power, (p.st.size ?? 1) > 1.05 ? 0.86 : 1) }
    this.view.onSwing = (p, k) => { if (heard()) this.mixer.swing(k, p.x - 640) }
    this.view.stage.onChange = (what, material, x) => { if (this.scene === 'match') this.mixer.play(what === 'break' ? `break-${material}` : 'creak', { pan: (x - 640) / 900, gain: what === 'return' ? 0.35 : 0.8 }) }
    step(0.6)
    this.settings(); this.menu = new Menu(this)
    ui.append(this.hud.node, this.touch.node, this.cards.node, this.menu.node)
    const turn = div('turn'); turn.textContent = T('rotate'); ui.append(turn)
    const demo = this.exhibition(); await this.view.prepare(this.sim, demo.state); step(0.85)
    this.faces = await Promise.all(this.sim.fighters.map((_, i) => this.view.portrait(this.sim, i)))
    const saved = await this.store.match(LATEST); if (saved) this.resume = () => this.restore(saved)
    this.loop.set(demo); this.menu.home(); step(1)
    load.classList.add('gone'); setTimeout(() => load.remove(), 500)
    this.afterSky.onReply = () => this.mixer.blip(520, 0.2, 0.08, 'sine')
    ui.addEventListener('pointerdown', (e) => { if (this.scene === 'demo' && !(e.target as HTMLElement).closest('button,input,select,a')) this.afterSky.hail() })
    addEventListener('keydown', (e) => { if (this.scene === 'demo' && e.code === 'KeyE') this.afterSky.hail() })
    this.wire(); document.body.dataset.ready = '1'
    const guest = this.progress.modes.Course.unpack(location.hash)
    if (guest) { guest.name ||= T('foe'); history.replaceState(null, '', location.pathname + location.search); this.menu.home(); this.yard(guest) }
    if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !('Capacitor' in window)) navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('offline', e))
  }
  /** The application draws on every frame by itself; here it asks first, so a pause costs a phone nothing. */
  private sparingly(): void {
    const { app, loop } = this
    app.ticker.remove(app.render, app); app.ticker.add(() => { if (!loop.still) app.render() }, undefined, UPDATE_PRIORITY.LOW)
    app.renderer.on('resize', () => loop.stir())
  }
  private wire(): void {
    this.input.onPause = () => this.pause(); this.hud.onPause = () => this.pause()
    this.cards.onPick = (seat, at) => this.pick(seat, at)
    for (const t of ['pointerdown', 'keydown'] as const) addEventListener(t, () => { this.mixer.unlock() }, { capture: true })
    addEventListener('pointerdown', (e) => { if ((this.scene === 'match' || this.scene === 'story') && !this.sheet && e.pointerType === 'touch') this.touch.show(true) })
    addEventListener('contextmenu', (e) => e.preventDefault())
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.remember(); if (this.loop.session?.canPause) this.pause(true); this.campaign?.keep(); this.mixer.pause(true) } else this.mixer.pause(false) })
    addEventListener('pagehide', () => { this.remember(); this.campaign?.keep() })
    this.app.ticker.add(() => this.menuPad())
  }
  private padWas = 0
  /** A gamepad also drives the menus: its cross moves the focus, A presses, B goes back. */
  private menuPad(): void {
    const open = this.menu.node.childElementCount > 0 || this.sheet
    const b = this.input.connected().reduce((a, i) => a | this.input.read(`pad${i}` as Device).b, 0), tap = b & ~this.padWas
    this.padWas = b
    if (!open || !tap) return
    const root = this.sheet ?? this.menu.node
    if (tap & Btn.JUMP) { const f = document.activeElement as HTMLElement | null; (f && root.contains(f) ? f : root.querySelector<HTMLElement>('.main,button'))?.click(); return }
    if (tap & Btn.GUARD) { root.querySelector<HTMLElement>('.head button')?.click(); return }
    if (this.sheet) { const all = [...root.querySelectorAll<HTMLElement>('button')], i = all.indexOf(document.activeElement as HTMLElement); all[(i + (tap & Btn.UP ? -1 : 1) + all.length) % all.length]?.focus(); return }
    this.menu.move((tap & Btn.RIGHT ? 1 : 0) - (tap & Btn.LEFT ? 1 : 0), (tap & Btn.DOWN ? 1 : 0) - (tap & Btn.UP ? 1 : 0))
  }
  // ---------------------------------------------------------------- scenes behind the menu
  private exhibition(): LocalSession {
    const a = Math.floor(Math.random() * 6), s = this.sim.create({ roster: [{ name: '', fighter: 0 }, { name: '', fighter: 1 + a % 5 }], mode: 'lab', seed: seed(), arena: this.terrace })
    return new LocalSession(this.sim, s, this.input, [{ bot: 2 }, { bot: 2 }])
  }
  demo(): void {
    void this.showAfter()
    if (this.scene === 'demo' && this.loop.session) return
    void this.enter('demo', this.exhibition()); this.mixer.start('menu')
  }
  private async showAfter(): Promise<void> {
    const kept = await this.store.tale((v) => !!(v && typeof v === 'object' && 'world' in v))
    if (this.scene !== 'demo') return
    if (isAfterWorld(kept?.world)) {
      if (!this.afterSky.node.isConnected) ui.prepend(this.afterSky.node)
      this.afterSky.start(kept.world, this.store.settings.calm)
    } else this.afterSky.stop()
  }
  preview(a: number, b: number): void {
    const s = this.sim.create({ roster: [{ name: '', fighter: a }, { name: '', fighter: b }], mode: 'lab', seed: 1, arena: this.terrace })
    s.phase = 'fight'; const [p, q] = s.players; Object.assign(p!, { x: 545, y: 560, f: 1 }); Object.assign(q!, { x: 735, y: 560, f: -1 })
    void this.enter('preview', new LocalSession(this.sim, s, this.input, [{ idle: true, mode: 'still' }, { idle: true, mode: 'still' }]))
  }
  private async enter(scene: Scene, session: Session): Promise<boolean> {
    if (scene !== 'demo') this.afterSky.stop()
    const turn = ++this.busy
    this.view.camera.still = scene === 'preview' ? [640, 600, 330] : null
    await this.view.prepare(this.sim, session.state)
    if (turn !== this.busy) { session.close(); return false }
    this.scene = scene
    const duel = scene === 'match' && session.state.mode === 'duel' && session.state.players.length === 2
    this.view.camera.closest = innerHeight < 480 ? (duel ? 300 : 330) : (duel ? 370 : 410)
    this.loop.set(session); this.loop.paused = false
    this.input.playing = scene === 'match'; this.hud.show(scene === 'match'); this.touch.show(scene === 'match' && matchMedia('(pointer:coarse)').matches)
    return true
  }
  // ---------------------------------------------------------------- matches
  private side: Side | null = null; private extra: Extra = {}; private deeds = new Deeds(); private readonly film = new Film()
  private async fight(session: Session, again: () => void, change: (() => void) | null, extra: Extra = {}): Promise<void> {
    this.drop(); this.extra = extra; this.deeds = new Deeds(); this.film.clear(); this.close(); this.menu.hide(); this.ended = false; this.input.clear()
    if (!(await this.enter('match', session))) return
    this.again = again; this.change = change
    const s = session.state
    this.hud.build(this.sim, s, s.roster.map((r) => this.faces[r.fighter]!), s.roster.map((r) => this.view.color(r.id)), s.roster.map((r) => (r.wear?.[2] ? L(this.progress.modes.Road.looks[2]![r.wear[2]]?.[0] ?? '') : ''))); this.hud.show(true); this.mixer.start('fight')
    s.roster.forEach((r, i) => { if (r.wear?.[3]) void this.face(r.fighter, r.wear[3]).then((url) => { if (this.loop.session === session) this.hud.face(i, url) }) })
    if (extra.side) { this.side = extra.side(); ui.classList.add('beside'); ui.classList.toggle('lonely', !!extra.lonely); ui.insertBefore(this.side.node, this.menu.node) }
    ;(document.activeElement as HTMLElement | null)?.blur()
  }
  private drop(): void { this.side?.close(); this.side?.node.remove(); this.side = null; ui.classList.remove('beside', 'lonely') }
  private readonly worn = new Map<string, Promise<string>>()
  /** The head shown in the bars wears what the fighter wears. */
  private face(fighter: number, suit = 0): Promise<string> {
    if (!suit) return Promise.resolve(this.faces[fighter]!)
    const k = `${fighter}|${suit}`; let p = this.worn.get(k)
    if (!p) { p = this.view.portrait(this.sim, fighter, suit).catch(() => { this.worn.delete(k); return this.faces[fighter]! }); this.worn.set(k, p) }
    return p
  }
  private me(fighter = this.store.profile.fighter): { name: string; fighter: number; wear: Wear } { return { name: this.store.profile.name || T('you'), fighter, wear: this.progress.wear } }
  duel(o: { fighter: number; foe: number; arena: number; level: number }): void {
    this.level = o.level
    const s = this.sim.create({ roster: [this.me(o.fighter), { name: L(this.sim.fighters[o.foe]!.name), fighter: o.foe, bot: true, level: o.level }], mode: 'duel', goal: 3, seed: seed(), arena: o.arena })
    void this.fight(new LocalSession(this.sim, s, this.input, [{ device: 'me' }, { bot: o.level }]), () => this.duel(o), () => this.toMenu(() => this.menu.choose()))
  }
  party(p: Party): void {
    const seats = p.seats.filter((q) => q.by), s = this.sim.create({ roster: seats.map((q, i) => ({ name: q.by === 'bot' ? L(this.sim.fighters[q.fighter]!.name) : `${i + 1}`, fighter: q.fighter, bot: q.by === 'bot', level: 1 })), mode: p.mode, goal: p.mode === 'duel' ? 3 : 5, seed: seed(), arena: -1 })
    void this.fight(new LocalSession(this.sim, s, this.input, seats.map((q): Driver => (q.by === 'bot' ? { bot: 1 } : { device: q.by as Device }))), () => this.party(p), null)
  }
  practice(): void {
    const s = this.sim.create({ roster: [this.me(), { name: T('dummy'), fighter: this.store.profile.foe }], mode: 'lab', seed: seed(), arena: this.terrace })
    void this.fight(new LocalSession(this.sim, s, this.input, [{ device: 'me' }, { idle: true, mode: 'still' }]), () => this.practice(), null)
  }
  // ---------------------------------------------------------------- things to do alone
  private around(done: () => void): Around { return { sim: this.sim, view: this.view, mixer: this.mixer, touch: this.touch, progress: this.progress, pads: () => this.pads(), note: (t, ms) => this.toast(t, ms), done } }
  school(): void {
    // An open floor: a screen between the two would catch the first throw of the scarf.
    const { Solo } = this.progress.modes, s = this.sim.create({ roster: [this.me(), { name: T('dummy'), fighter: 1 }], mode: 'lab', seed: seed(), arena: this.sim.arenas.findIndex((q) => q.name === 'Dojo') }); (s as SimState & { drop: number }).drop = 1e9
    const over = () => { this.toMenu(() => this.menu.alone()); this.toast(T('schoolEnd'), 4200) }
    void this.fight(new LocalSession(this.sim, s, this.input, [{ device: 'me' }, { mind: (q, i) => Solo.dummy(q, i) }]), () => this.school(), null, { side: () => new School(this.around(over)) })
  }
  yard(rival: Run | null = null): void {
    const map = this.sim.arenas.findIndex((a) => a.yard), dummy = () => ({ name: T('dummy'), fighter: 1 })
    const s = this.sim.create({ roster: [{ ...this.me(), fighter: this.store.profile.fighter }, dummy(), dummy(), dummy()], mode: 'lab', seed: seed(), arena: map }); (s as SimState & { drop: number }).drop = 1e9
    const still = { idle: true, mode: 'still' } as const
    void this.fight(new LocalSession(this.sim, s, this.input, [{ device: 'me' }, still, still, still]), () => this.yard(rival), null, { lonely: true, side: () => { const y: Yard = new Yard(this.around(() => undefined), rival, () => { y.again(s); (document.activeElement as HTMLElement | null)?.blur() }); return y } })
  }
  climb(i: number): void {
    const { Solo } = this.progress.modes, r = Solo.rivals[i]!, s = this.sim.create({ roster: [this.me(), { name: L(r.name), fighter: r.fighter, bot: true, level: r.level }], mode: 'duel', goal: r.goal, seed: seed(), arena: r.arena })
    this.level = r.level
    void this.fight(new LocalSession(this.sim, s, this.input, [{ device: 'me' }, { bot: r.level }]), () => this.climb(i), () => this.toMenu(() => this.menu.ladder()), { next: (q) => this.climbed(i, q) })
  }
  /** Stars stay at their best. The last rival also opens the looks of a champion. */
  private climbed(i: number, s: SimState): { notes: string[]; next?: { label: string; go(): void } } {
    const g = this.progress, { Solo, Road } = g.modes, n = Solo.stars(s), notes: string[] = []
    if (n > g.tour[i]!) { g.tour[i] = n; g.save('tour') }
    if (n) notes.push(`${T('stars')}: ${n}/3`)
    if (n && g.tour.every((k) => k > 0)) { const news = Road.deed(g.road, 'turniej'); if (news.length) { g.save('road'); notes.push(T('tourWon'), this.won(news)) } }
    return { notes, ...(n && i + 1 < Solo.rivals.length ? { next: { label: T('nextRival'), go: () => this.climb(i + 1) } } : {}) }
  }
  private won(news: string[]): string { return `${T('unlocked')}: ${news.map((t) => t.split(': ').map(L).join(': ')).join(', ')}` }
  dress(wear: Wear, kind: number): void {
    const me = this.store.profile.fighter, s = this.sim.create({ roster: [{ name: '', fighter: me, wear }, { name: '', fighter: me === 1 ? 0 : 1 }], mode: 'lab', seed: 1, arena: this.terrace }); (s as SimState & { drop: number }).drop = 1e9
    s.phase = 'fight'; Object.assign(s.players[0]!, { x: 700, y: 560, f: 1 }); Object.assign(s.players[1]!, { x: 1120, y: 560, f: -1 })
    let age = 0
    const show = (): number => { age++; if (kind === 1 && age % 110 === 40) this.view.celebrate(wear[1], 760, 470); return kind === 0 && age % 60 < 2 ? (age % 120 < 60 ? Btn.HEAVY : Btn.HIT) : 0 }
    void this.enter('preview', new LocalSession(this.sim, s, this.input, [{ mind: show }, { idle: true, mode: 'still' }]))
  }
  // ---------------------------------------------------------------- the last blow once more
  private rewatch(record: boolean): void {
    const from = this.loop.session!, sheet = this.sheet, { frames, peak } = this.film, stop = document.createElement('button'); let cut: ((keep: boolean) => Promise<File | null>) | null = null
    const over = (keep: boolean) => {
      if (this.scene !== 'replay') return
      this.scene = 'match'; stop.remove(); this.view.reset(); void this.view.prepare(this.sim, from.state).then(() => { if (this.scene === 'match' && this.ended) { for (let i = 0; i < 40; i++) this.view.tick(this.sim, from.state); this.loop.set(from); this.loop.paused = true; if (sheet) { this.sheet = sheet; ui.append(sheet) } } }); this.loop.set(null)
      if (cut) void cut(keep).then((f) => (f ? give(f) : keep ? this.toast(T('clipBad')) : undefined)).catch(() => this.toast(T('clipBad')))
    }
    this.sheet?.remove(); this.sheet = null; this.view.reset()
    this.loop.set(new ReplaySession(this.sim, frames, peak, () => over(true))); this.loop.paused = false; this.scene = 'replay'; this.hud.show(false)
    stop.type = 'button'; stop.className = 'quiet endReplay'; stop.textContent = T(record ? 'filming' : 'endReplay'); stop.onclick = () => over(false); ui.append(stop); stop.focus({ preventScroll: true })
    if (record) try { cut = film(this.app.canvas, this.mixer.stream()) } catch (e) { console.warn('clip', e); this.toast(T('clipBad')) }
  }
  private toast(text: string, ms = 3000): void { ui.querySelector('.toast')?.remove(); const n = div('toast'); n.setAttribute('role', 'status'); n.textContent = text; ui.append(n); setTimeout(() => n.remove(), ms) }
  private restore(m: Saved): void {
    this.resume = null; this.level = m.level; const f = m.state.roster
    void this.fight(new LocalSession(this.sim, m.state, this.input, [{ device: 'me' }, { bot: m.level }]), () => this.duel({ fighter: f[0]!.fighter, foe: f[1]!.fighter, arena: -1, level: m.level }), null).then(() => this.pause(true))
  }
  // ---------------------------------------------------------------- the campaign
  private campaign: Campaign | null = null; private coming: Promise<Campaign> | null = null
  private load(): Promise<Campaign> {
    return this.coming ??= import('./story/campaign').then((m) => m.Campaign.load({ app: this.app, atlas: this.view.atlas, pads: this.input, touch: this.touch, mixer: this.mixer, store: this.store, root: ui, pause: () => this.pause(), ended: (w) => this.last(w) })).catch((e) => { this.coming = null; throw e })
  }
  async tale(): Promise<TaleDoor> {
    const c = await this.load(); await c.words()
    return { name: c.name(await c.saved()), grades: c.grades, wipe: async () => { await this.store.wipeTale(); this.afterSky.stop() } }
  }
  walk(two: boolean): void { void this.road(two).catch((e) => { console.error(e); this.toMenu(() => this.menu.home()); this.notice(T('loadBad')) }) }
  private async road(two: boolean): Promise<void> {
    this.afterSky.stop(); this.menu.hide(); this.close(); this.input.clear()
    const turn = ++this.busy, dim = div('load'); ui.append(dim)
    try {
      const c = await this.load(), s = await c.open(two, this.store.profile.name)
      if (turn !== this.busy) { c.close(); return }
      this.campaign = c; this.view.node.visible = false; this.loop.view = c; this.scene = 'story'; this.ended = false; this.particles()
      this.hud.show(false); this.mixer.start(''); this.loop.set(s); this.loop.paused = false; this.input.playing = true
      this.touch.show(matchMedia('(pointer:coarse)').matches); (document.activeElement as HTMLElement | null)?.blur()
    } finally { dim.classList.add('gone'); setTimeout(() => dim.remove(), 500) }
  }
  private last(words: [string, string, string]): void { this.ended = true; setTimeout(() => { if (this.scene === 'story') this.open(taleEnd(words, { menu: () => this.toMenu(() => this.menu.home()) })) }, 1500) }
  private leaveRoad(): void { const c = this.campaign; if (!c) return; this.campaign = null; c.close(); this.loop.view = this.view; this.view.node.visible = true }
  /** A duel cut short by a call or a closed tab can be picked up again. */
  private remember(): void {
    const s = this.loop?.session
    if (this.scene !== 'match' || !(s instanceof LocalSession) || s.state.mode !== 'duel' || s.state.roster.length !== 2 || !s.state.roster[1]!.bot) return
    void this.store.saveMatch(s.state.phase === 'end' ? null : { version: LATEST, state: this.sim.save(s.state), level: this.level })
  }
  private tick(s: Session): void {
    if (this.scene !== 'match') return
    this.side?.tick(s.state); if (this.scene !== 'match' || this.loop.session !== s) return
    this.deeds.tick(s.state); if (s.state.mode !== 'lab') this.film.record(this.sim, s.state)
    this.hud.tick(s.state, this.sim); this.mixer.mood(s.state); this.cards.tick(this.sim, s.state, s.mine)
    const me = s.mine[0]
    if (me !== undefined) { const p = s.state.players[me]?.id === me ? s.state.players[me] : s.state.players.find((q) => q.id === me); this.touch.fury((p?.rage ?? 0) >= 100) }
    ui.classList.toggle('choosing', !this.cards.node.hidden); ui.classList.toggle('over-now', s.state.phase === 'end')
    if (s instanceof RollbackSession && s.state.tick % 30 === 0) this.hud.ping(`${T('ping')} ${Math.round(s.stats.rtt)} ms`)
    if (s.state.phase === 'end' && !this.ended) { this.ended = true; this.finish(s) } else if (s.state.phase !== 'end' && this.ended) { this.ended = false; this.close(); this.mixer.start('fight') }
  }
  private feel(t: string, a = -1, b = -1, n = 0): void {
    const s = this.loop.session
    if (!s || !this.store.settings.buzz || !['hit', 'parry', 'slam', 'ko', 'splat', 'finish', 'clash'].includes(t)) return
    const drivers = s instanceof LocalSession ? s.drivers : []
    for (const i of s.mine) if (i === a || i === b) {
      const d = drivers[i]
      this.input.rumble(d && 'device' in d ? d.device : 'me', Math.min(1, t === 'ko' || t === 'finish' ? 1 : 0.22 + n / 22))
      if (!this.touch.node.hidden) {
        if (t === 'ko' || t === 'finish') navigator.vibrate?.(34)
        else if (t === 'parry' || t === 'clash') navigator.vibrate?.(18)
        else if (n > 8) navigator.vibrate?.(i === a ? 24 : 14)
        else if (n > 3) navigator.vibrate?.(8)
      }
    }
  }
  private readonly quality = new Resolution()
  private particles(): void {
    const density = this.quality.density(this.store.settings.calm)
    this.view.bits.density = density
    if (this.campaign) this.campaign.view.bits.density = density
  }
  private pace(avgMs: number): void {
    if (this.scene !== 'match' && this.scene !== 'story') return
    const renderer = this.app.renderer
    const limit = this.quality.target(devicePixelRatio, innerWidth, innerHeight)
    const next = this.quality.sample(avgMs, renderer.resolution, limit)
    if (next !== renderer.resolution) renderer.resize(innerWidth, innerHeight, next)
    this.particles()
  }
  private finish(s: Session): void {
    const st = s.state, me = s.mine[0]
    if (st.mode === 'duel' && s.mine.length === 1 && me !== undefined) {
      const p = this.store.profile, won = st.won.includes(me); if (won) p.wins++; else p.losses++
      p.bestChain = Math.max(p.bestChain, st.roster[me]!.tally.combo ?? 0); void this.store.saveProfile(); void this.store.saveMatch(null); this.resume = null
      if (won) this.mixer.play('victory')
    }
    this.mixer.start('menu')
    const more = this.extra.next?.(st), notes = [...(more?.notes ?? []), ...(me !== undefined && st.mode !== 'lab' ? this.reward(st, me, s.mine.length === 1) : [])]
    setTimeout(() => {
      if (this.loop.session !== s || st.phase !== 'end' && !(s instanceof RollbackSession)) return
      const online = s instanceof RollbackSession
      this.open(endSheet(this.sim, s.state, s.mine, { again: online ? () => { this.input.touchTaps |= Btn.HIT; const b = this.sheet?.querySelector<HTMLButtonElement>('.main'); if (b) { b.disabled = true; b.textContent = T('waiting') } } : this.again, change: this.change, menu: () => this.toMenu(() => this.menu.home()), notes, ...(online ? { room: () => this.toRoom() } : {}), ...(more?.next ? { next: more.next } : {}), ...(!online && this.film.ready ? { replay: () => this.rewatch(false), ...(canFilm() ? { clip: () => this.rewatch(true) } : {}) } : {}) }))
    }, 1500)
  }
  /** Points, tasks and new looks for the owner of this device, and one thing to do better after a loss. */
  private reward(s: SimState, me: number, alone: boolean): string[] {
    const g = this.progress, { Road } = g.modes, r = s.roster[me]!, top = Math.max(...s.roster.map((q) => q.wins)), best = s.roster.filter((q) => q.wins === top), champ = best.length === 1 ? best[0]! : null, notes: string[] = []
    if (alone || me === 0) {
      const got = Road.add(g.road, Road.report(r, this.deeds.of(me), champ === r && s.mode !== 'coop', r.fighter), r.fighter); g.save('road')
      notes.push(`+${got.xp} ${T('points')} · ${T('lvl')} ${g.road.lvl}`, ...got.done.map((t) => `${T('taskDone')}: ${L(t)}`)); if (got.news.length) notes.push(this.won(got.news))
    }
    if (champ && s.roster.length === 2 && s.mode !== 'coop') {
      const loser = s.roster.find((q) => q !== champ)!
      if (!r.bot && s.roster.every((q) => !q.bot) && loser.name !== champ.name && loser.name && champ.name) { const d = Road.note(g.feud, champ.name, loser.name, [champ.wins, loser.wins, Date.now()]); g.save('feud'); notes.push(`${champ.name} ${d.a} : ${d.b} ${loser.name}${d.row > 1 ? ` · ${T('streak')} ${d.row}` : ''}`) }
      const learn = alone && champ !== r ? Road.lesson(this.deeds.took(me)) : null
      if (learn) notes.push(`${T('hurtMost').replace('{}', `${L(learn.what).toLowerCase()} (${learn.share}%)`)}. ${L(learn.how)}`)
    }
    return notes
  }
  private pick(seat: number, at: number): void {
    const s = this.loop.session as Session, q = (s.state as SimState & { picks: { id: number; at: number }[] }).picks.find((k) => k.id === seat)
    if (!q) return
    // Moves the choice with the same buttons a player would press, so it also travels over the network.
    const go = () => { if (s !== this.loop.session || s.state.phase !== 'cards') return; const now = (s.state as SimState & { picks: { id: number; at: number; done: number }[] }).picks.find((k) => k.id === seat); if (!now || now.done >= 0) return; this.input.touchTaps |= now.at === at ? Btn.HIT : Btn.RIGHT; setTimeout(go, 90) }
    go()
  }
  // ---------------------------------------------------------------- over the match
  private open(sheet: HTMLElement): void { this.close(); this.sheet = sheet; ui.append(sheet); this.touch.show(false); this.input.playing = false; sheet.querySelector<HTMLElement>('.main')?.focus({ preventScroll: true }) }
  private close(): void { this.sheet?.remove(); this.sheet = null; if (this.scene === 'match' || this.scene === 'story') { this.input.playing = true; this.touch.show(matchMedia('(pointer:coarse)').matches) } }
  private pause(only = false): void {
    // Settings opened from the pause screen handle Escape themselves.
    if (this.scene !== 'match' && this.scene !== 'story' || this.ended || this.menu.node.childElementCount) return
    if (this.sheet) { if (!only) { this.close(); this.loop.paused = false } return }
    const s = this.loop.session!
    if (s.canPause) this.loop.paused = true
    this.input.clear()
    const back = () => { this.close(); this.loop.paused = false; this.input.clear() }
    const does = { go: back, settings: () => { this.sheet?.remove(); this.menu.options(() => { this.menu.hide(); this.open(sheet) }) }, quit: () => { this.remember(); this.toMenu(() => this.menu.home()) } }
    const sheet = this.campaign ? talePause(this.campaign.journal(back), does) : pauseSheet(does)
    this.open(sheet)
  }
  private toMenu(show: () => void, keep = false): void {
    this.close(); this.drop(); this.film.clear(); ui.querySelector('.endReplay')?.remove(); if (!keep) this.hangUp(); this.leaveRoad(); const s = this.loop.session; this.loop.set(null); s?.close()
    ui.classList.remove('choosing', 'over-now'); this.cards.node.hidden = true; this.scene = 'demo'; this.hud.show(false); this.touch.show(false); this.input.playing = false; this.mixer.start('menu')
    void this.store.match(LATEST).then((m) => { this.resume = m ? () => this.restore(m) : null; show() })
  }
  // ---------------------------------------------------------------- network
  hangUp(): void { this.room?.close(); this.room = null; this.lobby?.close(); this.lobby = null; this.code = '' }
  private lobby: HostRoom | GuestRoom | null = null; private code = ''
  private card(): Card { const p = this.store.profile; return { name: p.name || T('guest'), fighter: p.fighter, wear: this.progress.wear } }
  private heard() {
    return {
      changed: (v: RoomView) => { if (this.scene === 'match' || this.scene === 'replay') this.toMenu(() => this.menu.room(v, this.code), true); else this.menu.room(v, this.code) },
      start: (m: Match) => this.play(m), left: (seat: number) => this.leaver(seat),
      away: (seat: number) => { if (this.loop.session instanceof RollbackSession) this.loop.session.quit(seat) },
      over: (why: 'lost' | 'version' | 'full') => { this.toMenu(() => this.menu.net()); this.notice(T(why === 'version' ? 'versions' : why === 'full' ? 'roomFull' : 'lost')) },
    }
  }
  private leaver(seat: number): void { const n = this.loop.session?.state.roster[seat]?.name; if (n) this.toast(T('leftMatch').replace('{}', n), 3600) }
  /** What the person changes in the room before a match. */
  roomSet(o: { fighter?: number; mode?: Mode; bots?: number }): void {
    const r = this.lobby; if (!r) return
    if (o.fighter !== undefined) { this.store.profile.fighter = o.fighter; void this.store.saveProfile(); r.me = { ...r.me, fighter: o.fighter } }
    if (r instanceof HostRoom) { if (o.mode) r.mode = o.mode; if (o.bots !== undefined) r.bots = o.bots; r.tell() }
  }
  roomStart(): void { if (this.lobby instanceof HostRoom) this.lobby.start(this.store.profile.arena < 0 ? this.terrace : this.store.profile.arena, (i) => { const f = (this.store.profile.fighter + i) % 6; return { name: L(this.sim.fighters[f]!.name), fighter: f, bot: true, level: 1 } }) }
  online(kind: 'host' | 'join', code: string, say: (t: string, code?: string) => void): void {
    this.hangUp(); say(T('connecting'))
    const failed = (w: 'no-room' | 'no-network') => say(T(w === 'no-room' ? 'noRoom' : 'noNet'))
    if (kind === 'host') { const host = this.lobby = new HostRoom(this.card(), this.heard()); this.room = peerMeeting.host({ ready: (c) => { this.code = c; host.tell() }, joined: (t) => host.add(t), failed: (w) => { this.hangUp(); failed(w) } }) }
    else this.room = peerMeeting.join(code, { joined: (t) => this.meet(t, 1), failed })
  }
  /** Joins a line that already exists: seat 0 keeps the room, anybody else is a guest in it. */
  meet(link: Transport, seat: number): void {
    if (seat) { this.lobby = new GuestRoom(link, this.card(), this.heard()); return }
    if (!(this.lobby instanceof HostRoom)) this.lobby = new HostRoom(this.card(), this.heard())
    this.lobby.add(link); this.lobby.tell()
  }
  private play(m: Match): void {
    const s = new RollbackSession(this.sim, this.sim.create(m.options), m.seat, m.around, RollbackSession.reader(this.input))
    const back = () => { if (this.loop.session === s) this.toRoom() }
    s.onOver = () => { back(); this.notice(T('lost')) }
    s.onLeft = (seat) => { this.leaver(seat); if (this.lobby instanceof HostRoom) this.lobby.gone(seat) }
    s.onDesync = (t) => { console.error('desync at tick', t); back(); this.notice(T('lost')) }
    void this.fight(s, () => undefined, null)
  }
  private toRoom(): void { const r = this.lobby; if (!r) return this.toMenu(() => this.menu.net()); this.toMenu(() => { if (r === this.lobby && !(r instanceof HostRoom)) this.menu.room(null, '') }, true); r.reopen() }
  private notice(text: string): void { const n = div('call small'); n.innerHTML = '<span></span>'; n.firstElementChild!.textContent = text; ui.append(n); setTimeout(() => n.remove(), 2600) }

  settings(): void {
    const s = this.store.settings
    this.mixer.setVolume(s.music, s.sounds); this.touch.buzz = s.buzz; this.touch.arrange(s.plan); this.touch.scale(s.touch); this.touch.label()
    this.campaign?.settings(); this.view.camera.motion = s.motion && !s.calm ? 1 : 0; this.particles()
  }
  pads(): number[] { return this.input.connected() }
  sound(n: 'ui-move' | 'ui-ok'): void { this.mixer.play(n, { gain: n === 'ui-move' ? 0.5 : 0.8 }) }
  /** For automated checks only: reads, never steers. */
  peek(): { scene: Scene; state: SimState | undefined; cost: Loop['cost']; particles: number; session: Session | null } { return { scene: this.scene, state: this.loop.session?.state, cost: this.loop.cost, particles: this.view.bits.count, session: this.loop.session } }
}
const game = new Game()
if (new URLSearchParams(location.search).has('probe')) (window as unknown as { game: Game }).game = game
game.start().catch((e) => { console.error(e); const n = div('load'); n.textContent = String((e as Error).message ?? e); ui.append(n) })
