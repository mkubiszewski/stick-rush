/** Quality changes affect only the canvas and optional particles. One sample spans 120 frames. */
export class Resolution {
  private good = 0
  private reduced = false

  target(dpr: number, width: number, height: number): number {
    const budget = Math.sqrt(2_500_000 / Math.max(1, width * height))
    return Math.min(dpr, 2, Math.max(1, Math.floor(budget * 4) / 4))
  }

  density(calm: boolean): number { return calm ? 0.35 : this.reduced ? 0.7 : 1 }

  sample(ms: number, current: number, ceiling: number): number {
    this.good = ms <= 17.5 ? this.good + 1 : 0
    if (current > ceiling) return ceiling
    if (ms > 19.5) {
      if (current > 1) return current > 1.6 ? 1.5 : current > 1.3 ? 1.25 : 1
      if (ms > 22) this.reduced = true
    }
    // Require ~10 seconds of headroom at 60 Hz. Restore particles before adding pixels.
    if (this.good < 5) return current
    this.good = 0
    if (this.reduced) { this.reduced = false; return current }
    return Math.min(ceiling, current + 0.25)
  }
}
