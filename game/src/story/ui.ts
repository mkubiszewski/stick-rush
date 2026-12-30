import { icons } from '../ui/icons'
import { T, type Word } from '../ui/text'
import type { Story } from './story'
import type { Line, StoryBody, StoryState } from './types'
import type { StoryView } from './view'

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const node = (cls: string, html = '', tag = 'div'): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === 'button') (e as HTMLButtonElement).type = 'button'; return e }
const cues: Record<string, Word> = { tap: 'cueTap', hold: 'cueHold', spin: 'cueSpin', palm: 'cuePalm', go: 'cueGo' }
const { max, min, abs } = Math

/**
 * Words over the campaign: what people say, what may be answered, one instruction at a time, bars when there is something to lose.
 * `tick` follows the rules and writes to the page only on a change; `place` keeps labels at people's heads in every frame.
 */
export class StoryUi {
  readonly node = node('tale')
  onNext: (skip: boolean) => void = () => undefined; onAnswer: (n: number) => void = () => undefined; onPause: () => void = () => undefined
  t: (x: string) => string = (x) => x
  touch = false
  /** Somebody or something within reach may be used right now. */
  get wants(): boolean { return !!this.useful }
  private readonly wrote = new WeakMap<HTMLElement, string>()
  private readonly talk = node('talk', '<span class="mug"><img alt=""><img alt=""></span><span class="words"><b></b><span></span></span><i aria-hidden="true">❯</i>', 'button'); private readonly skip = node('quiet skip', '', 'button'); private readonly ask = node('ask', '<h3></h3><div></div>')
  private readonly bubble = node('bubble', '<p></p><span class="mug"><img alt=""><img alt=""></span>'); private readonly badge = node('badge'); private readonly cue = node('cue'); private readonly tip = node('tip'); private readonly title = node('landing', '<b></b><span></span>')
  private readonly veil = node('veil'); private readonly lost = node('lost', '<b></b>'); private readonly own = node('vitals'); private readonly foes = node('foes'); private readonly arrow = node('goal'); private readonly fast = node('fast', '❯❯'); private readonly lens = node('letterbox'); private readonly pause = node('round stop', icons.pause ?? 'Ⅱ', 'button')
  private saying = ''; private talkKey = ''; private askKey = ''; private rows: { root: HTMLElement; hp: HTMLElement; lag: HTMLElement; rage: HTMLElement; note: HTMLElement }[] = []; private readonly lagAt = [1, 1]; private fade = 0; private bossKey = ''; private bosses: { hp: HTMLElement; poise: HTMLElement; name: HTMLElement; id: number }[] = []
  private who = ''; private by = -1; private useful: StoryBody | null = null; private cueAt: StoryBody | null = null; private cardAt = -1; private cardLife = 0; private quiet = 0; private waited = 0; private readonly told = new Set<string>()

  constructor(private readonly story: Story, private readonly view: StoryView) {
    this.node.append(this.lens, this.own, this.foes, this.arrow, this.fast, this.badge, this.cue, this.tip, this.bubble, this.title, this.veil, this.lost, this.talk, this.ask, this.skip, this.pause)
    this.talk.setAttribute('aria-live', 'polite'); this.tip.setAttribute('role', 'status')
    this.talk.onclick = () => this.onNext(false); this.skip.onclick = () => this.onNext(true); this.pause.onclick = () => this.onPause()
    this.pause.setAttribute('aria-label', T('paused')); this.label(); this.clear()
  }
  label(): void { this.skip.textContent = T('skip'); this.lost.firstElementChild!.textContent = T('stand') }
  clear(): void { for (const e of [this.talk, this.skip, this.ask, this.bubble, this.badge, this.cue, this.tip, this.title, this.lost, this.arrow, this.fast]) this.show(e, false); this.veil.style.opacity = '0'; this.saying = this.talkKey = this.askKey = this.bossKey = ''; this.cardAt = -1; this.cardLife = 0; this.fade = 0; this.rows = []; this.own.replaceChildren(); this.foes.replaceChildren() }

