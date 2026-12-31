import type { Device } from '../input/pads'
import type { Simulation } from '../sim/adapter'
import type { Mode, RoomView } from '../net/room'
import type { Progress } from '../modes/modes'
import { clock } from '../modes/side'
import type { Wear } from '../sim/types'
import type { Store } from '../store'
import { worldOf } from '../view/backdrop'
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
  progress: Progress; school(): void; yard(): void; climb(i: number): void
  dress(wear: Wear, kind: number): void
  resume: (() => void) | null
  /** The campaign, loaded when it is first asked for. */
  tale(): Promise<TaleDoor>
  walk(two: boolean): void
  online(kind: 'host' | 'join', code: string, say: (text: string, code?: string) => void): void
  hangUp(): void
  roomSet(o: { fighter?: number; mode?: Mode; bots?: number }): void
  roomStart(): void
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
    add('drill', 'drillNote', () => this.alone())
    add('closet', 'closetNote', () => this.closet())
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
      const a = sim.arenas[n], t = a ? worldOf(a) : themes[0]!.id, b = el('button', 'map', `<span>${esc(a ? L(a.name) : T('random'))}</span>`)
      b.style.backgroundImage = (t === 'ash' ? ['valley'] : ['near', 'mid', 'far', 'sky']).map((l) => `url(assets/${t}-${l}.webp)`).join(',')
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

  // ---------------------------------------------------------------- things to do alone
  alone(): void {
    const h = this.host, g = h.progress, { Solo } = g.modes, p = this.page('', T('drill'), () => this.home()), list = el('nav', 'list'), sum = g.tour.reduce((a, n) => a + n, 0)
    const add = (w: Word, note: string, go: () => void) => { const b = el('button', 'item', `<strong>${T(w)}</strong><span>${esc(note)}</span>`); b.onclick = go; list.append(b) }
    add('school', g.school ? T('schoolDone') : T('schoolNote'), () => h.school())
    add('run', g.run ? `${T('bestRun')}: ${clock(g.run.t)}` : T('runNote'), () => h.yard())
    add('tour', sum ? `${T('stars')}: ${sum}/${Solo.rivals.length * 3}` : T('tourNote'), () => this.ladder())
    add('free', T('freeNote'), () => h.practice())
    p.append(list); this.first()
  }
  ladder(): void {
    const h = this.host, g = h.progress, { rivals } = g.modes.Solo, p = this.page('solid', T('tour'), () => this.alone()), rung = g.rung, box = el('div', 'ladder'), say = el('p', 'lede'), go = el('button', 'main', T('face')); let at = Math.min(rung, rivals.length - 1)
    const tiles = rivals.map((r, i) => {
      const shut = i > rung, b = el('button', 'rival', `<img alt="" src="${h.faces[r.fighter] ?? ''}"><b>${shut ? '?' : esc(L(r.name))}</b><span aria-label="${T('stars')}: ${g.tour[i]}">${[0, 1, 2].map((k) => `<i class="${k < g.tour[i]! ? 'on' : ''}"></i>`).join('')}</span>`) as HTMLButtonElement
      b.disabled = shut; b.onclick = () => { at = i; draw() }; box.append(b); return b
    })
    const draw = () => { tiles.forEach((b, i) => b.classList.toggle('on', i === at)); const r = rivals[at]!; say.textContent = getLang() === 'pl' ? `${r.name}: „${r.say}”` : `${L(r.name)}: “${L(r.say)}”` }
    go.onclick = () => h.climb(at)
    const row = el('div', 'row'); row.append(el('p', 'note', T('tourStars')), go); p.append(box, say, row); draw(); go.focus({ preventScroll: true })
  }
  // ---------------------------------------------------------------- what a player has won and wears
  closet(kind = 3): void {
    const h = this.host, g = h.progress, { Road } = g.modes, r = g.road, p = this.page('closet', T('closet'), () => { g.save('road'); this.home() })
    const lvl = el('div', 'lvl', `<b>${T('lvl')} ${r.lvl}</b><span>${r.xp}/${Road.need(r.lvl)}</span><div class="bar"><i style="transform:scaleX(${(r.xp / Road.need(r.lvl)).toFixed(3)})"></i></div>`), tabs = el('div', 'steps'), body = el('div', 'closetBody')
    const name = (n: string) => L(n), how = (n: number | string) => (typeof n === 'number' ? T('opens').replace('{}', String(n)) : `${T('toGet')}: ${n[0] === 'w' ? L('10 wygranych nim') : L(Road.how(n))}`)
    const show = (k: number) => {
      ;[...tabs.children].forEach((b, i) => b.classList.toggle('on', [3, 0, 1, 2, 4][i] === k))
      if (k === 4) return body.replaceChildren(...r.tasks.map((n, i) => {
        const [text, goal] = Road.tasks[n]!, d = el('div', 'task', `<b>${esc(L(text))}</b><span>${goal > 1 ? `${r.got[i]}/${goal}` : ''}</span><div class="bar"><i style="transform:scaleX(${r.got[i]! / goal})"></i></div>`), b = el('button', 'quiet', T('swapTask')); b.onclick = () => { Road.bring(r, i); g.save('road'); show(4) }; d.append(b); return d
      }))
      const grid = el('div', 'looks'), note = el('p', 'note'), order = Road.looks[k]!.map((q, i) => [i, q] as const).sort((a, b) => (Number(a[1][1]) || 99) - (Number(b[1][1]) || 99))
      const tryOn = (i: number) => { const q = Road.looks[k]![i]!, free = Road.open(r, k, i), wear = [...r.wear] as Wear; wear[k] = i; if (free) { r.wear[k] = i; g.save('road') } h.dress(wear, k); note.textContent = free ? T('worn') : how(q[1]); tiles.forEach((b) => { const n = Number(b.dataset.i); b.classList.toggle('on', n === r.wear[k]); b.classList.toggle('try', n === i) }) }
      const tiles = order.map(([i, q]) => { const free = Road.open(r, k, i), b = el('button', 'look' + (free ? '' : ' shut'), `<b>${esc(name(q[0]))}</b><small>${free ? '' : typeof q[1] === 'number' ? `${T('lvl').toLowerCase()} ${q[1]}` : '★'}</small>`); b.dataset.i = String(i); b.onclick = () => tryOn(i); grid.append(b); return b })
      body.replaceChildren(grid, note); tryOn(r.wear[k]!)
    }
    for (const [k, t] of [[3, L(Road.kinds[3]!)], [0, L(Road.kinds[0]!)], [1, L(Road.kinds[1]!)], [2, L(Road.kinds[2]!)], [4, T('tasks')]] as const) { const b = el('button', '', esc(t)); b.onclick = () => show(k); tabs.append(b) }
    p.append(lvl, tabs, body, el('p', 'note', T('ofAll').replace('{}', String(Road.owned(r))).replace('{}', String(Road.total())))); show(kind); this.first()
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
  net(): void {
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

  /** Who is here, what will be played. The host decides; everybody picks their own fighter. */
  room(v: RoomView | null, code: string): void {
    const h = this.host, { sim, faces } = h, held = [...this.node.querySelectorAll('button')].indexOf(document.activeElement as HTMLButtonElement)
    const p = this.page('solid', T('room'), () => { h.hangUp(); this.home() }), note = el('p', 'note'); note.setAttribute('role', 'status')
    if (!v) { note.textContent = T('hostBusy'); p.append(note); this.first(); return }
    const colors = ['#c9362b', '#4a86c8', '#e3ae52', '#6fae62'], box = el('div', 'seats'), n = v.seats.length
    for (let i = 0; i < 4; i++) {
      const c = v.seats[i], bot = !c && i < n + v.bots, r = el('div', 'seat'); r.style.setProperty('--c', colors[i]!); r.style.opacity = c || bot ? '1' : '.5'
      const img = el('img') as HTMLImageElement; img.alt = ''; if (c) img.src = faces[c.fighter] ?? ''; r.append(img, el('b', '', esc(c ? c.name : bot ? T('bot') : T('empty'))))
      if (c && i === v.you) { const b = el('button', '', esc(L(sim.fighters[c.fighter]!.name))); b.title = T('change'); b.onclick = () => h.roomSet({ fighter: (c.fighter + 1) % sim.fighters.length }); r.append(b) } else if (c) r.append(el('span', '', esc(L(sim.fighters[c.fighter]!.name))))
      box.append(r)
    }
    const modes: Mode[] = n > 2 ? ['ko', 'mix', 'coop'] : ['duel', 'ko', 'mix', 'coop'], words = { duel: 'duel', ko: 'brawl', mix: 'party', coop: 'coop' } as const, row = el('div', 'row')
    if (code && n < 4) p.append(el('div', 'invite', `<span class="code">${esc(code)}</span><span class="note">${T('codeNote')}</span>`))
    p.append(box)
    if (v.host) {
      const go = el('button', 'main', T(v.starting ? 'waiting' : 'start')) as HTMLButtonElement; go.disabled = n < 2 || v.starting; go.onclick = () => h.roomStart()
      row.append(this.steps(T('mode'), modes.map((m) => T(words[m])), Math.max(0, modes.indexOf(v.mode)), (k) => h.roomSet({ mode: modes[k]! })))
      if (v.mode !== 'duel' && n < 4) row.append(this.steps(T('bots'), Array.from({ length: 5 - n }, (_, i) => String(i)), v.bots, (k) => h.roomSet({ bots: k })))
      row.append(go)
    } else { note.textContent = `${T('mode')}: ${T(words[v.mode])}. ${T('waitHost')}`; row.append(note) }
    p.append(row); const b = [...this.node.querySelectorAll('button')]; (held > 0 ? b[held] : v.host ? b.at(-1) : b[1])?.focus({ preventScroll: true })
  }

  // ---------------------------------------------------------------- settings, also from the pause
  options(back: () => void): void {
    const { store } = this.host, s = store.settings, p = this.page('solid', T('settings'), () => { void store.saveSettings(); back() }), box = el('div', 'sets')
    const save = () => { this.host.settings(); void store.saveSettings() }
    const slider = (w: Word, v: number, set: (n: number) => void, min = 0, max = 100) => { const d = el('label', 'set', `<span>${T(w)}</span>`), r = el('input') as HTMLInputElement; r.type = 'range'; r.min = String(min); r.max = String(max); r.value = String(v); r.oninput = () => { set(Number(r.value)); save() }; d.append(r); box.append(d) }
    const flag = (w: Word, v: boolean, set: (b: boolean) => void) => box.append(this.steps(T(w), [T('on'), T('off')], v ? 0 : 1, (n) => { set(!n); save() }))
    slider('music', s.music * 100, (n) => { s.music = n / 100 }); slider('sounds', s.sounds * 100, (n) => { s.sounds = n / 100 })
    flag('motion', s.motion, (b) => { s.motion = b }); flag('calm', s.calm, (b) => { s.calm = b }); flag('buzz', s.buzz, (b) => { s.buzz = b }); slider('touchSize', s.touch * 100, (n) => { s.touch = n / 100 }, 80, 130)
    const plans = ['full', 'simple', 'lefty'] as const, names = { full: 'planFull', simple: 'planSimple', lefty: 'planLefty' } as const, hint = el('p', 'note', T('simpleHow')); hint.hidden = s.plan !== 'simple'
    box.append(this.steps(T('plan'), plans.map((q) => T(names[q])), Math.max(0, plans.indexOf(s.plan)), (n) => { s.plan = plans[n]!; hint.hidden = s.plan !== 'simple'; save() }), hint)
    box.append(this.steps(T('language'), ['Polski', 'English'], getLang() === 'pl' ? 0 : 1, (n) => { s.lang = n ? 'en' : 'pl'; setLang(s.lang); save(); this.options(back) }))
    const keys: [Word, string, string][] = [['move', 'A D / ← →', '◄ ►'], ['jump', 'W / ↑', 'A'], ['down', 'S / ↓', '▼'], ['hit', 'J', 'X'], ['heavy', 'K', 'Y'], ['guard', 'L / Shift', 'B'], ['scarf', 'E / H', 'RB'], ['fury', 'U', 'LB'], ['taunt', 'T', '⧉']]
    const k = el('div', 'set', `<span>${T('keys')}</span><div class="keys">${keys.map(([w, a, b]) => `<kbd>${a}</kbd><kbd>${b}</kbd><span>${T(w)}</span>`).join('')}</div>`); box.append(k)
    p.append(box)
  }
}
