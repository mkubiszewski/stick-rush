import { Btn } from '../sim/adapter'
import { icons } from '../ui/icons'
import { T, type Word } from '../ui/text'
import type { Plan } from '../store'
import type { Pads } from './pads'

const layout: [keyof typeof Btn, keyof typeof icons, Word][] = [['HIT', 'hit', 'hit'], ['HEAVY', 'heavy', 'heavy'], ['JUMP', 'jump', 'jump'], ['GUARD', 'guard', 'guardShort'], ['THROW', 'scarf', 'scarf'], ['FURY', 'fury', 'fury']]
const DEAD_ON = 10, DEAD_OFF = 7, TALL_ON = 23, TALL_OFF = 17, REACH = 46

interface ButtonSlot { el: HTMLElement; bit: number; cx: number; cy: number; rad: number; vis: boolean }

/** A floating stick under the left thumb and an ergonomic arc of buttons under the right. The nearest button answers a near miss. */
export class Touch {
  readonly node = document.createElement('div')
  buzz = true; plan: Plan = 'full'
  private readonly pads: Pads; private readonly knob: HTMLElement; private readonly zone: HTMLElement; private readonly buttons: ButtonSlot[] = []
  private origin: { id: number; x: number; y: number; left: number; top: number } | null = null
  private stick = 0; private readonly held = new Map<number, number>(); private readonly from = new Map<number, number>()
  private dirty = true; private furyEl: HTMLElement | null = null; private furyOn = false
  private mark = ''; private lit = ''