  // ---- Small tools: the page is touched only when something is different.
  private show(e: HTMLElement, on: boolean): void { if (e.hidden === on) e.hidden = !on }
  private text(e: HTMLElement, s: string): void { if (this.wrote.get(e) !== s) { this.wrote.set(e, s); e.textContent = s } }
  private keyed(e: HTMLElement, key: string, s: string): void { const k = this.touch ? '' : key, sig = k + '|' + s; if (this.wrote.get(e) !== sig) { this.wrote.set(e, sig); e.innerHTML = (k ? `<kbd>${k}</kbd>` : '') + esc(s) } }
  private css(e: HTMLElement, k: string, v: string): void { const id = this.sheet(e); if (id.get(k) !== v) { id.set(k, v); e.style.setProperty(k, v) } }
  private readonly sheets = new WeakMap<HTMLElement, Map<string, string>>()
  private sheet(e: HTMLElement): Map<string, string> { let m = this.sheets.get(e); if (!m) this.sheets.set(e, m = new Map()); return m }

  tick(s: StoryState): void {
    const busy = (s.phase === 'talk' || s.phase === 'menu' || s.phase === 'lost') && !s.talk?.wait || !!s.saga.veil && (s.saga.veil.t > 0 || !!s.saga.veil.again)
    this.talking(s); this.asking(s); this.said(s, busy); this.vitals(s, busy); this.rivals(s, busy); this.helps(s, busy); this.landing(s, busy); this.dark(s)
    this.show(this.lost, s.phase === 'lost'); this.lens.classList.toggle('on', (s.phase === 'talk' && !s.talk?.wait) || s.phase === 'menu')
  }
  private tell(s: StoryState, x: string): string { return this.t(x).replace('{ja}', s.roster[0]!.name).replace('{ty}', s.roster[1]?.name || s.roster[0]!.name) }
  private tone(q: Line): string { return q[2] || this.view.tone(q[1]) }

  // ---- A conversation that stops the world
  private talking(s: StoryState): void {
    const q = s.phase === 'talk' && s.talk && !s.talk.wait ? this.story.saga.lines(s, s.talk.key)?.[s.talk.i] : undefined, key = q ? `${s.talk!.key}.${s.talk!.i}` : ''
    if (key !== this.talkKey) {
      this.talkKey = key; const silent = q?.[1] === '…'; this.show(this.skip, !!q); this.show(this.talk, !!q && !silent)
      if (q && !silent) this.page(s, q)
    }
    if (q && s.talk) this.talk.classList.toggle('open', s.talk.age < 14 + q[1].length * 1.5 && (s.talk.age / 5 | 0) % 2 === 1)
  }
  private page(s: StoryState, q: Line): void {
    const teller = q[0] === 'opis', look = teller ? undefined : this.story.saga.look(s, q[0]), name = teller ? '' : q[0] === 'ty' ? s.roster[1]?.name ?? '' : look?.name ?? '', words = this.talk.querySelector<HTMLElement>('.words')!, mood = this.tone(q)
    this.talk.classList.toggle('teller', teller); this.talk.style.setProperty('--c', look?.col ?? '#dcb871'); this.faces(this.talk, teller ? null : q[0], mood)
    words.firstElementChild!.textContent = this.t(name); const said = words.lastElementChild as HTMLElement; said.textContent = this.tell(s, q[1])
    // Heavy words come after a breath: first the face, then the sentence.
    said.classList.remove('breath'); void said.offsetWidth; said.classList.toggle('breath', ['sad', 'fear', 'awe'].includes(mood))
  }
  private faces(root: HTMLElement, who: string | null, mood: string): void {
    const box = root.querySelector<HTMLElement>('.mug')!, [a, b] = box.children as unknown as [HTMLImageElement, HTMLImageElement], url = who ? this.view.head(who, mood, false) : ''
    box.hidden = !url; if (url) { a.src = url; b.src = this.view.head(who!, mood, true) }
  }
  private asking(s: StoryState): void {
    const m = s.phase === 'menu' ? s.menu : null, key = m ? `${m.title}|${m.at}|${m.items.map((q) => q[0]).join('|')}` : ''
    if (key === this.askKey) return
    this.askKey = key; this.show(this.ask, !!m)
    if (!m) return
    this.ask.firstElementChild!.textContent = this.t(m.title || '')
    this.ask.lastElementChild!.replaceChildren(...m.items.map((it, i) => { const b = node(i === m.at ? 'on' : '', esc(this.t(it[0])), 'button'); b.onclick = () => this.onAnswer(i); return b }))
    this.ask.querySelector('.on')?.scrollIntoView({ block: 'nearest' })
  }
  // ---- Words over the play
  private said(s: StoryState, busy: boolean): void {
    const q = busy ? null : s.saga.say, l = q ? this.story.saga.lines(s, q.k)?.[q.i] : undefined, key = l && l[1] ? `${q!.k}.${q!.i}` : ''
    if (key !== this.saying) {
      this.saying = key; this.show(this.bubble, !!key)
      if (l && key) {
        const teller = l[0] === 'opis'; this.who = teller ? '' : l[0]; this.by = q!.by; this.bubble.classList.toggle('teller', teller)
        this.bubble.firstElementChild!.textContent = this.tell(s, l[1]); this.faces(this.bubble, teller ? null : l[0], this.tone(l))
        this.bubble.classList.remove('pop'); void this.bubble.offsetWidth; this.bubble.classList.add('pop')
        this.size = [this.bubble.offsetWidth, this.bubble.offsetHeight, (this.bubble.lastElementChild as HTMLElement).offsetWidth * 0.62 + 8]
      }
    }
    if (l && q) this.bubble.classList.toggle('open', q.t < 16 + l[1].length * 1.5 && (q.t / 5 | 0) % 2 === 1)
  }
  private size: [number, number, number] = [0, 0, 0]

