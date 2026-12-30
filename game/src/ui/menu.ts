import type { Device } from '../input/pads'
import type { Simulation } from '../sim/adapter'
import type { Store } from '../store'
import { themes } from '../view/themes'
import { icons } from './icons'
import { getLang, L, setLang, T, type Word } from './text'

export type Seat = Device | 'bot' | ''
export interface Party { mode: 'duel' | 'ko' | 'mix' | 'coop'; seats: { by: Seat; fighter: number }[] }
/** What the menu asks of the game. */
export interface Host {
  sim: Simulation; store: Store; faces: string[]
  pads(): number[]
  preview(a: number, b: number): void
  demo(): void
  duel(o: { fighter: number; foe: number; arena: number; level: number }): void
  party(p: Party): void
  practice(): void
  resume: (() => void) | null
  /** The campaign, loaded when it is first asked for. */
  tale(): Promise<TaleDoor>
  walk(two: boolean): void
  online(kind: 'host' | 'join', code: string, say: (text: string, code?: string) => void): void
  hangUp(): void
  settings(): void
  sound(name: 'ui-move' | 'ui-ok'): void
}
export interface TaleDoor { name: string; grades: [string, string][]; wipe(): Promise<void> }
const el = (tag: string, cls = '', html = ''): HTMLElement => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') (e as HTMLButtonElement).type = 'button'; return e }
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