  constructor(pads: Pads) {
    this.pads = pads; this.node.className = 'touch'; this.node.hidden = true
    this.node.innerHTML = `<div class="stick"><i class="stick-hint" aria-hidden="true"></i><i class="knob" hidden><b class="pip-l"></b><b class="pip-r"></b><b class="pip-u"></b><b class="pip-d"></b></i></div><div class="acts">${layout.map(([b, icon]) => `<button type="button" class="act act-${b.toLowerCase()}" data-b="${b}">${icons[icon]}<span></span></button>`).join('')}</div>`
    this.knob = this.node.querySelector('.knob')!
    this.zone = this.node.querySelector<HTMLElement>('.stick')!
    const acts = this.node.querySelector<HTMLElement>('.acts')!
    for (const el of acts.querySelectorAll<HTMLElement>('button')) {
      const slot: ButtonSlot = { el, bit: Btn[el.dataset.b as keyof typeof Btn], cx: 0, cy: 0, rad: 0, vis: true }
      this.buttons.push(slot)
      if (el.dataset.b === 'FURY') this.furyEl = el
    }
    addEventListener('resize', () => this.reset(), { passive: true })
    addEventListener('blur', () => this.reset())
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.reset() })
    this.zone.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      if (this.origin) return
      this.zone.setPointerCapture(e.pointerId)
      const r = this.zone.getBoundingClientRect()
      this.origin = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top }
      this.knob.hidden = false; this.zone.classList.add('active')
      this.tilt(e)
    })
    this.zone.addEventListener('pointermove', (e) => this.tilt(e))
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) this.zone.addEventListener(t, (e) => {
      if (this.origin?.id !== e.pointerId) return
      this.origin = null; this.stick = 0; this.knob.hidden = true; this.zone.classList.remove('active')
      this.knob.classList.remove('d-l', 'd-r', 'd-u', 'd-d'); this.sync()
    })
    acts.addEventListener('pointerdown', (e) => {
      e.preventDefault(); acts.setPointerCapture(e.pointerId)
      this.measure(); this.press(e)
      if (this.held.has(e.pointerId)) this.from.set(e.pointerId, e.clientY)
    })
    // Rolling the thumb onto another button presses it without lifting (never misfires Fury).
    acts.addEventListener('pointermove', (e) => { if (!this.held.has(e.pointerId)) return; if (this.plan === 'simple') this.lift(e); else this.press(e, true) })
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) acts.addEventListener(t, (e) => { this.held.delete(e.pointerId); this.from.delete(e.pointerId); this.sync() })
    this.label()
  }
  label(): void { layout.forEach(([, , w], i) => { const b = this.buttons[i]!.el; b.setAttribute('aria-label', T(w)); b.querySelector('span')!.textContent = T(w) }) }
  /** Four buttons: up on the stick jumps, and a blow drawn upwards is the heavy one. */
  arrange(plan: Plan): void { if (plan !== this.plan) this.reset(); this.plan = plan; this.dirty = true; for (const p of ['simple', 'lefty']) this.node.classList.toggle(p, p === plan) }
  /** Invalidates cached hit areas when button scale changes. */
  scale(size: number): void { this.node.style.setProperty('--ts', String(size)); this.dirty = true }
  /** Illuminates the Fury seal in fired gold when the gauge is full. */
  fury(ready: boolean): void { if (ready === this.furyOn) return; this.furyOn = ready; this.furyEl?.classList.toggle('ready', ready) }

  private measure(): void {
    if (!this.dirty) return
    this.dirty = false
    for (const b of this.buttons) {
      if (b.el.style.visibility) { b.vis = false; b.rad = 0; continue }
      const r = b.el.getBoundingClientRect()
      b.vis = r.width > 0; b.cx = r.left + r.width * 0.5; b.cy = r.top + r.height * 0.5; b.rad = r.width * 0.5
    }
  }
  private lift(e: PointerEvent): void {
    if (this.held.get(e.pointerId) !== Btn.HIT || (this.from.get(e.pointerId) ?? 0) - e.clientY < 22) return
    this.held.set(e.pointerId, Btn.HEAVY); this.pads.touchTaps |= Btn.HEAVY; this.sync()
  }
  /** A quiet moment of the story shows only the buttons that do something there. */
  only(keys: readonly string[] | null, use = false, call = false): void {
    const sig = `${keys?.join() ?? '*'}|${use}|${call}`
    if (sig === this.mark) return
    this.mark = sig; this.dirty = true
    for (const { el } of this.buttons) { const b = el.dataset.b!; el.style.visibility = keys && !keys.includes(b) ? 'hidden' : ''; if (b === 'HIT') { el.classList.toggle('use', use); el.querySelector('span')!.textContent = T(use ? 'use' : 'hit') } if (b === 'THROW') el.classList.toggle('call-me', call) }
  }
  /** Lights the one button that comes next. */
  point(key: string): void { if (key === this.lit) return; this.lit = key; for (const { el } of this.buttons) el.classList.toggle('call-me', el.dataset.b === key) }
  private tilt(e: PointerEvent): void {
    const o = this.origin
    if (o?.id !== e.pointerId) return
    let dx = e.clientX - o.x, dy = e.clientY - o.y
    const d = Math.hypot(dx, dy)
    // The base follows a long drag, so turning back answers at once.
    if (d > REACH) { const k = 1 - REACH / d; o.x += dx * k; o.y += dy * k; dx -= dx * k; dy -= dy * k }
    this.knob.style.transform = `translate3d(${o.x - o.left}px,${o.y - o.top}px,0)`
    this.knob.style.setProperty('--x', `${dx.toFixed(1)}px`); this.knob.style.setProperty('--y', `${dy.toFixed(1)}px`)
    // Hysteresis prevents thumb tremor near the threshold from flickering input bits.
    const wasSide = !!(this.stick & (Btn.LEFT | Btn.RIGHT)), wasTall = !!(this.stick & (Btn.UP | Btn.DOWN))
    const ax = Math.abs(dx), ay = Math.abs(dy)
    const side = ax > (wasSide ? DEAD_OFF : DEAD_ON) && ax > ay * 0.42
    const tall = ay > (wasTall ? TALL_OFF : TALL_ON) && ay > ax * 0.78
    const next = (side ? (dx > 0 ? Btn.RIGHT : Btn.LEFT) : 0) | (tall ? (dy > 0 ? Btn.DOWN : Btn.UP) : 0) | (this.plan === 'simple' && dy < -28 ? Btn.JUMP : 0)
    if (next !== this.stick) {
      if ((next & Btn.JUMP) && !(this.stick & Btn.JUMP)) this.pads.touchTaps |= Btn.JUMP
      this.stick = next
      this.knob.classList.toggle('d-l', !!(next & Btn.LEFT))
      this.knob.classList.toggle('d-r', !!(next & Btn.RIGHT))
      this.knob.classList.toggle('d-u', !!(next & (Btn.UP | Btn.JUMP)))
      this.knob.classList.toggle('d-d', !!(next & Btn.DOWN))
      this.sync()
    }
  }
  private press(e: PointerEvent, rolling = false): void {
    let best: ButtonSlot | null = null, gap = 12
    for (let i = 0; i < this.buttons.length; i++) {
      const b = this.buttons[i]!
      if (!b.vis || !b.rad || (rolling && b.bit === Btn.FURY)) continue
      const d = Math.hypot(e.clientX - b.cx, e.clientY - b.cy), w = b.rad * 2
      if (d - b.rad < gap && (!rolling || d < w * 0.44)) { best = b; gap = d - b.rad }
    }
    if (!best || this.held.get(e.pointerId) === best.bit) return
    this.held.set(e.pointerId, best.bit); this.pads.touchTaps |= best.bit
    if (this.buzz) navigator.vibrate?.(best.bit === Btn.HEAVY || best.bit === Btn.FURY ? 14 : 9)
    this.sync()
  }
  private sync(): void {
    let b = this.stick
    for (const h of this.held.values()) b |= h
    this.pads.touchBits = b
    for (let i = 0; i < this.buttons.length; i++) { const q = this.buttons[i]!; q.el.classList.toggle('on', !!(b & q.bit)) }
  }
  private reset(): void {
    this.dirty = true
    this.held.clear(); this.from.clear(); this.origin = null; this.stick = 0
    this.knob.hidden = true; this.zone.classList.remove('active'); this.knob.classList.remove('d-l', 'd-r', 'd-u', 'd-d')
    this.pads.touchTaps = 0; this.sync()
  }
  show(on: boolean): void {
    if (this.node.hidden === !on) return
    this.node.hidden = !on; this.dirty = true
    if (!on) { this.reset(); this.fury(false) }
  }
}
