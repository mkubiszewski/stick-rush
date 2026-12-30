import { LATEST } from '../sim/adapter'
import type { MatchOptions } from '../sim/types'
import type { Transport } from './transport'

/** Both ends must run the same rules on the same inputs, so everything that could differ is agreed first. */
export const PROTOCOL = 1
export interface Card { name: string; fighter: number }
interface Hello { k: 'hello'; p: number; v: number; me: Card }
interface Start { k: 'start'; o: MatchOptions }
interface Ready { k: 'ready' }
const clean = (c: Partial<Card> | undefined): Card => ({ name: String(c?.name ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 12), fighter: Number.isInteger(c?.fighter) && c!.fighter! >= 0 && c!.fighter! < 6 ? c!.fighter! : 0 })
/** The channel may lose packets, so each side repeats itself until the next step proves it was heard. */
export function agree(link: Transport, seat: 0 | 1, me: Card, arena: number): Promise<MatchOptions> {
  return new Promise((ok, fail) => {
    let offer: Start | null = null, sent: object = { k: 'hello', p: PROTOCOL, v: LATEST, me } satisfies Hello
    const say = () => link.send(JSON.stringify(sent)), timer = setInterval(say, 200), limit = setTimeout(() => stop(() => fail(new Error('timeout'))), 12000)
    const stop = (then: () => void) => { clearInterval(timer); clearTimeout(limit); then() }
    link.onClose = () => stop(() => fail(new Error('lost')))
    link.onMessage = (d) => {
      // The peer already plays: its first input packet also says it is ready.
      if (typeof d !== 'string') { if (offer && seat === 0) stop(() => ok(offer!.o)); return }
      let m: Hello | Start | Ready
      try { m = JSON.parse(d) as Hello | Start | Ready } catch { return }
      if (m.k === 'hello') {
        if (m.p !== PROTOCOL || m.v !== LATEST) return stop(() => fail(new Error('version')))
        if (seat === 0 && !offer) { offer = { k: 'start', o: { roster: [me, clean(m.me)], mode: 'duel', goal: 3, arena, seed: crypto.getRandomValues(new Uint32Array(1))[0]! } }; sent = offer; say() }
      } else if (m.k === 'start' && seat === 1) {
        const o = m.o, r = Array.isArray(o?.roster) ? o.roster.slice(0, 2).map((q) => clean(q as Card)) : []
        if (r.length !== 2) return stop(() => fail(new Error('version')))
        link.send('{"k":"ready"}'); link.send('{"k":"ready"}')
        stop(() => ok({ roster: r, mode: 'duel', goal: 3, arena: Number(o.arena) | 0, seed: Number(o.seed) >>> 0 }))
      } else if (m.k === 'ready' && offer) stop(() => ok(offer!.o))
    }
    say()
  })
}
