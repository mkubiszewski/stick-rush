import type { Mixer } from '../audio/mixer'
import type { FxEvent } from '../sim/types'
import type { StoryState } from './types'

interface Tune { bpm: number; len: number; bar: number; stems: string[]; sea: number }
/** Sounds of the road: event of the story → recording, how loud, how rarely. The fight keeps the sounds it has everywhere. */
const world: Record<string, [name: string, gain: number, gap?: number]> = {
  plank: ['w-plank', 0.8, 0.09], creak: ['w-creak', 0.8, 0.3], splash: ['w-splash', 0.9, 0.12], catch: ['w-catch', 0.9], late: ['w-late', 0.7], offer: ['w-offer', 0.7, 0.4], took: ['w-took', 0.8], goose: ['w-goose', 0.75, 0.3], tea: ['w-tea', 0.8, 0.5],
  knock: ['w-knock', 0.8, 0.4], bellbig: ['w-bellbig', 0.9, 0.5], lampon: ['w-lampon', 0.8, 0.08], beat: ['w-beat', 0.6], tilt: ['w-tilt', 0.9, 0.5], rip: ['w-rip', 0.8, 0.1], wheel: ['w-wheel', 0.7, 0.2], foam: ['w-foam', 0.7, 0.3], gust: ['w-gust', 0.9, 0.7],
  crowd: ['w-crowd', 0.9, 0.8], coin: ['w-coin', 0.7, 0.05], snore: ['w-snore', 0.8, 0.9], whistle: ['w-whistle', 0.7, 0.4], stamp: ['w-stamp', 0.9, 0.08], door: ['w-door', 0.9, 0.3],
}
const extra = ['w-clap-few', 'w-clap-some', 'w-clap-many', 'w-sea'], KEPT = 3

export class StorySound {
  private tunes: Record<string, Tune> | null = null; private asked = false; private now = ''; private want = ''; private mood = -1; private quiet = false; private rate = 1; private readonly recent: string[] = []; private readonly loading = new Set<string>()
  constructor(private readonly mixer: Mixer) {}
  private async load(): Promise<void> {
    this.asked = true
    try { this.tunes = (await (await fetch('assets/audio/tales.json')).json()) as Record<string, Tune> } catch (e) { console.error('audio', e); return }
    await this.mixer.open([...Object.values(world).map((q) => q[0]), ...extra])
  }
  tick(s: StoryState): void {
    if (this.mixer.live && !this.asked) void this.load()
    if (!this.tunes || s.tick % 6) return
    const g = s.saga, id = this.tunes[g.tune] ? g.tune : 'tail', t = this.tunes[id]!, mood = Math.max(0, Math.min(2, g.mood | 0)), hush = !!g.hush || s.phase === 'lost'
    this.mixer.bed('w-sea', t.sea * 0.42 * (hush ? 0.6 : 1))
    if (hush !== this.quiet) { this.quiet = hush; if (hush) { this.mixer.stop(id === 'front' ? 0.02 : 0.18); this.now = '' } }
    if (hush) return
    if (this.now !== id) return this.enter(id, t, mood, s)
    if (mood !== this.mood) { this.mood = mood; this.mixer.layers(this.gains(t, mood)) }
    this.follow(t, s)
  }
  private gains(t: Tune, mood: number): number[] { return t.stems.map((n) => (n === 'base' ? 1 : n === 'work' ? (mood > 0 ? 1 : 0) : mood > 1 ? 1 : 0)) }
  private enter(id: string, t: Tune, mood: number, s: StoryState): void {
    this.want = id; const files = t.stems.map((n) => `tale-${id}-${n}`)
    if (this.loading.has(id)) return
    this.loading.add(id)
    void this.mixer.open(files).then((ok) => {
      this.loading.delete(id)
      if (!ok || this.want !== id || this.quiet) return
      this.now = id; this.mood = mood; const bpm = s.saga.bpm; this.rate = bpm ? Math.max(0.9, Math.min(1.1, bpm / t.bpm)) : 1
      this.mixer.loop('tale-' + id, files, t.len, this.gains(t, mood), bpm ? this.due(t, s) : 0, this.rate); this.keep(id)
    })
  }
  /** Where the recording has to be when the story itself counts the beats. */
  private due(t: Tune, s: StoryState): number { return s.saga.time * s.saga.bpm / 3600 * 60 / t.bpm % t.len }
  private follow(t: Tune, s: StoryState): void {
    if (!s.saga.bpm || s.tick % 60 || s.phase !== 'fight') return
    const beat = 60 / t.bpm, off = this.due(t, s) - this.mixer.heard(this.rate), miss = off - Math.round(off / beat) * beat
    if (Math.abs(miss) > 0.07) this.mixer.loop('tale-' + this.now, t.stems.map((n) => `tale-${this.now}-${n}`), t.len, this.gains(t, this.mood), this.due(t, s) + 0.06, this.rate)
  }
  /** Decoded music is heavy, so only the last few tunes stay in memory. */
  private keep(id: string): void {
    const r = this.recent, i = r.indexOf(id); if (i >= 0) r.splice(i, 1); r.push(id)
    while (r.length > KEPT) { const old = r.shift()!; this.mixer.forget(this.tunes![old]!.stems.map((n) => `tale-${old}-${n}`)) }
  }
  /** A sole on the road, `x` from the middle of the screen. */
  step(p: { id: number }, x: number, power: number): void { if (Math.abs(x) < 700) this.mixer.step(x, power * (p.id < 4 ? 0.9 : 0.45), 0.95) }
  /** Subtle per-character vocal timbre: a soft wood/string tick in dialogue cadence. */
  voice(who: string, mood: string, x = 0): void {
    const profile: Record<string, [number, OscillatorType]> = {
      ja: [350, 'triangle'], iga: [350, 'triangle'], ty: [310, 'triangle'], olek: [320, 'triangle'],
      pipa: [520, 'sine'], bronia: [215, 'sine'], dorota: [230, 'sine'], kluska: [262, 'triangle'],
      bec: [175, 'triangle'], rownia: [395, 'sine'], lina: [248, 'triangle'], zofia: [285, 'sine'],
      dyszel: [205, 'triangle'], wiesiek: [240, 'triangle'], hipolit: [300, 'sine'], marek: [270, 'sine'],
    }
    const [base, shape] = profile[who] ?? [290, 'sine']
    const shift = mood === 'sad' || mood === 'resign' ? 0.88 : mood === 'anger' || mood === 'proud' ? 1.09 : mood === 'ask' || mood === 'awe' ? 1.06 : 1
    this.mixer.blip(base * shift, x / 900, 0.055, shape)
  }
  event(e: FxEvent, s: StoryState, x: number): void {
    const pan = (e.x - x) / 900
    if (e.t === 'clap') { const n = e.n || 6; return this.mixer.play(n < 4 ? 'w-clap-few' : n < 12 ? 'w-clap-some' : 'w-clap-many', { pan: 0, gain: 0.8, gap: 0.5 }) }
    const q = world[e.t]
    if (q) this.mixer.play(q[0], { pan, gain: q[1], ...(q[2] ? { gap: q[2] } : {}) }); else this.mixer.event({ ...e, x: 640 + e.x - x }, s)
  }
  stop(): void { this.want = this.now = ''; this.mood = -1; this.quiet = false; this.mixer.stop(); this.mixer.bed('w-sea', 0) }
}
