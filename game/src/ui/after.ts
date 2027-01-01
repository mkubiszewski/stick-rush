import type { World } from '../story/types'

const { sin, cos, min, max, PI } = Math
const slow = (t: number): number => 0.88 + 0.12 * sin(t / 30)
const pulse = (n: number, at: number) => (t: number): number => (((t / n + at) % 1) < 0.06 ? 0.35 : 1)
const warm = (t: number): number => 1.15 + 0.1 * sin(t / 14)

/** Lamp schedule mirrored from saga-after.js so saved campaign flags light the same horizon in v2. */
const SLOTS: readonly [string | 0, (t: number) => number, number][] = [
  [0, slow, 0], ['kluska', pulse(330, 0.9), 0], [0, pulse(330, 0), 0], ['zofia', pulse(330, 0.96), 0],
  [0, slow, 0], ['lena', pulse(210, 0), 0], ['wit', pulse(210, 0), 0], [0, slow, 0],
  ['bec', warm, 0], ['tragarz', pulse(270, 0.4), 0], [0, slow, 0], ['hipolit', slow, 16],
  [0, slow, 0], ['sasiadka', pulse(390, 0.2), 0], [0, slow, 0],
]

/** True when a saved world is in the post-ending state and should paint the nocturnal horizon behind the home menu. */
export function isAfterWorld(w: World | null | undefined): w is World {
  return !!w && Array.isArray(w.ends) && w.ends.length > 0 && !w.beat && typeof w.last === 'string' && w.last.length > 0
}

/** Counts lit horizon lamps for a given set of world flags (7 fixed + up to 8 saved). */
export function litLampCount(f: Record<string, unknown> = {}): number {
  let n = 0
  for (const [k] of SLOTS) if (!k || f['los.' + k] === 1) n++
  return n
}

function daysSinceParted(): number {
  try {
    const raw = Number(JSON.parse(localStorage.getItem('brawl.parted') ?? '0'))
    return raw > 0 ? max(0, (Date.now() - raw) / 864e5) : 0
  } catch { return 0 }
}

/** Lightweight live post-ending backdrop behind the home menu: horizon lamps, distance over days, and tap/key hail reply. */
export class AfterSky {
  readonly node: HTMLCanvasElement
  calm = false
  onReply: () => void = () => undefined
  private readonly ctx: CanvasRenderingContext2D
  private flags: Record<string, unknown> = {}
  private raf = 0
  private ticks = 0
  private hailed = -1e9
  private replied = false
  private active = false

  constructor() {
    this.node = document.createElement('canvas')
    this.node.className = 'after-sky'
    this.ctx = this.node.getContext('2d')!
  }

  start(world: World, calm: boolean): void {
    this.flags = world.f ?? {}
    this.calm = calm
    this.active = true
    this.resize()
    if (!this.raf) this.raf = requestAnimationFrame(this.frame)
  }

  stop(): void {
    this.active = false
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0 }
    this.node.remove()
  }

  hail(): void {
    if (!this.active) return
    this.hailed = this.ticks
    this.replied = false
  }

  resize(): void {
    const dpr = min(devicePixelRatio || 1, 2)
    const w = max(1, Math.round(innerWidth * dpr)), h = max(1, Math.round(innerHeight * dpr))
    if (this.node.width !== w || this.node.height !== h) { this.node.width = w; this.node.height = h }
  }

  private readonly frame = (): void => {
    this.raf = 0
    if (!this.active) return
    this.ticks++
    this.draw()
    this.raf = requestAnimationFrame(this.frame)
  }

  private soft(x: number, y: number, rx: number, ry: number, col: string, alpha: number): void {
    if (alpha <= 0.005 || rx <= 0 || ry <= 0) return
    const g = this.ctx
    g.save()
    g.translate(x, y)
    g.scale(1, ry / rx)
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx)
    grad.addColorStop(0, col)
    grad.addColorStop(1, col + '00')
    g.globalAlpha = min(1, alpha)
    g.fillStyle = grad
    g.beginPath(); g.arc(0, 0, rx, 0, PI * 2); g.fill()
    g.restore()
  }

  private draw(): void {
    this.resize()
    const g = this.ctx, W = this.node.width, H = this.node.height, t = this.calm ? 0 : this.ticks
    const tall = H > W, u = H / 720, k = 0.55 + 0.45 / (1 + daysSinceParted() / 9)
    const hx = W * (tall ? 0.5 : 0.66), hy = H * (tall ? 0.34 : 0.62)

    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#050814')
    sky.addColorStop(0.58, '#0b1228')
    sky.addColorStop(0.76, '#151c32')
    sky.addColorStop(1, '#080c17')
    g.fillStyle = sky; g.fillRect(0, 0, W, H)

    // Water band & soft horizon glow
    const waterY = hy + 28 * u
    const sea = g.createLinearGradient(0, waterY, 0, H)
    sea.addColorStop(0, 'rgba(18,26,46,.78)')
    sea.addColorStop(1, 'rgba(5,7,14,.96)')
    g.fillStyle = sea; g.fillRect(0, waterY, W, H - waterY)

    // Low stars on the horizon
    SLOTS.forEach(([name, beat, low], i, all) => {
      if (name && this.flags['los.' + name] !== 1) return
      const d = i - all.length / 2
      const x = hx + d * W * 0.026 + sin(i * 7) * 7 * u
      const y = hy + (10 + sin(i * 3) * 6 + low * 0.5) * u
      const r = (name ? 5 : 3.6) * u * k * beat(t)
      this.soft(x, y, r * 3.4, r * 2.5, '#ffc46a', 0.58)
      this.soft(x, y, r * 0.85, r * 0.85, '#fff4d0', 1)
      this.soft(x, waterY + 22 * u, r * 1.4, 24 * u, '#ffc46a', 0.14)
    })

    // Local hail flash when the player taps/hails
    const sinceHail = this.ticks - this.hailed
    if (sinceHail >= 0 && sinceHail < 56) {
      const p = 1 - sinceHail / 56
      this.soft(W * 0.18, H * 0.78, (30 + sinceHail * 1.4) * u, (26 + sinceHail * 1.1) * u, '#ffd98a', p * 0.42)
    }

    // Distant answering lantern
    const age = this.ticks - this.hailed - 110, on = age > 0 && age < 420
    if (on && !this.replied) { this.replied = true; this.onReply() }
    const a = on && !this.calm ? -age * 0.17 : PI / 2
    const R = on ? 22 * u * k * min(1, age / 40, (420 - age) / 40) : 0
    const lx = hx + cos(a) * R, ly = hy - 18 * u + sin(a) * R
    this.soft(lx, ly, (on ? 48 : 28) * u * k, (on ? 42 : 22) * u * k, '#ff8a4a', on ? 0.85 : 0.56)
    this.soft(lx, ly, 5.2 * u * k, 5.2 * u * k, '#fff0d0', 1)
    this.soft(lx, waterY + 26 * u, (on ? 24 : 14) * u * k, 32 * u, '#ff9a5a', on ? 0.28 : 0.16)
  }
}
