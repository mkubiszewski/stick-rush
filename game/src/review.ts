/** Motion alone: every clip as a contact sheet of drawn frames, or playing at any speed, with no effects. */
import { Application, Graphics, Text } from 'pixi.js'
import { fighterIds, loadFighter } from './anim/assets'
import { clips, type ClipName } from './anim/clips'
import { Cloth } from './anim/cloth'
import { Figure } from './anim/figure'
import { type Clip, N, sample } from './anim/pose'
import { STRIDE } from './anim/animator'

const q = new URLSearchParams(location.search)
const app = new Application()
await app.init({ width: innerWidth, height: innerHeight, background: 0x9aa4b2, antialias: true, preference: 'webgl', resolution: devicePixelRatio, autoDensity: true })
document.body.append(app.canvas)
const names = Object.keys(clips) as ClipName[]
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const pick = $<HTMLSelectElement>('clip'), whoBox = $<HTMLSelectElement>('who'), speed = $<HTMLInputElement>('speed')
for (const n of names) pick.add(new Option(n)); for (const n of fighterIds) whoBox.add(new Option(n))
const who = q.get('who') ?? 'scarf'
const { texture, sheet } = await loadFighter(who)
const pose = new Float32Array(N)

function show(name: ClipName, t: number, x: number, y: number, k: number, f = 1, hang = -1): Figure {
  const fig = new Figure(texture, sheet)
  const cl = { scarf: new Cloth(58, 12, 0.3), sash: new Cloth(15, 5), ...(who === 'scarf' ? { tail: new Cloth(27, 8), band: new Cloth(14, 5) } : {}) }
  const a = { x: 0, y: 0 }, m = sample(clips[name] as Clip, t, pose)
  fig.skeleton.solve(pose, fig.wide)
  fig.begin(x, y, f, k)
  for (const [n, c] of Object.entries(cl) as ['scarf' | 'tail' | 'sash' | 'band', Cloth][]) {
    fig.anchor(n, a)
    // Cloth is simulated in world units and drawn here at the sheet's zoom.
    c.reset(0, 0, -f); for (let i = 0; i < 70; i++) c.step(0, 0, hang * f, 0.25, n === 'sash' ? 0 : -0.12 * f, 1e9)
    c.blend(1); for (let i = 0; i < c.n; i++) { c.x[i] = a.x + c.x[i]! * k; c.y[i] = a.y + c.y[i]! * k }
  }
  fig.draw(m.mood, m.a, m.b, cl, 0); fig.end()
  return fig
}
const set = q.get('set')
if (set) {
  // Contact sheets: one row a clip, evenly spaced drawings.
  const rows = set.split(',') as ClipName[], cols = Number(q.get('cols') ?? 8), k = Number(q.get('k') ?? 1.35), w = innerWidth / cols, h = Number(q.get('h') ?? 150)
  rows.forEach((name, r) => {
    const c = clips[name] as Clip, y = 40 + h * r + h * 0.86
    app.stage.addChild(new Graphics().rect(0, y, innerWidth, 1.5).fill(0x39404c))
    const label = new Text({ text: name, style: { fontSize: 13, fill: 0x111111 } }); label.position.set(4, y - h * 0.86); app.stage.addChild(label)
    for (let i = 0; i < cols; i++) app.stage.addChild(show(name, c.loop ? c.end * i / cols : c.end * i / (cols - 1), w * (i + 0.5), y, k).mesh)
  })
} else {
  pick.value = q.get('clip') ?? 'run'
  let t = 0, fig: Figure | null = null
  const ground = new Graphics(); app.stage.addChild(ground)
  app.ticker.add((tk) => {
    const c = clips[pick.value as ClipName] as Clip, step = tk.deltaTime * Number(speed.value)
    t += c.end <= 3 ? step / (pick.value === 'run' || pick.value === 'walk' ? STRIDE / 5.35 : 12) : step
    if (!c.loop && t > c.end * 1.3) t = 0
    const x = innerWidth / 2, y = innerHeight * 0.8, k = innerHeight / 130
    fig?.mesh.destroy(true); fig = show(pick.value as ClipName, t, x, y, k); app.stage.addChild(fig.mesh)
    ground.clear().rect(0, y, innerWidth, 2).fill(0x39404c)
    for (let i = -2; i < 14; i++) ground.rect(((i * 60 - t * STRIDE) % 840 + 840) % 840 * k - 100, y, 3, 9).fill(0x39404c)
    $('info').textContent = `${pick.value} ${t.toFixed(2)} / ${c.end}`
  })
}
document.body.dataset.ready = '1'