  // ---- Bars. The view belongs to the world, so they come only when there is something to lose.
  private vitals(s: StoryState, busy: boolean): void {
    const cam = this.view.lens.view.x, hurt = s.players.some((p) => s.roster[p.id] && p.hp < p.max - 1), fight = s.saga.on || hurt || s.players.some((p) => p.team === 1 && !p.meek && !p.dead && abs(p.x - cam) < 700)
    this.fade = max(0, min(1, this.fade + (fight && !busy && this.view.bars(s) ? 0.06 : -0.02))); this.css(this.own, 'opacity', this.fade.toFixed(2))
    if (this.rows.length !== s.roster.length) this.rows = this.seats(s)
    this.rows.forEach((r, i) => {
      const p = s.players.find((q) => q.id === s.roster[i]!.id), k = p && !p.dead ? max(0, p.hp / p.max) : 0, lag = this.lagAt[i] = max(k, (this.lagAt[i] ?? 1) - 0.006)
      this.css(r.hp, 'transform', `scaleX(${k.toFixed(3)})`); this.css(r.lag, 'transform', `scaleX(${lag.toFixed(3)})`); this.css(r.rage, 'transform', `scaleX(${((p?.rage ?? 0) / 100).toFixed(2)})`)
      r.root.classList.toggle('low', k < 0.25); r.root.classList.toggle('ready', (p?.rage ?? 0) >= 100)
      this.text(r.note, p?.dead && s.roster.length > 1 ? `${s.roster[i]!.name} ${T('backIn')} ${Math.ceil((Number(p.back) || 420) / 60)}` : s.roster.length > 1 ? s.roster[i]!.name : '')
    })
  }
  private seats(s: StoryState): StoryUi['rows'] {
    this.own.replaceChildren()
    return s.roster.map((_, i) => {
      const root = node('life' + (i ? ' r' : ''), '<div class="bar"><u></u><i></i></div><div class="bar thin fury"><i></i></div><span></span>'), q = <T extends HTMLElement>(x: string) => root.querySelector<T>(x)!
      root.style.setProperty('--c', this.view.colors[i]!); this.own.append(root); return { root, hp: q('.bar i'), lag: q('.bar u'), rage: q('.fury i'), note: q('span') }
    })
  }
  private rivals(s: StoryState, busy: boolean): void {
    const list = busy ? [] : s.players.filter((p) => p.boss && !p.dead && p.named).slice(0, 2), key = list.map((p) => p.id).join()
    if (key !== this.bossKey) { this.bossKey = key; this.foes.replaceChildren(); this.bosses = list.map((p) => this.rival(s, p)) }
    this.bosses.forEach((b) => {
      const p = list.find((q) => q.id === b.id)!
      this.css(b.hp, 'transform', `scaleX(${max(0, p.hp / p.max).toFixed(3)})`); this.css(b.poise, 'transform', `scaleX(${(p.broken ? p.broken / 210 : max(0, (p.poise ?? 0) / (p.poiseMax || 1))).toFixed(3)})`)
      b.name.parentElement!.classList.toggle('broken', !!p.broken); this.text(b.name, p.broken ? T('cracked') : this.t(this.story.saga.def(s, p).title ?? ''))
    })
  }
  private rival(s: StoryState, p: StoryBody): StoryUi['bosses'][number] {
    const d = this.story.saga.def(s, p), n = d.phases?.length || 1, root = node('rival', `<b></b><div class="bar"><i></i>${Array.from({ length: n - 1 }, (_, i) => `<s style="left:${100 * (i + 1) / n}%"></s>`).join('')}</div><div class="bar thin"><i></i></div>`), [hp, poise] = root.querySelectorAll<HTMLElement>('.bar i')
    root.style.setProperty('--c', d.col); (root.lastElementChild as HTMLElement).hidden = !p.poiseMax; this.foes.append(root); return { hp: hp!, poise: poise!, name: root.querySelector('b')!, id: p.id }
  }

