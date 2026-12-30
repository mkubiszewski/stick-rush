import type { SimState } from '../sim/types'
import type { Simulation } from '../sim/adapter'
import { cardArt } from './card-art'
import { L, T, type Word } from './text'

const make = (cls: string, html: string): HTMLElement => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d }
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const button = (text: string, cls: string, go: () => void): HTMLButtonElement => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = go; return b }

export function pauseSheet(o: { go(): void; settings(): void; quit(): void }): HTMLElement {
  const root = make('over', `<div class="card" role="dialog" aria-modal="true"><h2>${T('paused')}</h2></div>`), c = root.firstElementChild!
  c.append(button(T('go'), 'main', o.go), button(T('settings'), 'quiet', o.settings), button(T('quit'), 'quiet', o.quit))
  return root
}
export function endSheet(sim: Simulation, s: SimState, mine: readonly number[], o: { again(): void; change: (() => void) | null; menu(): void }): HTMLElement {
  const top = Math.max(...s.roster.map((r) => r.wins)), best = s.roster.filter((r) => r.wins === top), name = (i: number) => s.roster[i]!.name || L(sim.fighters[s.roster[i]!.fighter]!.name)
  const solo = mine.length === 1 && s.mode !== 'coop', won = best.some((r) => mine.includes(r.id))
  const title = s.mode === 'coop' ? `${T('wave')} ${s.round}` : best.length > 1 ? T('draw') : solo ? T(won ? 'victory' : 'defeat') : `${name(best[0]!.id)} ${T('wins')}`
  const rows: [Word, string][] = [['damage', 'dmg'], ['best', 'combo'], ['parries', 'parry'], ['throws', 'throws']]
  const head = s.roster.slice(0, 2), root = make('over end', `<div><h2 class="big">${esc(title)}</h2><div class="stats"><span></span>${head.map((r) => `<b>${esc(name(r.id))}</b>`).join('')}${rows.map(([w, k]) => `<span>${T(w)}</span>${head.map((r) => `<b>${Math.round(r.tally[k] ?? 0)}</b>`).join('')}`).join('')}</div></div>`), c = root.firstElementChild!
  c.append(button(T('again'), 'main', o.again)); if (o.change) c.append(button(T('change'), 'quiet', o.change)); c.append(button(T('menu'), 'quiet', o.menu))
  return root
}
interface Pick { id: number; offer: number[]; at: number; done: number; age: number }
/** Cards between rounds. The rules own the choice; this shows it and turns a click into the same buttons a pad sends. */
export class CardTable {
  readonly node = make('over', `<div><h2 style="font-size:calc(var(--u)*3.4);text-align:center;margin-bottom:.6em"></h2><div class="cards"></div></div>`); private key = ''
  onPick: (seat: number, at: number) => void = () => undefined
  constructor() { this.node.hidden = true }
  tick(sim: Simulation, s: SimState, mine: readonly number[]): void {
    const picks = s.phase === 'cards' ? (s as SimState & { picks: Pick[] }).picks : [], q = picks.find((k) => k.done < 0 && mine.includes(k.id)), key = q ? `${s.round}|${q.id}|${q.at}` : ''
    if (key === this.key) return
    this.key = key; this.node.hidden = !q
    if (!q) return
    const r = s.roster[q.id]!
    this.node.querySelector('h2')!.textContent = mine.length > 1 ? `${r.name || L(sim.fighters[r.fighter]!.name)}: ${T('pickCard').toLowerCase()}` : T('pickCard')
    this.node.querySelector('.cards')!.replaceChildren(...q.offer.map((n, i) => { const c = sim.cards[n]!, b = button('', 'pickcard' + (i === q.at ? ' on' : ''), () => this.onPick(q.id, i)); b.innerHTML = `${cardArt(c.name)}<b>${esc(L(c.name))}</b><span>${esc(L(c.text))}</span>`; return b }))
  }
}
