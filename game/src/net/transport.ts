/** The only thing the game knows about a network. Anything that can carry small packets both ways can stand behind it. */
export interface Transport {
  /** May lose, repeat or reorder packets. Never blocks. */
  send(data: string | ArrayBuffer): void
  onMessage: (data: string | ArrayBuffer) => void
  onClose: (why: 'lost' | 'left') => void
  close(): void
}
export interface Room { readonly code: string; close(): void }
/** Finds the other person. Replace this to change how two browsers meet; matches do not depend on it. */
export interface Meeting {
  host(on: { ready(code: string): void; joined(t: Transport): void; failed(why: Failure): void }): Room
  join(code: string, on: { joined(t: Transport): void; failed(why: Failure): void }): Room
}
export type Failure = 'no-room' | 'no-network'
export const CODE = /^[A-HJ-NP-Z2-9]{6}$/
