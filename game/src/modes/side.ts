import type { Touch } from '../input/touch'
import type { Mixer } from '../audio/mixer'
import type { Simulation } from '../sim/adapter'
import type { FxEvent, SimState } from '../sim/types'
import { getLang, L, T, type Word } from '../ui/text'
import type { View } from '../view/view'
import type { Progress, Run } from './modes'

const make = (tag: string, cls: string): HTMLElement => { const e = document.createElement(tag); e.className = cls; return e }
export const clock = (t: number): string => t.toFixed(2).replace('.', getLang() === 'pl' ? ',' : '.') + ' s'
/** Keys as they are named on the keyboard and on a pad. Touch shows its own labels. */
const keyboard: Record<string, string> = { HIT: 'J', HEAVY: 'K', GUARD: 'L', THROW: 'E', JUMP: 'W', FURY: 'U', UP: 'W' }, pad: Record<string, string> = { HIT: 'X', HEAVY: 'Y', GUARD: 'B', THROW: 'RB', JUMP: 'A', FURY: 'LB', UP: '▲' }
const label: Record<string, Word> = { HIT: 'hit', HEAVY: 'heavy', GUARD: 'guardShort', THROW: 'scarf', JUMP: 'jump', FURY: 'fury', UP: 'up' }
const flights: [string, Word][] = [['hook', 'hook1'], ['letgo', 'hook2'], ['vault', 'hook3'], ['loop', 'hook4'], ['pane', 'hook5']]
export interface Around { sim: Simulation; view: View; mixer: Mixer; touch: Touch; progress: Progress; pads(): number[]; note(text: string, ms?: number): void; done(): void }

/** What a mode shows and counts beside the fight. */
export interface Side { readonly node: HTMLElement; tick(s: SimState): void; event(e: FxEvent, s: SimState): void; close(): void }

/** Fourteen lessons. One thing at a time is on screen, and the next appears when the move has landed. */
export class School implements Side {
  readonly node = make('div', 'lesson'); private readonly o: Around; private sig = ''
  constructor(o: Around) { this.o = o; this.node.innerHTML = '<div class="dots"></div><b></b><div class="caps"></div><p></p>'; o.progress.modes.Solo.start() }
  event(e: FxEvent): void { this.o.progress.modes.Solo.saw(e) }
  tick(s: SimState): void {
    const { Solo } = this.o.progress.modes
    if (s.phase === 'fight' && Solo.tick(s)) { this.o.progress.school = true; this.o.progress.save('school'); this.o.mixer.play('victory'); this.o.done(); return }
    const q = Solo.lesson(), touch = !this.o.touch.node.hidden, sig = [Solo.at(), Solo.passed(), Solo.stuck(), touch, this.o.pads().length].join()
    if (touch) { this.o.touch.only([...Solo.met()]); this.o.touch.point(s.phase === 'fight' && !Solo.passed() ? Solo.next(s) : '') }
    if (!q || sig === this.sig) return
    const passed = this.sig.split(',')[1] !== 'true' && Solo.passed()
    this.sig = sig; if (passed) this.o.mixer.play('ui-ok')
    const [dots, title, caps, tip] = [...this.node.children] as HTMLElement[], names = this.o.pads().length ? pad : keyboard
    this.node.classList.toggle('ok', Solo.passed())
    dots!.replaceChildren(...Solo.lessons.map((_, i) => make('i', i < Solo.at() + Number(Solo.passed()) ? 'did' : i === Solo.at() ? 'now' : '')))
    title!.textContent = Solo.passed() ? T('good') : L(q.t)
    caps!.replaceChildren(...(Solo.passed() ? [] : [...(q.up ? ['UP'] : []), ...q.keys]).map((k) => { const e = make('kbd', ''); e.textContent = touch ? T(label[k]!) : names[k]!; if (!touch) e.title = T(label[k]!); return e }))
    if (q.hold && !Solo.passed()) caps!.append(' ' + T('holdIt'))
    tip!.textContent = Solo.stuck() && !Solo.passed() ? L(q.tip) : ''
  }
  close(): void { this.o.progress.modes.Solo.stop(); this.o.touch.only(null); this.o.touch.point('') }
}

