import type { FxEvent, SimState } from '../sim/types'

/**
 * Web Audio directly: every sound is a recorded sample from our own render, so there is no need for a library
 * between the game and the clock. Music is a set of equally long stems started on the same sample;
 * the fight only turns their gains, so layers enter in time whatever happens.
 */
const stems = ['pulse', 'drive', 'lead', 'danger'] as const
const sets: Record<string, number> = { 'hit-light': 3, 'hit-mid': 3, 'hit-heavy': 3, 'swing-light': 3, 'swing-heavy': 3, step: 3 }
const singles = ['land', 'jump', 'dash', 'block', 'parry', 'scarf-throw', 'scarf-catch', 'scarf-whirl', 'ring', 'break-paper', 'break-wood', 'creak', 'slam', 'ko', 'boom', 'spring', 'fury', 'shot', 'ui-move', 'ui-ok', 'round', 'victory']
const heavy = new Set(['hook', 'spin', 'axe', 'launch', 'back', 'upper', 'sweep', 'drop', 'hammer', 'katana', 'throw', 'grab'])
interface Meta { bpm: number; pre: number; fight: number; menu: number }
interface Play { gain?: number; pan?: number; rate?: number; gap?: number }

export class Mixer {
  private ctx: AudioContext | null = null
  private master!: GainNode; private fx!: GainNode; private music!: GainNode; private duck!: GainNode
  private readonly buffers = new Map<string, AudioBuffer>(); private readonly last = new Map<string, number>(); private readonly turn = new Map<string, number>()
  private meta: Meta | null = null; private song: { name: string; nodes: AudioBufferSourceNode[]; gains: GainNode[]; out: GainNode } | null = null
  private want: 'fight' | 'menu' | '' = ''; private volumes = { music: 0.7, fx: 0.9 }; private voices = 0
  private loading: Promise<void> | null = null