export class Menu {
  readonly node = el('div'); private readonly host: Host; private side: 'a' | 'b' = 'a'; private leave: () => void = () => undefined
  private readonly party: Party = { mode: 'ko', seats: [{ by: 'me', fighter: 0 }, { by: 'bot', fighter: 1 }, { by: 'bot', fighter: 2 }, { by: '', fighter: 3 }] }
  constructor(host: Host) {
    this.host = host
    this.node.addEventListener('keydown', (e) => this.steer(e))
    this.node.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) host.sound('ui-ok') })
    this.node.addEventListener('focusin', () => host.sound('ui-move'))
    addEventListener('keydown', (e) => { if (!this.node.childElementCount) return; if (e.code === 'Escape') this.leave(); else if (/^Arrow|^Enter$/.test(e.code) && !this.node.contains(document.activeElement)) { this.first(); e.preventDefault() } })
  }
  private first(): void { (this.node.querySelector<HTMLElement>('.on:not(:disabled)') ?? this.node.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true }) }
  hide(): void { this.node.replaceChildren() }
  private page(cls: string, title: string | null, back: () => void): HTMLElement {
    const p = el('section', 'page ' + cls); this.leave = back
    if (title !== null) { const h = el('header', 'head'), b = el('button', 'round', icons.back); b.setAttribute('aria-label', T('back')); b.onclick = back; h.append(b, el('h2', '', esc(title))); p.append(h) }
    this.node.replaceChildren(p)
    return p
  }
  /** Arrows and a pad's cross move to the nearest control in that direction. */
  private steer(e: KeyboardEvent): void {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code], from = document.activeElement as HTMLElement | null
    if (!dir || !from || from instanceof HTMLInputElement && (from.type === 'text' || dir[0])) return
    e.preventDefault(); this.move(dir[0]!, dir[1]!)
  }
  move(dx: number, dy: number): void {
    const from = document.activeElement as HTMLElement | null
    if (!from || !this.node.contains(from)) return this.first()
    const a = from.getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2
    let best: HTMLElement | null = null, score = 1e9
    for (const q of this.node.querySelectorAll<HTMLElement>('button:not(:disabled),input')) {
      if (q === from) continue
      const r = q.getBoundingClientRect(), x = r.x + r.width / 2 - ax, y = r.y + r.height / 2 - ay, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx)
      if (along > 4 && along + off * 2.2 < score) { score = along + off * 2.2; best = q }
    }
    best?.focus(); best?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  home(): void {
    this.host.demo()
    const p = this.page('', null, () => undefined), h = this.host
    p.append(el('h1', 'title', `Stick <b>Rush</b><svg viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M2 14C60 2 110 22 180 11S310 4 398 13" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>`))
    const list = el('nav', 'list'), add = (w: Word, note: Word, go: () => void) => { const b = el('button', 'item', `<strong>${T(w)}</strong><span>${T(note)}</span>`); b.onclick = go; list.append(b) }
    if (h.resume) add('resume', 'resumeNote', h.resume)
    add('play', 'playNote', () => this.choose())
    add('campaign', 'campaignNote', () => void this.tale())
    add('local', 'localNote', () => this.together())
    add('online', 'onlineNote', () => this.net())
    add('practice', 'practiceNote', () => h.practice())
    const s = el('button', 'item', `<strong>${T('settings')}</strong><span></span>`); s.onclick = () => this.options(() => this.home()); list.append(s)
    p.append(list)
  }

  // ---------------------------------------------------------------- one against one
  choose(): void {
    const { sim, store, faces } = this.host, me = store.profile, p = this.page('full', T('play'), () => this.home())
    this.side = 'a'
    const who = el('div', 'who'), cast = el('div', 'cast'), show = () => this.host.preview(me.fighter, me.foe)
    const names = (['a', 'b'] as const).map((s) => { const b = el('button'); b.onclick = () => { this.side = s; draw() }; who.append(b); return b })
    const tiles = sim.fighters.map((f, i) => {
      const b = el('button', 'face', `<img alt="${esc(L(f.name))}" src="${faces[i] ?? ''}"><i class="a">${T('you')}</i><i class="b">${T('foe')}</i>`)
      b.onclick = () => { if (this.side === 'a') me.fighter = i; else me.foe = i; draw(); show() }
      cast.append(b); return b
    })
    const draw = () => {
      tiles.forEach((b, i) => { b.classList.toggle('a', i === me.fighter); b.classList.toggle('b', i === me.foe) })
      names.forEach((b, k) => { const f = sim.fighters[k ? me.foe : me.fighter]!; b.classList.toggle('on', (this.side === 'a') === !k); b.innerHTML = `<b>${esc(L(f.name))}</b><small>${esc(L(f.text))}</small>` })
    }
    const maps = this.maps(me.arena, (n) => { me.arena = n })
    const row = el('div', 'row'), level = this.steps(T('level'), (['l0', 'l1', 'l2', 'l3'] as const).map((w) => T(w)), me.level, (n) => { me.level = n })
    const go = el('button', 'main', T('start')); go.onclick = () => { void store.saveProfile(); this.host.duel({ fighter: me.fighter, foe: me.foe, arena: me.arena, level: me.level }) }
    row.append(level, go); p.append(who, cast, maps, row)
    draw(); show(); go.focus({ preventScroll: true })
  }
  private maps(now: number, set: (n: number) => void): HTMLElement {
    const { sim } = this.host, box = el('div', 'maps'), list = [-1, ...sim.arenas.flatMap((a, i) => (a.arena || a.decor === 'terrace' ? [i] : [])).sort((a, b) => Number(sim.arenas[b]!.decor === 'terrace') - Number(sim.arenas[a]!.decor === 'terrace'))]
    const all = list.map((n) => {
      const a = sim.arenas[n], t = themes[a?.theme ?? 0]!.id, b = el('button', 'map', `<span>${esc(a ? L(a.name) : T('random'))}</span>`)
      b.style.backgroundImage = ['near', 'mid', 'far', 'sky'].map((l) => `url(assets/${t}-${l}.webp)`).join(',')
      if (n < 0) b.style.backgroundImage = 'linear-gradient(120deg,#8e2129,#2b1f3b)'
      b.onclick = () => { set(n); all.forEach((q) => q.classList.toggle('on', q === b)) }
      b.classList.toggle('on', n === now); box.append(b); return b
    })
    return box
  }
  private steps(title: string, names: string[], now: number, set: (n: number) => void): HTMLElement {
    const box = el('div', 'pick', `<span>${title}</span>`), row = el('div', 'steps')
    const all = names.map((n, i) => { const b = el('button', i === now ? 'on' : '', esc(n)); b.onclick = () => { set(i); all.forEach((q) => q.classList.toggle('on', q === b)) }; row.append(b); return b })
    box.append(row); return box
  }

  // ---------------------------------------------------------------- the campaign
  private two = false
  async tale(): Promise<void> {
    const p = this.page('', T('tale'), () => this.home()), note = el('p', 'lede'), h = this.host, s = h.store.settings
    let q: TaleDoor
    try { q = await h.tale() } catch (e) { console.error(e); note.textContent = T('loadBad'); p.append(note); return }
    if (!p.isConnected) return
    note.textContent = q.name || T('taleLead')
    const go = el('button', 'main', T(q.name ? 'taleGo' : 'taleNew')), box = el('div', 'taleSet'), hint = el('p', 'note'), foot = el('div', 'row')
    const say = () => { hint.textContent = this.two && !h.pads().length ? T('pairKeys') : '' }
    go.onclick = () => h.walk(this.two)
    box.append(this.steps(T('heroes'), [T('alone'), T('pair')], this.two ? 1 : 0, (n) => { this.two = !!n; say() }), this.steps(T('grade'), q.grades.map((g) => g[1]), Math.max(0, q.grades.findIndex((g) => g[0] === s.grade)), (n) => { s.grade = q.grades[n]![0]; void h.store.saveSettings() }), hint)
    if (q.name) { const w = el('button', 'quiet', T('wipe')); w.onclick = () => { if (w.dataset.sure) void q.wipe().then(() => this.tale()); else { w.dataset.sure = '1'; w.textContent = T('wipeSure') } }; foot.append(w) }
    p.append(note, go, box, foot); say(); go.focus({ preventScroll: true })
  }

  // ---------------------------------------------------------------- one screen, up to four people
  private together(): void {
    const { sim, faces } = this.host, p = this.page('solid', T('local'), () => this.home()), q = this.party, box = el('div', 'seats')
    const modes = ['duel', 'ko', 'mix', 'coop'] as const, words = ['duel', 'brawl', 'party', 'coop'] as const, colors = ['#c9362b', '#4a86c8', '#e3ae52', '#6fae62']
    const label = (s: Seat): string => (s === '' ? T('empty') : s === 'bot' ? T('bot') : s === 'me' ? T('solo') : s === 'kb1' ? T('keyboardA') : s === 'kb2' ? T('keyboardB') : `${T('pad')} ${Number(s[3]) + 1}`)
    const go = el('button', 'main', T('start')) as HTMLButtonElement, note = el('p', 'note')
    const draw = () => {
      box.replaceChildren(...q.seats.map((s, i) => {
        const r = el('div', 'seat'); r.style.setProperty('--c', colors[i]!); r.style.opacity = s.by ? '1' : '.6'
        const img = el('img') as HTMLImageElement; img.src = faces[s.fighter] ?? ''; img.alt = ''
        const by = el('button', '', esc(label(s.by))), who = el('button', '', esc(L(sim.fighters[s.fighter]!.name)))
        by.onclick = () => { const free: Seat[] = ['me', 'kb1', 'kb2', ...this.host.pads().map((n) => `pad${n}` as Device), 'bot', '']; const open = free.filter((d) => d === 'bot' || d === '' || d === s.by || !q.seats.some((o) => o.by === d)); s.by = open[(open.indexOf(s.by) + 1) % open.length]!; draw() }
        who.onclick = () => { s.fighter = (s.fighter + 1) % sim.fighters.length; draw() }
        r.append(img, by, who); return r
      }))
      const n = q.seats.filter((s) => s.by).length, least = q.mode === 'coop' ? 1 : 2
      go.disabled = n < least; note.textContent = n < least ? T('needTwo') : ''
    }
    const row = el('div', 'row'); go.onclick = () => this.host.party(q)
    row.append(this.steps(T('mode'), words.map((w) => T(w)), modes.indexOf(q.mode), (n) => { q.mode = modes[n]!; draw() }), note, go)
    p.append(box, row); draw()
  }

  // ---------------------------------------------------------------- over the internet
  private net(): void {
    const h = this.host, p = this.page('solid', T('online'), () => { h.hangUp(); this.home() }), body = el('div', 'list'), out = el('p', 'note'); out.setAttribute('role', 'status')
    const name = el('input') as HTMLInputElement, code = el('input') as HTMLInputElement
    name.type = code.type = 'text'; name.maxLength = 12; name.value = h.store.profile.name; name.placeholder = T('name'); name.setAttribute('aria-label', T('name'))
    code.maxLength = 6; code.placeholder = T('code'); code.autocapitalize = 'characters'; code.autocomplete = 'off'; code.spellcheck = false; code.setAttribute('aria-label', T('code'))
    const keep = () => { h.store.profile.name = name.value.trim(); void h.store.saveProfile() }
    const say = (t: string, big?: string) => { out.innerHTML = (big ? `<span class="code">${esc(big)}</span><br>` : '') + esc(t) }
    const host = el('button', 'main', T('host')), join = el('button', 'main', T('join'))
    host.onclick = () => { keep(); h.online('host', '', say) }
    join.onclick = () => { keep(); const c = code.value.trim().toUpperCase(); if (c.length !== 6) return say(T('badCode')); h.online('join', c, say) }
    code.onkeydown = (e) => { if (e.key === 'Enter') join.click() }
    body.style.gap = 'calc(var(--u)*1.2)'; body.append(name, host, code, join, out); p.append(body)
  }

  // ---------------------------------------------------------------- settings, also from the pause
  options(back: () => void): void {
    const { store } = this.host, s = store.settings, p = this.page('solid', T('settings'), () => { void store.saveSettings(); back() }), box = el('div', 'sets')
    const save = () => { this.host.settings(); void store.saveSettings() }
    const slider = (w: Word, v: number, set: (n: number) => void, min = 0, max = 100) => { const d = el('label', 'set', `<span>${T(w)}</span>`), r = el('input') as HTMLInputElement; r.type = 'range'; r.min = String(min); r.max = String(max); r.value = String(v); r.oninput = () => { set(Number(r.value)); save() }; d.append(r); box.append(d) }
    const flag = (w: Word, v: boolean, set: (b: boolean) => void) => box.append(this.steps(T(w), [T('on'), T('off')], v ? 0 : 1, (n) => { set(!n); save() }))
    slider('music', s.music * 100, (n) => { s.music = n / 100 }); slider('sounds', s.sounds * 100, (n) => { s.sounds = n / 100 })
    flag('motion', s.motion, (b) => { s.motion = b }); flag('calm', s.calm, (b) => { s.calm = b }); flag('buzz', s.buzz, (b) => { s.buzz = b }); slider('touchSize', s.touch * 100, (n) => { s.touch = n / 100 }, 80, 130)
    box.append(this.steps(T('language'), ['Polski', 'English'], getLang() === 'pl' ? 0 : 1, (n) => { s.lang = n ? 'en' : 'pl'; setLang(s.lang); save(); this.options(back) }))
    const keys: [Word, string, string][] = [['move', 'A D / ← →', '◄ ►'], ['jump', 'W / ↑', 'A'], ['down', 'S / ↓', '▼'], ['hit', 'J', 'X'], ['heavy', 'K', 'Y'], ['guard', 'L / Shift', 'B'], ['scarf', 'E / H', 'RB'], ['fury', 'U', 'LB'], ['taunt', 'T', '⧉']]
    const k = el('div', 'set', `<span>${T('keys')}</span><div class="keys">${keys.map(([w, a, b]) => `<kbd>${a}</kbd><kbd>${b}</kbd><span>${T(w)}</span>`).join('')}</div>`); box.append(k)
    p.append(box)
  }
}
