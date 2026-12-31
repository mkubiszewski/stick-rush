/**
 * Keeps painted worlds, one loading step at a time. Everything goes through a single queue, so a world is never
 * thrown away while the same world is being loaded again, and a late picture cannot replace a newer one.
 */
export class Shelf<T> {
  private readonly held = new Map<string, T>(); private work: Promise<unknown> = Promise.resolve(); private wanted = ''
  private readonly load: (name: string) => Promise<T>; private readonly drop: (name: string, item: T) => Promise<unknown>
  constructor(load: (name: string) => Promise<T>, drop: (name: string, item: T) => Promise<unknown>) { this.load = load; this.drop = drop }
  /** A world the next match is waiting for: it stays, whatever the present one shows. */
  pin = ''
  /** What can be shown this very moment. */
  ready(name: string): T | null { return this.held.get(name) ?? null }
  get size(): number { return this.held.size }
  warm(name: string): Promise<T> {
    const job = this.work.then(async () => {
      const have = this.held.get(name)
      if (have) return have
      const item = await this.load(name); this.held.set(name, item); return item
    })
    this.work = job.catch(() => undefined)
    return job
  }
  /** Loads a world to be shown. Null when by then another one was asked for. */
  async want(name: string): Promise<T | null> { this.wanted = name; const item = await this.warm(name); return this.wanted === name ? item : null }
  /** Called once a world is on screen: all the others leave memory. */
  keep(name: string): void {
    this.wanted = name
    this.work = this.work.then(async () => {
      if (this.wanted !== name) return
      for (const [k, item] of [...this.held]) if (k !== name && k !== this.pin && this.wanted === name) { this.held.delete(k); await this.drop(k, item).catch(() => undefined) }
    })
  }
}