  // ---- One instruction at a time
  private helps(s: StoryState, busy: boolean): void {
    const g = s.saga, p = s.players[0]!, free = s.phase === 'fight' && !busy, tale = this.story.saga.tales[s.world.at]!, tip = free && g.tip && !this.cardLife && g.time < g.tipAt ? this.t(tale.tips[g.tip] ?? '') : ''
    this.show(this.tip, !!tip); if (tip) { this.text(this.tip, tip); this.tip.classList.toggle('low', this.touch && !!g.say) }
    const q = free && !p.dead ? this.story.saga.useful(s, p) : null, word = q ? this.t(q.label) : ''
    this.useful = q ? p : null; this.show(this.badge, !!word); if (word) this.keyed(this.badge, 'J', word)
    const cue = free && g.cue && !(this.touch && tip) ? T(cues[g.cue] ?? 'scarf') : ''
    this.cueAt = cue ? p : null; this.show(this.cue, !!cue); if (cue) this.keyed(this.cue, g.cue === 'go' ? '' : 'E', cue)
    this.point(s, p, free); this.waited = g.still === 1 && s.phase === 'fight' && !busy ? this.waited + 1 : 0
    this.show(this.fast, this.waited > 90 && this.waited < 330); if (this.waited === 91) this.fast.title = T('faster')
  }
  private point(s: StoryState, p: StoryBody, free: boolean): void {
    const goal = s.saga.goal, still = free && goal !== null && goal !== undefined && abs(p.vx) < 0.5 && !s.saga.say && !s.saga.on
    this.quiet = still ? this.quiet + 1 : 0
    const on = still && this.quiet > (goal! < p.x ? 120 : 300) && abs(goal! - p.x) >= 200
    this.show(this.arrow, on); if (on) this.arrow.classList.toggle('left', goal! < p.x)
  }
  // ---- The name of a place settles over the view like the title of a chapter
  private landing(s: StoryState, busy: boolean): void {
    const c = s.saga.card
    if (c && c.at !== this.cardAt) { this.cardAt = c.at; this.land(this.t(c.a), c.b ? this.t(c.b) : '', 210) } else if (!c) this.cardAt = -1
    if (this.cardLife > 0 && !busy) this.cardLife--
    this.show(this.title, this.cardLife > 0 && !busy); this.title.classList.toggle('off', this.cardLife < 22)
  }
  private land(a: string, b: string, life: number): void { this.cardLife = life; this.title.firstElementChild!.textContent = a; this.title.lastElementChild!.textContent = b; this.title.style.setProperty('--n', String(max(1, a.length / 16))) }
  event(e: { t: string; k?: string }, s: StoryState): void {
    const c = this.story.saga.tales[s.world.at]
    if (e.t === 'place' && s.world.beat && c && s.world.beat !== c.first) this.land(this.t(c.name), this.news(s), 150)
    if (e.t === 'name') { const d = this.story.saga.def(s, { ...(e.k ? { kind: e.k } : {}) }); if (d?.title) this.land(this.t(d.title), d.sub ? this.t(d.sub) : '', 150) }
  }
  /** A side story that has just opened is mentioned once, under the name of the place. */
  private news(s: StoryState): string {
    const d = s.world.back ? undefined : this.story.saga.doors(s.world).find((q) => q.side && q.open && !q.done && !this.told.has(q.k))
    if (!d) return ''
    this.told.add(d.k); return `${T('news')}: ${this.t(d.name)}`
  }
  private dark(s: StoryState): void {
    const c = s.saga.veil, top = c?.again ? 40 : 30, k = s.phase === 'intro' ? min(1, s.wait / 40) : !c ? 0 : c.t < top ? c.t / (top * 0.8) : (top + 28 - c.t) / 26
    this.css(this.veil, 'opacity', max(0, min(1, k)).toFixed(2)); this.css(this.veil, 'background-color', c?.col ?? '#05060d')
    this.text(this.veil, c?.again && c.line && c.t > 14 && c.t < 56 ? this.t(c.line) : '')
  }

