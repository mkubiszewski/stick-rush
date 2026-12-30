import { Btn } from '../sim/adapter'
import { icons } from '../ui/icons'
import { T, type Word } from '../ui/text'
import type { Plan } from '../store'
import type { Pads } from './pads'

const layout: [keyof typeof Btn, keyof typeof icons, Word][] = [['HIT', 'hit', 'hit'], ['HEAVY', 'heavy', 'heavy'], ['JUMP', 'jump', 'jump'], ['GUARD', 'guard', 'guardShort'], ['THROW', 'scarf', 'scarf'], ['FURY', 'fury', 'fury']]
const DEAD = 11, REACH = 50
/** A floating stick under the left thumb and an arc of buttons under the right. The nearest button answers a near miss. */
export class Touch {
  readonly node = document.createElement('div')
  buzz = true; plan: Plan = 'full'
  private readonly pads: Pads; private readonly knob: HTMLElement; private readonly buttons: { el: HTMLElement; bit: number }[] = []
  private origin: { id: number; x: number; y: number } | null = null; private stick = 0; private readonly held = new Map<number, number>(); private readonly from = new Map<number, number>()
  constructor(pads: Pads) {
    this.pads = pads; this.node.className = 'touch'; this.node.hidden = true
    this.node.innerHTML = `<div class="stick"><i class="knob" hidden></i></div><div class="acts">${layout.map(([b, icon]) => `<button type="button" class="act act-${b.toLowerCase()}" data-b="${b}">${icons[icon]}<span></span></button>`).join('')}</div>`
    this.knob = this.node.querySelector('.knob')!
    const zone = this.node.querySelector<HTMLElement>('.stick')!, acts = this.node.querySelector<HTMLElement>('.acts')!
    for (const el of acts.querySelectorAll<HTMLElement>('button')) this.buttons.push({ el, bit: Btn[el.dataset.b as keyof typeof Btn] })
    zone.addEventListener('pointerdown', (e) => { e.preventDefault(); zone.setPointerCapture(e.pointerId); this.origin = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.knob.hidden = false; this.tilt(e, zone) })
    zone.addEventListener('pointermove', (e) => this.tilt(e, zone))
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) zone.addEventListener(t, (e) => { if (this.origin?.id === e.pointerId) { this.origin = null; this.stick = 0; this.knob.hidden = true; this.sync() } })
    acts.addEventListener('pointerdown', (e) => { e.preventDefault(); acts.setPointerCapture(e.pointerId); this.from.set(e.pointerId, e.clientY); this.press(e) })
    // Rolling the thumb onto another button presses it without lifting.
    acts.addEventListener('pointermove', (e) => { if (!this.held.has(e.pointerId)) return; if (this.plan === 'simple') this.lift(e); else this.press(e, 0.44) })
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) acts.addEventListener(t, (e) => { this.held.delete(e.pointerId); this.sync() })
    this.label()
  }
  label(): void { layout.forEach(([, , w], i) => { const b = this.buttons[i]!.el; b.setAttribute('aria-label', T(w)); b.querySelector('span')!.textContent = T(w) }) }
  /** Four buttons: up on the stick jumps, and a blow drawn upwards is the heavy one. */
  arrange(plan: Plan): void { this.plan = plan; for (const p of ['simple', 'lefty']) this.node.classList.toggle(p, p === plan) }
  private lift(e: PointerEvent): void {
    if (this.held.get(e.pointerId) !== Btn.HIT || (this.from.get(e.pointerId) ?? 0) - e.clientY < 22) return
    this.held.set(e.pointerId, Btn.HEAVY); this.pads.touchTaps |= Btn.HEAVY; this.sync()
  }
  /** A quiet moment of the story shows only the buttons that do something there. */
  only(keys: readonly string[] | null, use = false, call = false): void {
    const sig = `${keys?.join() ?? ''}|${use}|${call}`
    if (sig === this.mark) return
    this.mark = sig
    for (const { el } of this.buttons) { const b = el.dataset.b!; el.style.visibility = keys && !keys.includes(b) ? 'hidden' : ''; if (b === 'HIT') { el.classList.toggle('use', use); el.querySelector('span')!.textContent = T(use ? 'use' : 'hit') } if (b === 'THROW') el.classList.toggle('call-me', call) }
  }
  private mark = ''; private lit = ''
  /** Lights the one button that comes next. */
  point(key: string): void { if (key === this.lit) return; this.lit = key; for (const { el } of this.buttons) el.classList.toggle('call-me', el.dataset.b === key) }
  private tilt(e: PointerEvent, zone: HTMLElement): void {
    const o = this.origin
    if (o?.id !== e.pointerId) return
    let dx = e.clientX - o.x, dy = e.clientY - o.y
    const d = Math.hypot(dx, dy)
    // The base follows a long drag, so turning back answers at once.
    if (d > REACH) { const k = 1 - REACH / d; o.x += dx * k; o.y += dy * k; dx -= dx * k; dy -= dy * k }
    const r = zone.getBoundingClientRect()
    this.knob.style.transform = `translate(${o.x - r.left}px,${o.y - r.top}px)`; this.knob.style.setProperty('--x', dx + 'px'); this.knob.style.setProperty('--y', dy + 'px')
    const side = Math.abs(dx) > DEAD && Math.abs(dx) > Math.abs(dy) * 0.45, tall = Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx) * 0.8
    this.stick = (side ? (dx > 0 ? Btn.RIGHT : Btn.LEFT) : 0) | (tall ? (dy > 0 ? Btn.DOWN : Btn.UP) : 0) | (this.plan === 'simple' && dy < -30 ? Btn.JUMP : 0)
    this.sync()
  }
  private press(e: PointerEvent, within = 9): void {
    let best: { el: HTMLElement; bit: number } | null = null, gap = 80
    for (const b of this.buttons) { if (b.el.style.visibility) continue; const r = b.el.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d - r.width / 2 < gap && d < r.width * within) { best = b; gap = d - r.width / 2 } }
    if (!best || this.held.get(e.pointerId) === best.bit) return
    this.held.set(e.pointerId, best.bit); this.pads.touchTaps |= best.bit
    if (this.buzz) navigator.vibrate?.(10)
    this.sync()
  }
  private sync(): void {
    let b = this.stick
    for (const h of this.held.values()) b |= h
    this.pads.touchBits = b
    for (const q of this.buttons) q.el.classList.toggle('on', !!(b & q.bit))
  }
  show(on: boolean): void { this.node.hidden = !on; if (!on) { this.held.clear(); this.origin = null; this.stick = 0; this.knob.hidden = true; this.sync() } }
}
