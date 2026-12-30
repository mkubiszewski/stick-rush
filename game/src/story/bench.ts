/** Opens any moment of the campaign without the menus: bench.html?at=ch1.lot&ticks=300. For looking and measuring only. */
import { Application, TextureSource } from 'pixi.js'
import '../ui/style.css'
import { loadAtlas } from '../view/atlas'
import { openStory } from './story'
import { StoryView } from './view'

const q = new URLSearchParams(location.search), [at = 'ch1', beat = ''] = (q.get('at') ?? 'ch1').split('.')
const app = new Application()
await Promise.all(['700 20px "Barlow Condensed"', '400 20px Marcellus'].flatMap((f) => ['a', 'ąż'].map((t) => document.fonts.load(f, t))))
TextureSource.defaultOptions.scaleMode = 'linear'
await app.init({ resizeTo: window, background: 0x11131c, antialias: true, preference: 'webgl', resolution: devicePixelRatio, autoDensity: true, autoStart: false })
document.body.append(app.canvas)
const view = new StoryView(app, await loadAtlas()); app.stage.addChild(view.node)
const story = openStory(view.page((x) => x, view.colors))
const s = story.begin({ players: q.has('two') ? [{ name: 'A' }, { name: 'B' }] : [{ name: 'A' }], world: { ...story.saga.fresh(), at, beat }, grade: 'normal', seed: +(q.get('seed') ?? 1) })
view.lens.screen = { w: innerWidth, h: innerHeight, touch: false, tall: innerHeight > innerWidth, pad: 0, padH: 0, left: false }
await view.open(story, s)
const step = (n: number, b = 0): void => { for (let i = 0; i < n; i++) { story.sim.step(s, { 0: { b }, 1: { b: 0 } }); view.tick(story.sim, s); view.bits.update(1) } }
const draw = (a = 1): void => { view.render(a, 1, s); app.render() }
const bench = { s, story, view, step, draw, cost(n: number) { const a: number[] = [], b: number[] = []; for (let i = 0; i < n; i++) { let t = performance.now(); step(1); a.push(performance.now() - t); t = performance.now(); view.render(0.5, 1, s); b.push(performance.now() - t) } const f = (v: number[]) => { v.sort((x, y) => x - y); return [v[n >> 1]!, v[Math.floor(n * 0.95)]!, v[n - 1]!].map((x) => +x.toFixed(2)) }; return { tick: f(a), render: f(b) } } }
Object.assign(window, { bench }); step(+(q.get('ticks') ?? 240)); draw(); document.body.dataset.ready = '1'
if (q.has('run')) app.ticker.add((t) => { step(1); view.render(1, t.deltaTime, s) }), app.ticker.start()