  // ---- Every frame: labels stay with whoever they belong to
  place(w: number, h: number): void {
    if (!this.bubble.hidden && this.who) this.hang(w, h)
    if (this.useful && !this.badge.hidden) this.pin(this.badge, this.useful, -1.35, 0, w, h)
    if (this.cueAt && !this.cue.hidden) this.pin(this.cue, this.cueAt, 0, 26, w, h)
  }
  private pin(e: HTMLElement, p: StoryBody, up: number, down: number, w: number, h: number): void {
    const q = this.view.shown?.players.find((o) => o.id === p.id) ?? p, [x, y] = this.view.spot(q.x, q.y + p.h * up + down)
    e.style.transform = `translate(${max(100, min(w - 100, x)).toFixed(1)}px,${max(70, min(h - 40, y)).toFixed(1)}px) translate(-50%,${down ? '0' : '-100%'})`
  }
  private hang(w: number, h: number): void {
    const at = this.view.mouth(this.who, this.by) ?? [-60, h * 0.42], [bw, bh, face] = this.size, room = this.touch && w > h ? w * 0.7 : w - 10, side = at[0] > room * 0.5 ? 1 : -1
    const x = max(bw / 2 + 10 + (side < 0 ? face : 0), min(room - bw / 2 - (side > 0 ? face : 0), at[0]))
    let y = max(bh + 16, min(h * 0.72, at[1] - 12)); if (abs(x - w / 2) < bw / 2 + 34 + face && y - bh < 60) y = bh + 64
    this.bubble.classList.toggle('left', side < 0); this.bubble.style.setProperty('--tail', `${max(18, min(bw - 18, at[0] - x + bw / 2)).toFixed(1)}px`)
    this.bubble.style.transform = `translate(${(x - bw / 2).toFixed(1)}px,${(y - bh).toFixed(1)}px)`
  }
}

/** The journal: the road so far, places to come back to and the few things worth keeping. */
export function journal(story: Story, s: StoryState, t: (x: string) => string, go: (to: { visit: string } | { rewind: string } | 'home') => void): HTMLElement {
  const w = s.world, saga = story.saga, doors = saga.doors(w), main = doors.filter((d) => !d.side), side = doors.filter((d) => d.side && d.open), root = node('journal')
  const road = node('road')
  for (const d of main) {
    const box = node('stop' + (d.done ? ' done' : '') + (d.here ? ' here' : '')), b = node('', `<i></i><span>${d.open ? esc(t(d.name)) : ''}</span>`, 'button') as HTMLButtonElement
    b.disabled = !d.open; if (!d.open) b.setAttribute('aria-hidden', 'true')
    b.onclick = () => go({ visit: d.k }); box.append(b); road.append(box)
    if (w.ends.length && d.done && !w.back) { const r = node('quiet', T('rewind'), 'button'); r.setAttribute('aria-label', `${t(d.name)}: ${T('rewind')}`); r.onclick = () => go({ rewind: d.k }); box.append(r) }
  }
  root.append(node('', T('road'), 'h3'), road)
  if (w.back) { const b = node('main', T('homeward'), 'button'); b.onclick = () => go('home'); root.prepend(b) }
  if (side.length) { const box = node('sides'); for (const d of side) { const b = node('quiet' + (d.done ? ' done' : '') + (d.here ? ' on' : ''), esc(t(d.name)), 'button'); b.onclick = () => go({ visit: d.k }); box.append(b) } root.append(node('', T('sides'), 'h3'), box) }
  const notes = Object.values(saga.tales).filter((c) => c.notes && (w.done.includes(c.id) || w.at === c.id || w.back?.at === c.id)).flatMap((c) => c.notes!(w)).filter((q): q is [string, string] => !!q)
  if (notes.length) root.append(node('notes', notes.map(([a, b]) => `<p><b>${esc(t(a))}.</b> ${esc(t(b))}</p>`).join('')))
  return root
}