  /** Browsers allow sound only after a gesture, so everything starts here. Safe to call on every gesture. */
  unlock(): void {
    if (!this.ctx) {
      const ctx = this.ctx = new AudioContext({ latencyHint: 'interactive' })
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -9; limit.ratio.value = 8; limit.attack.value = 0.002; limit.release.value = 0.12
      this.master = ctx.createGain(); this.fx = ctx.createGain(); this.music = ctx.createGain(); this.duck = ctx.createGain()
      this.fx.connect(this.master); this.music.connect(this.duck); this.duck.connect(this.master); this.master.connect(limit); limit.connect(ctx.destination)
      this.setVolume(this.volumes.music, this.volumes.fx)
      this.loading = this.load(ctx)
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined)
  }
  pause(on: boolean): void { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()).catch(() => undefined) }
  setVolume(music: number, fx: number): void {
    this.volumes = { music, fx }
    if (this.ctx) { this.music.gain.setTargetAtTime(music * music * 1.5, this.ctx.currentTime, 0.05); this.fx.gain.setTargetAtTime(fx * fx, this.ctx.currentTime, 0.02) }
  }
  private async get(ctx: AudioContext, name: string): Promise<void> {
    const r = await fetch(`assets/audio/${name}.mp3`)
    if (!r.ok) throw new Error(`audio ${name}: ${r.status}`)
    this.buffers.set(name, await ctx.decodeAudioData(await r.arrayBuffer()))
  }
  private async load(ctx: AudioContext): Promise<void> {
    try {
      this.meta = (await (await fetch('assets/audio/music.json')).json()) as Meta
      const names = [...singles, ...Object.entries(sets).flatMap(([n, k]) => Array.from({ length: k }, (_, i) => `${n}-${i}`))]
      const menu = this.get(ctx, 'menu').then(() => this.begin())
      await Promise.all(names.map((n) => this.get(ctx, n))); await menu
      await Promise.all(stems.map((n) => this.get(ctx, 'fight-' + n))); this.begin()
    } catch (e) { console.error('audio', e) }
  }
  get ready(): Promise<void> { return this.loading ?? Promise.resolve() }

  // ---------------------------------------------------------------- effects
  play(name: string, o: Play = {}): void {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime
    if (now - (this.last.get(name) ?? -1) < (o.gap ?? 0.035) || this.voices > 26) return
    this.last.set(name, now)
    let key = name
    if (sets[name]) { const k = ((this.turn.get(name) ?? 0) + 1 + (Math.random() * (sets[name]! - 1) | 0)) % sets[name]!; this.turn.set(name, k); key = `${name}-${k}` }
    const b = this.buffers.get(key)
    if (!b) return
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner()
    s.buffer = b; s.playbackRate.value = (o.rate ?? 1) * (0.97 + Math.random() * 0.06); g.gain.value = o.gain ?? 1; p.pan.value = Math.max(-0.7, Math.min(0.7, o.pan ?? 0))
    s.connect(g); g.connect(p); p.connect(this.fx); this.voices++
    s.onended = () => { this.voices--; p.disconnect() }
    s.start()
  }
  /** A tiny, soft wood-or-string speech tick for dialogue cadence. Respects FX volume and voice cap. */
  blip(freq: number, pan = 0, gain = 0.08, shape: OscillatorType = 'triangle'): void {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running' || this.voices > 22) return
    const now = ctx.currentTime
    if (now - (this.last.get('blip') ?? -1) < 0.068) return
    this.last.set('blip', now)
    const osc = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner()
    osc.type = shape; osc.frequency.setValueAtTime(freq * (0.96 + Math.random() * 0.08), now)
    osc.frequency.exponentialRampToValueAtTime(freq * 0.84, now + 0.042)
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(gain, now + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048)
    p.pan.value = Math.max(-0.55, Math.min(0.55, pan))
    osc.connect(g); g.connect(p); p.connect(this.fx); this.voices++
    osc.onended = () => { this.voices--; p.disconnect() }
    osc.start(now); osc.stop(now + 0.052)
  }
  /** A sole meets the ground. A shuffle in the guard is a breath, a stride at full speed a clear beat. */
  step(x: number, power: number, rate = 1): void { this.play('step', { gain: 0.52 * power ** 1.7, pan: x / 900, rate }) }
  swing(k: string, x: number): void { this.play(k === 'scarf' ? 'scarf-throw' : heavy.has(k) ? 'swing-heavy' : 'swing-light', { gain: k === 'scarf' ? 1 : 0.7, pan: x / 900 }) }
  /** A great blow clears the room for a moment. */
  dip(depth: number, seconds: number): void {
    if (!this.ctx) return
    const g = this.duck.gain, t = this.ctx.currentTime
    g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, 0.012); g.setTargetAtTime(1, t + seconds, 0.35)
  }

  // ---------------------------------------------------------------- music
  start(name: 'fight' | 'menu' | ''): void { if (this.want !== name) { this.want = name; this.begin() } }
  private begin(): void {
    const m = this.meta, name = this.want
    if (!this.ctx || !m || this.song?.name === name) return
    if (name === '') { if (!this.song?.name.startsWith('tale-')) this.stop(); return }
    const files = name === 'fight' ? stems.map((s) => 'fight-' + s) : ['menu']
    if (files.every((f) => this.buffers.has(f))) this.loop(name, files, name === 'fight' ? m.fight : m.menu, files.map((_, i) => (i === 0 ? 1 : 0)))
  }
  /** Lets the current music go. A sudden end is for moments when the story holds its breath. */
  stop(fade = 0.25): void {
    const old = this.song, ctx = this.ctx
    if (!old || !ctx) return
    old.out.gain.cancelScheduledValues(ctx.currentTime); old.out.gain.setTargetAtTime(0, ctx.currentTime, fade); for (const n of old.nodes) n.stop(ctx.currentTime + fade * 6 + 0.05)
    this.song = null
  }
  /** Equally long layers, started on one sample. `from` is where in the loop to begin, in seconds of the recording. */
  loop(name: string, files: string[], len: number, gains: number[], from = 0, rate = 1): void {
    const ctx = this.ctx, pre = this.meta?.pre ?? 0.25
    if (!ctx) return
    this.stop()
    const out = ctx.createGain(), at = ctx.currentTime + 0.06, taps: GainNode[] = []
    out.connect(this.music)
    const nodes = files.map((f, i) => {
      const s = ctx.createBufferSource(), g = ctx.createGain()
      s.buffer = this.buffers.get(f)!; s.loop = true; s.loopStart = pre; s.loopEnd = pre + len; s.playbackRate.value = rate; g.gain.value = gains[i] ?? 0
      s.connect(g); g.connect(out); s.start(at, pre + from % len); taps.push(g); return s
    })
    nodes[0]!.onended = () => out.disconnect()
    this.song = { name, nodes, gains: taps, out }; this.began = { at, from, len }
  }
  /** What is heard, for a film of a replay. */
  stream(): MediaStream | null { const c = this.ctx; if (!c) return null; const d = c.createMediaStreamDestination(); this.master.connect(d); setTimeout(() => this.master.disconnect(d), 20000); return d.stream }
  private began = { at: 0, from: 0, len: 1 }
  get playing(): string { return this.song?.name ?? '' }
  get live(): boolean { return this.ctx?.state === 'running' && !!this.meta }
  /** Turns the layers of the current loop. */
  layers(gains: number[]): void { const t = this.ctx?.currentTime ?? 0; this.song?.gains.forEach((n, i) => { const to = gains[i] ?? 0; n.gain.setTargetAtTime(to, t, to > n.gain.value ? 0.35 : 0.9) }) }
  /** Where in the loop the ear is, in seconds of the recording, while it runs at its own speed. */
  heard(rate: number): number { const c = this.ctx; if (!c || !this.song) return 0; const b = this.began; return (((c.currentTime - (c.outputLatency || 0) - b.at) * rate + b.from) % b.len + b.len) % b.len }
  /** Extra recordings, fetched when a part of the game first needs them. */
  async open(names: readonly string[]): Promise<boolean> {
    const ctx = this.ctx; if (!ctx) return false
    const got = await Promise.allSettled(names.filter((n) => !this.buffers.has(n)).map((n) => this.get(ctx, n)))
    for (const r of got) if (r.status === 'rejected') console.error('audio', r.reason)
    return names.every((n) => this.buffers.has(n))
  }
  forget(names: readonly string[]): void { for (const n of names) this.buffers.delete(n) }
  private bedding: { node: AudioBufferSourceNode; gain: GainNode } | null = null
  /** A quiet bed under everything: water below the road. */
  bed(name: string, level: number): void {
    const ctx = this.ctx, b = this.buffers.get(name)
    if (!ctx || !b) return
    if (!this.bedding) { if (!level) return; const node = ctx.createBufferSource(), gain = ctx.createGain(), pre = this.meta?.pre ?? 0.25; node.buffer = b; node.loop = true; node.loopStart = pre; node.loopEnd = b.duration - pre; gain.gain.value = 0; node.connect(gain); gain.connect(this.fx); node.start(0, pre); this.bedding = { node, gain } }
    this.bedding.gain.gain.setTargetAtTime(level, ctx.currentTime, level ? 1.2 : 0.3)
  }
  /** Called once per tick; decides which layers the moment deserves. */
  mood(s: SimState): void {
    const g = this.song
    if (!g || g.name !== 'fight' || !this.ctx || s.tick % 15) return
    const alive = s.players.filter((p) => !p.dead), low = Math.min(1, ...alive.map((p) => p.hp / p.max)), fight = s.phase === 'fight'
    const close = s.roster.some((r) => r.wins >= s.goal - 1), heat = Math.max(0, ...alive.map((p) => p.rage)) / 100
    const lead = fight && (s.time > 420 || low < 0.62 || heat > 0.6), danger = fight && (low < 0.26 || (close && low < 0.45))
    const to = [s.phase === 'end' ? 0.25 : 1, fight || s.round > 1 ? 1.25 : 0.35, lead ? (danger ? 1 : 0.85) : 0, danger ? 1 : 0]
    g.gains.forEach((n, i) => n.gain.setTargetAtTime(to[i]!, this.ctx!.currentTime, to[i]! > n.gain.value ? 0.4 : 1.1))
  }

  // ---------------------------------------------------------------- the rules → sound
  event(e: FxEvent, s: SimState): void {
    const pan = (e.x - 640) / 900, n = e.n ?? 5
    const p = (name: string, o: Play = {}) => this.play(name, { pan, ...o })
    switch (e.t) {
      case 'hit':
        if (n >= 11 || e.big) { p('hit-heavy', { gain: Math.min(1, 0.62 + n / 60) }); this.dip(0.55, 0.12) } else if (n >= 7) p('hit-mid', { gain: 0.8 }); else p('hit-light', { gain: 0.72 })
        break
      case 'jump': p('jump', { rate: e.n === 2 ? 1.22 : 1 }); break
      case 'land': p('land', { gain: 0.7 }); break
      case 'dash': case 'slip': case 'skip': case 'vault': case 'rush': case 'chase': p('dash', { gain: 0.8 }); break
      case 'block': p('block'); break
      case 'parry': case 'counter': case 'save': p('parry'); this.dip(0.4, 0.3); break
      case 'clash': case 'knot': p('parry', { rate: 0.8 }); p('hit-heavy', { gain: 0.8 }); break
      case 'whirl': case 'loop': p('scarf-whirl'); break
      case 'whip': case 'grip': case 'snag': case 'reel': p('scarf-catch', { gain: 0.9 }); break
      case 'fling': case 'letgo': case 'free': case 'lash': p('scarf-throw', { rate: 0.86 }); break
      case 'hook': p('ring', { gain: 0.8 }); break
      case 'slam': case 'bound': case 'crush': p('slam', { gain: e.t === 'bound' ? 0.7 : 1 }); this.dip(0.45, 0.2); break
      case 'fall': case 'thud': case 'bowl': p('hit-mid', { rate: 0.8, gain: 0.8 }); break
      case 'splat': p('slam', { rate: 1.18, gain: 0.85 }); break
      case 'boom': case 'burst': p('boom', { gain: 0.9 }); break
      case 'shot': p('shot', { rate: e.k === 'rocket' || e.k === 'shotgun' ? 0.7 : 1, gain: 0.7 }); break
      case 'spring': p('spring'); break
      case 'fury': case 'comeback': case 'revive': p('fury'); this.dip(0.35, 0.5); break
      case 'ko': case 'finish': case 'goal': p('ko', { pan: 0 }); this.dip(0.12, 1.1); break
      case 'go': p('round', { pan: 0, gain: 0.8 }); break
      case 'break': p('break-paper', { rate: 1.3 }); break
      case 'tech': p('step', { rate: 0.9 }); p('jump'); break
      case 'spark': case 'ping': case 'grind': p('shot', { rate: 1.5, gain: 0.25, gap: 0.09 }); break
      case 'pick': case 'crown': p('ui-ok', { rate: 1.3 }); break
    }
    void s
  }
}
