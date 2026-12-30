import type { FxEvent, SimState } from '../sim/types'
import type { Simulation } from '../sim/adapter'
import { icons } from './icons'
import { L, T, type Word } from './text'

interface Row { root: HTMLElement; hp: HTMLElement; lag: HTMLElement; box: HTMLElement; stam: HTMLElement; fury: HTMLElement; furyBox: HTMLElement; pips: HTMLElement[]; gun: HTMLElement; was: number; lagAt: number }
const calls: Record<string, Word> = { counter: 'counterCall', clash: 'clashCall', finish: 'finishCall', comeback: 'comebackCall' }
/** Bars, rounds, chains and short calls. DOM is written only when a value really changed. */
export class Hud {
  readonly node = document.createElement('div')
  onPause: () => void = () => undefined
  private rows: Row[] = []; private readonly call = document.createElement('div'); private readonly chain: HTMLElement[] = []; private readonly chainWas = [0, 0]; private readonly chainAt = [0, 0]
  private readonly net = document.createElement('div'); private phase = ''; private round = 0; private callAt = 0; private wrote = new WeakMap<HTMLElement, string>()
  constructor() { this.node.className = 'hud'; this.node.hidden = true }
  build(sim: Simulation, s: SimState, faces: string[], colors: string[], titles: string[] = []): void {
    this.node.replaceChildren(); this.rows = []; this.phase = ''; this.round = 0; this.chain.length = 0
    const many = s.roster.length > 2, bars = document.createElement('div'); bars.className = many ? 'bars many' : 'bars'
    s.roster.forEach((r, i) => {
      const el = document.createElement('div'); el.className = 'side' + (!many && i ? ' r' : ''); el.style.setProperty('--c', colors[i] ?? '#fff')
      el.innerHTML = `<img alt=""><div class="bar"><u></u><i></i></div><div><div class="bar thin"><i></i></div><div class="bar thin fury"><i></i></div></div><div class="line"><span></span><div class="pips"></div><span></span></div>`
      const img = el.querySelector('img')!; img.src = faces[i] ?? ''
      const [name, gun] = el.querySelectorAll<HTMLElement>('.line>span'); name!.textContent = r.name || L(sim.fighters[r.fighter]?.name ?? '')
      if (titles[i]) { const t = document.createElement('em'); t.textContent = titles[i]!; name!.append(' ', t) }
      const pips = el.querySelector<HTMLElement>('.pips')!, list = Array.from({ length: s.mode === 'lab' || s.mode === 'coop' ? 0 : s.goal }, () => { const b = document.createElement('b'); pips.append(b); return b })
      const [box, stam, fury] = el.querySelectorAll<HTMLElement>('.bar')
      this.rows.push({ root: el, box: box!, lag: box!.querySelector('u')!, hp: box!.querySelector('i')!, stam: stam!.querySelector('i')!, fury: fury!.querySelector('i')!, furyBox: fury!, pips: list, gun: gun!, was: 1, lagAt: 0 })
      bars.append(el)
      if (!many && !i) { const m = document.createElement('div'); m.className = 'mid'; bars.append(m) }
    })
    for (const side of ['l', 'r']) { const c = document.createElement('div'); c.className = 'chain ' + side; c.hidden = true; c.innerHTML = '<b></b><small></small>'; this.chain.push(c); this.node.append(c) }
    this.call.className = 'call'; this.call.replaceChildren(); this.net.className = 'net'; this.net.hidden = true
    const pause = document.createElement('button'); pause.type = 'button'; pause.className = 'round'; pause.innerHTML = icons.pause; pause.setAttribute('aria-label', T('paused')); pause.onclick = () => this.onPause()
    this.node.append(bars, this.call, pause, this.net)
  }
  face(i: number, url: string): void { const img = this.rows[i]?.root.querySelector('img'); if (img) img.src = url }
  show(on: boolean): void { this.node.hidden = !on }
  ping(text: string): void { this.net.hidden = !text; this.text(this.net, text) }
  private text(el: HTMLElement, v: string): void { if (this.wrote.get(el) !== v) { el.textContent = v; this.wrote.set(el, v) } }
  private scale(el: HTMLElement, v: number): void { const t = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`; if (this.wrote.get(el) !== t) { el.style.transform = t; this.wrote.set(el, t) } }
  say(text: string, small = false, ticks = 60): void {
    this.call.className = 'call' + (small ? ' small' : ''); const s = document.createElement('span'); s.textContent = text; this.call.replaceChildren(s); this.callAt = ticks
  }
  event(e: FxEvent, s: SimState, sim: Simulation): void {
    const w = calls[e.t]
    if (w) this.say(T(w), true, 44)
    else if (e.t === 'parry') this.say(T('parryCall'), true, 26)
    else if (e.t === 'go' && s.mode !== 'lab') { this.say(T('fight'), false, 50); this.call.classList.add('go') }
    else if (e.t === 'hit' && e.big && (e.n ?? 0) >= 11 && e.k && sim.titles[e.k] && this.callAt < 8) this.say(L(sim.titles[e.k]!), true, 30)
  }
  private intro(s: SimState, sim: Simulation): void {
    const map = L(sim.arenas[s.map]?.name ?? '')
    if (s.mode === 'lab') return
    this.say(`${T(s.mode === 'coop' ? 'wave' : 'round')} ${s.round}`, false, 200)
    const mid = this.node.querySelector<HTMLElement>('.mid')
    if (mid) { mid.textContent = `${s.round}`; const n = document.createElement('small'); n.textContent = map; mid.append(n) }
  }
  tick(s: SimState, sim: Simulation): void {
    if (s.phase !== this.phase || s.round !== this.round) {
      const from = this.phase
      this.phase = s.phase; this.round = s.round
      if (s.phase === 'intro') this.intro(s, sim)
      else if (s.phase === 'outro' && from === 'fight') this.say(T('ko'), false, 100)
      else if (s.phase === 'end') this.call.replaceChildren()
    }
    if (this.callAt > 0 && --this.callAt === 0) this.call.replaceChildren()
    this.rows.forEach((r, i) => {
      const p = s.players.find((q) => q.id === i), hp = p && !p.dead ? p.hp / p.max : 0
      this.scale(r.hp, hp)
      if (hp < r.was - 0.001) r.lagAt = s.tick + 34
      if (hp > r.was) this.scale(r.lag, hp)
      r.was = hp
      // The pale part shows what the whole exchange cost, then catches up.
      if (s.tick > r.lagAt) this.scale(r.lag, hp)
      r.box.classList.toggle('low', hp > 0 && hp < 0.26); r.root.classList.toggle('out', !hp)
      this.scale(r.stam, (p?.stam ?? 0) / 100); this.scale(r.fury, (p?.rage ?? 0) / 100); r.furyBox.classList.toggle('full', (p?.rage ?? 0) >= 100)
      r.pips.forEach((b, n) => b.classList.toggle('on', n < (s.roster[i]?.wins ?? 0)))
      this.text(r.gun, p?.gun && p.gun.n < 900 ? `×${p.gun.n}` : '')
    })
    if (s.roster.length === 2) for (let i = 0; i < 2; i++) this.count(s, i)
  }
  private count(s: SimState, i: number): void {
    const c = (s.players.find((p) => p.id === i) as { chain?: { n: number } } | undefined)?.chain?.n ?? 0, el = this.chain[i]!
    if (c >= 2 && c !== this.chainWas[i]) { this.text(el.firstElementChild as HTMLElement, String(c)); this.text(el.lastElementChild as HTMLElement, T(c % 10 >= 2 && c % 10 <= 4 && (c < 10 || c > 20) ? 'hits' : 'hits5')); el.hidden = false; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); this.chainAt[i] = s.tick + 60 }
    if (c < 2 && !el.hidden && s.tick > this.chainAt[i]!) el.hidden = true
    this.chainWas[i] = c
  }
}
