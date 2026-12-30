import type { DataConnection, Peer } from 'peerjs'
import { type Failure, type Meeting, type Room, type Transport } from './transport'

const PREFIX = 'stickrush2-a-', letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const random = (n: number): string => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => letters[x % 32]).join('')

/** A WebRTC data channel. Unordered and without retries: a late packet is worth less than the next one. */
class Channel implements Transport {
  onMessage: Transport['onMessage'] = () => undefined; onClose: Transport['onClose'] = () => undefined
  private seen = performance.now(); private readonly timer: ReturnType<typeof setInterval>; private open = true; private readonly c: DataConnection
  constructor(c: DataConnection) {
    this.c = c
    c.on('data', (d) => { this.seen = performance.now(); if (d === 'bye') this.end('left'); else if (typeof d === 'string' || d instanceof ArrayBuffer) this.onMessage(d) })
    c.on('close', () => this.end('lost')); c.on('error', () => this.end('lost'))
    this.timer = setInterval(() => { if (performance.now() - this.seen > 7000) this.end('lost') }, 1000)
  }
  private end(why: 'lost' | 'left'): void { if (!this.open) return; this.open = false; clearInterval(this.timer); this.c.close(); this.onClose(why) }
  send(d: string | ArrayBuffer): void { if (this.open && this.c.open && (this.c.dataChannel?.bufferedAmount ?? 0) < 20000) void this.c.send(d) }
  close(): void { if (!this.open) return; this.send('bye'); this.open = false; clearInterval(this.timer); setTimeout(() => this.c.close(), 150) }
}
async function peer(id: string): Promise<Peer> { const { Peer } = await import('peerjs'); return new Peer(id, { secure: true, debug: 0 }) }

/** Meets through the public PeerJS broker, as the first release does. The broker sees a room code, never the match. */
export const peerMeeting: Meeting = {
  host(on) {
    const code = random(6); let p: Peer | null = null, over = false, taken = false
    const fail = (w: Failure) => { if (!over) { over = true; p?.destroy(); on.failed(w) } }
    peer(PREFIX + code).then((q) => {
      p = q; if (over) return q.destroy()
      q.on('open', () => on.ready(code)); q.on('error', () => { if (!taken) fail('no-network') })
      q.on('connection', (c) => c.on('open', () => { if (taken || over) return c.close(); taken = true; on.joined(new Channel(c)) }))
    }, () => fail('no-network'))
    return { code, close() { over = true; p?.destroy() } } satisfies Room
  },
  join(code, on) {
    let p: Peer | null = null, over = false, done = false
    const fail = (w: Failure) => { if (!over && !done) { over = true; p?.destroy(); on.failed(w) } }
    const timer = setTimeout(() => fail('no-room'), 15000)
    peer(PREFIX + random(12)).then((q) => {
      p = q; if (over) return q.destroy()
      q.on('error', (e) => { clearTimeout(timer); fail(e.type === 'peer-unavailable' ? 'no-room' : 'no-network') })
      q.on('open', () => { const c = q.connect(PREFIX + code, { reliable: false, serialization: 'raw' }); c.on('open', () => { if (over) return; done = true; clearTimeout(timer); on.joined(new Channel(c)) }) })
    }, () => fail('no-network'))
    return { code, close() { over = true; clearTimeout(timer); p?.destroy() } } satisfies Room
  },
}
