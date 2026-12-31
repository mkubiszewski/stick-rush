/** Light of each world. The artwork is painted neutral-warm; these colours put it in its place. */
export interface Theme {
  id: string
  ambient: [number, number, number]; rim: [number, number, number]; shadow: [number, number, number]
  /** Tints for stone, for roofs, and what floats in the air. */
  stone: number; roof: number; glow: number; dust: number
  air: 'leaf' | 'ember' | 'snow' | 'mote' | 'cinder'; wind: number
  /** Colour laid over the soft shadow under a body. */
  ground?: number
}
export const themes: Theme[] = [
  { id: 'dusk', ambient: [1.04, 0.98, 0.94], rim: [1, 0.62, 0.34], shadow: [0.56, 0.46, 0.66], stone: 0xffffff, roof: 0xffffff, glow: 0xffb066, dust: 0xffe2c8, air: 'leaf', wind: -0.7 },
  { id: 'night', ambient: [0.86, 0.92, 1.1], rim: [0.42, 0.72, 1], shadow: [0.4, 0.42, 0.68], stone: 0xb4bfe8, roof: 0xb8c8f0, glow: 0x7fb4ff, dust: 0xc4d4f4, air: 'mote', wind: -0.35 },
  { id: 'forge', ambient: [1.06, 0.92, 0.84], rim: [1, 0.5, 0.18], shadow: [0.5, 0.36, 0.46], stone: 0xe4b8ac, roof: 0xe0b0a8, glow: 0xff7a34, dust: 0xe8b8a0, air: 'ember', wind: 0.15 },
  { id: 'forest', ambient: [0.98, 1.05, 0.96], rim: [0.76, 0.95, 0.5], shadow: [0.42, 0.52, 0.6], stone: 0xcfe4d4, roof: 0xd4e8dc, glow: 0xd8ff9c, dust: 0xe4f0d8, air: 'snow', wind: -0.45 },
  { id: 'works', ambient: [1.02, 1, 0.94], rim: [0.95, 0.76, 0.42], shadow: [0.48, 0.46, 0.6], stone: 0xe8dcc8, roof: 0xe8dcc8, glow: 0xffd07a, dust: 0xe8dcc4, air: 'mote', wind: -0.2 },
  { id: 'space', ambient: [0.94, 0.9, 1.1], rim: [0.72, 0.5, 1], shadow: [0.42, 0.36, 0.7], stone: 0xc4b8f0, roof: 0xc4b8f0, glow: 0xb48aff, dust: 0xd8ccf8, air: 'mote', wind: 0 },
]
/** The painted Dojo: warm paper light, fire at the back, ink in the shadows. */
export const ashTheme: Theme = { id: 'ash', ambient: [1.03, 0.98, 0.93], rim: [1, 0.6, 0.3], shadow: [0.5, 0.42, 0.46], stone: 0xffffff, roof: 0xffffff, glow: 0xffa24a, dust: 0xe2c3a6, air: 'cinder', wind: -0.8, ground: 0x140c0a }
