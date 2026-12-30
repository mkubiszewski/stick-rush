import { Btn } from '../sim/adapter'
import type { PadInput } from '../sim/types'

const { LEFT, RIGHT, UP, DOWN, JUMP, HIT, GUARD, THROW, TAUNT, HEAVY, FURY } = Btn
export type Device = 'me' | 'kb1' | 'kb2' | 'pad0' | 'pad1' | 'pad2' | 'pad3'
type Keys = Record<string, number>
/** The same layout as the first release, so nobody has to learn it again. */
const right: Keys = { ArrowLeft: LEFT, ArrowRight: RIGHT, ArrowDown: DOWN, ArrowUp: JUMP, KeyK: HIT, KeyL: HEAVY, Semicolon: GUARD, KeyO: THROW, KeyI: TAUNT, KeyM: FURY, Numpad1: HIT, Numpad2: HEAVY, Numpad3: GUARD, Numpad5: THROW, Numpad0: TAUNT, Numpad4: FURY }
const left: Keys = { KeyA: LEFT, KeyD: RIGHT, KeyS: DOWN, KeyW: JUMP, Space: JUMP, KeyF: HIT, KeyG: HEAVY, KeyH: GUARD, KeyR: THROW, KeyT: TAUNT, KeyV: FURY }
const both: Keys = { KeyA: LEFT, KeyD: RIGHT, KeyS: DOWN, KeyW: JUMP, Space: JUMP, ArrowLeft: LEFT, ArrowRight: RIGHT, ArrowDown: DOWN, ArrowUp: JUMP, KeyJ: HIT, KeyK: HEAVY, KeyL: GUARD, ShiftLeft: GUARD, KeyE: THROW, KeyH: THROW, KeyT: TAUNT, KeyU: FURY }

/**
 * Collects devices between ticks. A press shorter than a tick is remembered until the next `read`,
 * so nothing is lost whatever the refresh rate of the screen.
 */
export class Pads {
  playing = false
  touchBits = 0; touchTaps = 0
  private readonly down = new Set<string>(); private readonly tapped = new Set<string>(); private readonly padWas = new Map<number, number>()
  onPause: () => void = () => undefined
  constructor(target: Window) {
    target.addEventListener('keydown', (e) => {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target as HTMLElement | null)?.tagName ?? '') || e.ctrlKey || e.metaKey || e.altKey) return
      if (this.playing && (e.code === 'Escape' || e.code === 'KeyP')) { if (!e.repeat) this.onPause(); return }
      if (this.playing && (left[e.code] || right[e.code] || both[e.code])) e.preventDefault()
      if (!e.repeat) this.tapped.add(e.code)
      this.down.add(e.code)
    })
    target.addEventListener('keyup', (e) => this.down.delete(e.code))
    target.addEventListener('blur', () => this.clear())
  }
  clear(): void { this.down.clear(); this.tapped.clear(); this.touchBits = this.touchTaps = 0 }
  /** Call once after all seats have been read for a tick. */
  settle(): void { this.tapped.clear(); this.touchTaps = 0 }
  private keys(map: Keys): number { let b = 0; for (const k of this.down) b |= map[k] ?? 0; for (const k of this.tapped) b |= map[k] ?? 0; return b }
  private pad(i: number): PadInput {
    const p = navigator.getGamepads?.()[i]
    if (!p) return { b: 0, a: null }
    const [x = 0, y = 0, rx = 0, ry = 0] = p.axes, on = (n: number) => !!p.buttons[n]?.pressed
    let b = 0
    if (x < -0.35 || on(14)) b |= LEFT
    if (x > 0.35 || on(15)) b |= RIGHT
    if (y < -0.6 || on(12)) b |= UP
    if (y > 0.6 || on(13)) b |= DOWN
    if (on(0)) b |= JUMP
    if (on(2) || on(7)) b |= HIT
    if (on(3)) b |= HEAVY
    if (on(5) || on(10) || on(11)) b |= THROW
    if (on(1) || on(6)) b |= GUARD
    if (on(4)) b |= FURY
    if (on(8)) b |= TAUNT
    const start = on(9) ? 1 : 0
    if (start && !this.padWas.get(i) && this.playing) this.onPause()
    this.padWas.set(i, start)
    return { b, a: Math.hypot(rx, ry) > 0.45 ? Math.round(Math.atan2(ry, rx) * 100) / 100 : null }
  }
  read(d: Device, taken: readonly Device[] = []): PadInput {
    if (d === 'kb1') return { b: this.keys(left), a: null }
    if (d === 'kb2') return { b: this.keys(right), a: null }
    if (d !== 'me') return this.pad(Number(d[3]))
    const g = taken.includes('pad0') ? { b: 0, a: null } : this.pad(0)
    return { b: this.keys(both) | this.touchBits | this.touchTaps | g.b, a: g.a ?? null }
  }
  connected(): number[] { return typeof navigator.getGamepads === 'function' ? [...navigator.getGamepads()].flatMap((p) => (p ? [p.index] : [])) : [] }
  rumble(d: Device, power: number): void {
    const i = d === 'me' ? 0 : d.startsWith('pad') ? Number(d[3]) : -1
    void navigator.getGamepads?.()[i]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 80 + power * 110, strongMagnitude: power, weakMagnitude: power }).catch(() => undefined)
  }
}
