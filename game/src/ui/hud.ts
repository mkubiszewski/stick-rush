import type { Body, FxEvent, SimState } from '../sim/types'
import type { Simulation } from '../sim/adapter'
import { icons } from './icons'
import { L, T, type Word } from './text'

interface Row {
  root: HTMLElement; hp: HTMLElement; lag: HTMLElement; box: HTMLElement
  stam: HTMLElement; stamBox: HTMLElement; fury: HTMLElement; furyBox: HTMLElement
  pips: HTMLElement[]; gun: HTMLElement
  was: number; lagAt: number; lagVal: number; hurtAt: number
  low: boolean; out: boolean; full: boolean; lowStam: boolean; wins: number; hurting: boolean
}
const calls: Record<string, Word> = { counter: 'counterCall', clash: 'clashCall', finish: 'finishCall', comeback: 'comebackCall' }
/** Bars, rounds, chains and short calls. DOM is written only when a value really changed. */
export class Hud {
  readonly node = document.createElement('div')
  onPause: () => void = () => undefined
  private rows: Row[] = []; private readonly call = document.createElement('div')
  private readonly chain: HTMLElement[] = []; private readonly chainWas = [0, 0]; private readonly chainAt = [0, 0]
  private readonly net = document.createElement('div'); private midNum: HTMLElement | null = null; private midMap: HTMLElement | null = null
  private phase = ''; private round = 0; private callAt = 0; private wrote = new WeakMap<HTMLElement, string>()
  constructor() { this.node.className = 'hud'; this.node.hidden = true }
  build(sim: Simulation, s: SimState, faces: string[], colors: string[], titles: string[] = []): void {
    this.node.replaceChildren(); this.rows = []; this.phase = ''; this.round = 0; this.chain.length = 0; this.chainWas[0] = this.chainWas[1] = 0; this.chainAt[0] = this.chainAt[1] = 0
    this.midNum = this.midMap = null
    const many = s.roster.length > 2, bars = document.createElement('div'); bars.className = many ? 'bars many' : 'bars'
    s.roster.forEach((r, i) => {
      const el = document.createElement('div'); el.className = 'side' + (!many && i ? ' r' : ''); el.style.setProperty('--c', colors[i] ?? '#d99b3c')
      el.innerHTML = `<div class="port"><img alt=""><em></em></div><div class="meters"><div class="bar hp"><u></u><i></i><s></s></div><div class="sub"><div class="bar thin stam"><i></i></div><div class="bar thin fury"><i></i></div></div><div class="line"><span class="who-name"></span><div class="pips"></div><span class="gun"></span></div></div>`
      const img = el.querySelector('img')!; img.src = faces[i] ?? ''
      const name = el.querySelector<HTMLElement>('.who-name')!, gun = el.querySelector<HTMLElement>('.gun')!
      name.textContent = r.name || L(sim.fighters[r.fighter]?.name ?? '')
      if (titles[i]) { const t = document.createElement('em'); t.textContent = titles[i]!; name.append(' ', t) }
      const pips = el.querySelector<HTMLElement>('.pips')!, list = Array.from({ length: s.mode === 'lab' || s.mode === 'coop' ? 0 : s.goal }, () => { const b = document.createElement('b'); pips.append(b); return b })
      const box = el.querySelector<HTMLElement>('.bar.hp')!, stamBox = el.querySelector<HTMLElement>('.bar.stam')!, furyBox = el.querySelector<HTMLElement>('.bar.fury')!
      this.rows.push({
        root: el, box, lag: box.querySelector('u')!, hp: box.querySelector('i')!,
        stam: stamBox.querySelector('i')!, stamBox, fury: furyBox.querySelector('i')!, furyBox,
        pips: list, gun, was: 1, lagAt: 0, lagVal: 1, hurtAt: 0,
        low: false, out: false, full: false, lowStam: false, wins: -1, hurting: false,
      })
      bars.append(el)
      if (!many && !i) {
        const m = document.createElement('div'); m.className = 'mid'
        const crest = document.createElement('div'); crest.className = 'crest'
        const num = document.createElement('b'); const map = document.createElement('small')
        crest.append(num); m.append(crest, map); bars.append(m)
        this.midNum = num; this.midMap = map
      }
    })
    for (const side of ['l', 'r']) { const c = document.createElement('div'); c.className = 'chain ' + side; c.hidden = true; c.innerHTML = '<b></b><i></i><small></small>'; this.chain.push(c); this.node.append(c) }
    this.call.className = 'call'; this.call.replaceChildren(); this.net.className = 'net'; this.net.hidden = true
    const pause = document.createElement('button'); pause.type = 'button'; pause.className = 'round'; pause.innerHTML = icons.pause; pause.setAttribute('aria-label', T('paused')); pause.onclick = () => this.onPause()
    this.node.append(bars, this.call, pause, this.net)
  }
  face(i: number, url: string): void { const img = this.rows[i]?.root.querySelector('img'); if (img) img.src = url }
  show(on: boolean): void { this.node.hidden = !on }
  ping(text: string): void { this.net.hidden = !text; this.text(this.net, text) }
  private text(el: HTMLElement, v: string): void { if (this.wrote.get(el) !== v) { el.textContent = v; this.wrote.set(el, v) } }
  private scale(el: HTMLElement, v: number): void { const t = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`; if (this.wrote.get(el) !== t) { el.style.transform = t; this.wrote.set(el, t) } }
  say(text: string, small = false, ticks = 60, tone = ''): void {
    this.call.className = 'call' + (small ? ' small' : '') + (tone ? ' ' + tone : '')
    const s = document.createElement('span'); s.textContent = text; this.call.replaceChildren(s); this.callAt = ticks
  }
  event(e: FxEvent, s: SimState, sim: Simulation): void {
    const w = calls[e.t]
    if (w) this.say(T(w), true, 46, e.t === 'finish' ? 'ember' : 'gold')
    else if (e.t === 'parry') this.say(T('parryCall'), true, 28, 'gold')
    else if (e.t === 'go' && s.mode !== 'lab') { this.say(T('fight'), false, 52, 'go') }
    else if (e.t === 'hit' && e.big && (e.n ?? 0) >= 11 && e.k && sim.titles[e.k] && this.callAt < 8) this.say(L(sim.titles[e.k]!), true, 30, 'ember')
  }
  private intro(s: SimState, sim: Simulation): void {
    const map = L(sim.arenas[s.map]?.name ?? '')
    if (this.midNum) this.text(this.midNum, `${s.round}`)
    if (this.midMap) this.text(this.midMap, map)
    if (s.mode === 'lab') return
    this.say(`${T(s.mode === 'coop' ? 'wave' : 'round')} ${s.round}`, false, 200)
  }
  private findPlayer(s: SimState, id: number): Body | undefined {
    const direct = s.players[id]
    if (direct && direct.id === id) return direct
    for (let i = 0; i < s.players.length; i++) if (s.players[i]!.id === id) return s.players[i]
    return undefined
  }
  tick(s: SimState, sim: Simulation): void {
    if (s.phase !== this.phase || s.round !== this.round) {
      const from = this.phase
      this.phase = s.phase; this.round = s.round
      if (s.phase === 'intro') this.intro(s, sim)
      else if (s.phase === 'outro' && from === 'fight') this.say(T('ko'), false, 108, 'ember')
      else if (s.phase === 'end') this.call.replaceChildren()
    }
    if (this.callAt > 0 && --this.callAt === 0) this.call.replaceChildren()
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i]!, p = this.findPlayer(s, i), hp = p && !p.dead ? p.hp / p.max : 0
      this.scale(r.hp, hp)
      if (hp < r.was - 0.001) { r.lagAt = s.tick + 28; r.hurtAt = s.tick + 12 }
      if (hp > r.was) { r.lagVal = hp; this.scale(r.lag, hp) }
      r.was = hp
      // The parchment trail holds the damage of the exchange, then glides smoothly down.
      if (s.tick > r.lagAt && r.lagVal > hp) { r.lagVal = Math.max(hp, r.lagVal - Math.max(0.008, (r.lagVal - hp) * 0.14)); this.scale(r.lag, r.lagVal) }
      const hurting = s.tick < r.hurtAt
      if (hurting !== r.hurting) { r.hurting = hurting; r.root.classList.toggle('hurt', hurting) }
      const low = hp > 0 && hp < 0.26
      if (low !== r.low) { r.low = low; r.box.classList.toggle('low', low) }
      const out = !hp
      if (out !== r.out) { r.out = out; r.root.classList.toggle('out', out) }
      const stam = (p?.stam ?? 0) / 100, lowStam = stam < 0.22
      this.scale(r.stam, stam)
      if (lowStam !== r.lowStam) { r.lowStam = lowStam; r.stamBox.classList.toggle('spent', lowStam) }
      const rage = p?.rage ?? 0, full = rage >= 100
      this.scale(r.fury, rage / 100)
      if (full !== r.full) { r.full = full; r.furyBox.classList.toggle('full', full) }
      const wins = s.roster[i]?.wins ?? 0
      if (wins !== r.wins) { r.wins = wins; for (let n = 0; n < r.pips.length; n++) r.pips[n]!.classList.toggle('on', n < wins) }
      this.text(r.gun, p?.gun && p.gun.n < 900 ? `×${p.gun.n}` : '')
    }
    if (s.roster.length === 2) for (let i = 0; i < 2; i++) this.count(s, i)
  }
  private count(s: SimState, i: number): void {
    const p = this.findPlayer(s, i) as (Body & { chain?: { n: number } }) | undefined
    const c = p?.chain?.n ?? 0, el = this.chain[i]!
    if (c >= 2 && c !== this.chainWas[i]) {
      this.text(el.firstElementChild as HTMLElement, String(c))
      this.text(el.lastElementChild as HTMLElement, T(c % 10 >= 2 && c % 10 <= 4 && (c < 10 || c > 20) ? 'hits' : 'hits5'))
      el.hidden = false; el.classList.toggle('hot', c >= 5)
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit')
      this.chainAt[i] = s.tick + 64
    }
    if (c < 2 && !el.hidden && s.tick > this.chainAt[i]!) el.hidden = true
    this.chainWas[i] = c
  }
}
