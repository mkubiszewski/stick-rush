/** A weight on a spring: lags behind what drives it, runs past it once and settles. One step is one tick. */
export class Spring {
  x = 0; v = 0
  private readonly k: number; private readonly c: number
  /** `pace` is how quickly it answers (radians a tick), `calm` 1 settles without running past. */
  constructor(pace: number, calm: number) { this.k = pace * pace; this.c = 2 * calm * pace }
  step(to = 0): number { this.v += (to - this.x) * this.k - this.v * this.c; return (this.x += this.v) }
  clear(): void { this.x = this.v = 0 }
}
/**
 * What is left of the old movement when a new one takes over: a distance and a speed, for each of `n` values.
 * The new clip starts at once, the difference dies out without ever jumping, and speed stays continuous as well.
 */
export class Rest {
  readonly x: Float32Array; readonly v: Float32Array
  constructor(n: number) { this.x = new Float32Array(n); this.v = new Float32Array(n) }
  /** One tick of critically damped decay, solved exactly, so a quick one is as stable as a slow one. */
  step(i: number, pace: number): number {
    const x = this.x[i]!, v = this.v[i]!, s = v + pace * x, e = Math.exp(-pace)
    this.v[i] = (v - pace * s) * e
    return (this.x[i] = (x + s) * e)
  }
  clear(): void { this.x.fill(0); this.v.fill(0) }
}