/** The run through the yard: a clock between two flags, a ghost beside the runner and tricks to find. */
export class Yard implements Side {
  readonly node = make('div', 'yard'); private readonly o: Around; private readonly rival: Run | null; private sig = ''; private raised = false
  private result: (Run & { best?: number; foe: Run | null; record: boolean }) | null = null
  constructor(o: Around, rival: Run | null, again: () => void) {
    this.o = o; this.rival = rival
    this.node.innerHTML = `<div class="time"><b></b><span></span></div><div class="row"><button type="button" class="quiet"></button><button type="button" class="quiet"></button></div><p></p>`
    const [a, b] = this.node.querySelectorAll('button'); a!.textContent = T('runAgain'); b!.textContent = T('runSend')
    a!.onclick = again; b!.onclick = () => void this.send(); this.start()
  }
  private start(): void { this.result = null; this.o.progress.modes.Course.start(this.rival ?? this.o.progress.run) }
  /** Back to the first flag, without a menu on the way. */
  again(s: SimState): void { const p = s.players[0]; if (!p) return; Object.assign(p, { x: 200, y: 599, vx: 0, vy: 0, act: null, stun: 0, f: 1, safe: [200, 600] }); this.start(); this.o.view.camera.cut(s) }
  private trick(id: string): void {
    const g = this.o.progress, q = g.modes.Course.tricks.find((k) => k.id === id)
    if (!q || g.tricks.includes(id)) return
    g.tricks.push(id); g.save('tricks'); this.o.mixer.play('ui-ok'); this.o.note(`${T('trickDone')}: ${L(q.t)}`, 3600)
  }
  event(e: FxEvent): void {
    const g = this.o.progress; this.trick(g.modes.Course.saw(e, g.tricks))
    if (e.a === 0 && e.t === flights[g.flown]?.[0]) { g.flown++; g.save('flown') }
  }
  tick(s: SimState): void {
    const g = this.o.progress, { Course } = g.modes, r = Course.tick(s.players[0])
    if (!this.raised) { this.raised = true; this.o.view.poles([Course.from, Course.to], 600) }
    if (Course.on()) this.result = null
    if (r) {
      const best = g.run, foe = Course.foe()
      this.result = { ...r, ...(best ? { best: best.t } : {}), foe: foe?.name ? foe : null, record: !best || r.t < best.t }
      if (this.result.record) { g.run = { t: r.t, log: r.log }; g.save('run') }
      for (const id of Course.ended(r, g.tricks)) this.trick(id)
      this.o.mixer.play(this.result.record ? 'victory' : 'ui-ok'); Course.start(this.rival ?? g.run)
    }
    const ghost = Course.on() ? Course.ghost() : null
    this.o.view.ghost(ghost && !ghost.done ? ghost.path[0]! : null, this.o.sim, s)
    if (s.tick % 4 === 0) this.words()
  }
  private lines(): [string, string, string] {
    const g = this.o.progress, { Course } = g.modes, r = this.result, foe = Course.foe()
    if (r) {
      const m = Course.medal(r.t), d = r.foe ? r.t - r.foe.t : 0
      return [clock(r.t) + (m ? ' · ' + L(m) : ''), r.foe ? (d < 0 ? `${r.foe.name}: ${T('leftBehind')}, ${clock(-d)}` : `${r.foe.name}: ${T('wasFaster')}, ${clock(d)}`) : r.record ? T('newBest') : `${T('bestRun')}: ${clock(r.best!)}`, r.record || d < 0 ? 'ahead' : '']
    }
    if (Course.on()) { const k = Course.gap(); return [clock(Course.time()), k === null ? '' : (k < 0 ? '−' : '+') + clock(Math.abs(k)), k !== null && k < 0 ? 'ahead' : 'late'] }
    const goal = Course.medals.filter((m) => !(g.run && g.run.t <= m[1])).at(-1)
    return [foe?.name ? `${foe.name}: ${clock(foe.t)}` : T('runStart'), foe?.name ? T('catchIt') : goal ? `${L(goal[0])}: ${clock(goal[1])}` : foe ? `${T('bestRun')}: ${clock(foe.t)}` : '', '']
  }
  private hint(): string {
    const g = this.o.progress, { Course } = g.modes
    if (Course.on() || this.result) return ''
    const next = flights[g.flown]; if (next) return T(next[1])
    const q = Course.tricks.find((k) => !g.tricks.includes(k.id))
    return q ? `${T('trick')} ${g.tricks.length + 1}/${Course.tricks.length}: ${L(q.t)}` : T('allTricks')
  }
  private words(): void {
    const [a, b, c] = this.lines(), h = this.hint(), sig = [a, b, c, h, !!this.result].join('|')
    if (sig === this.sig) return
    this.sig = sig; const box = this.node.querySelector('.time')!; box.children[0]!.textContent = a; box.children[1]!.textContent = b; box.children[1]!.className = c
    this.node.querySelector<HTMLElement>('.row')!.hidden = !this.result; const p = this.node.querySelector<HTMLElement>('p')!; p.textContent = h; p.hidden = !h
  }
  private async send(): Promise<void> {
    const g = this.o.progress; if (!g.run) return
    const url = location.origin + location.pathname + '#' + g.modes.Course.pack(g.run, g.name), text = T('runText').replace('{}', clock(g.run.t))
    if (navigator.share) try { await navigator.share({ title: 'Stick Rush', text, url }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(url); this.o.note(T('runCopied')) } catch { this.o.note(url, 9000) }
  }
  close(): void { this.o.view.ghost(null) }
}
