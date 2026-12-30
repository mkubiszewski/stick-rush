import { INK, shade, stroke } from './ink.mjs'

/**
 * Outfits won on the road of a player. The scarf keeps the colour of the fighter, so nobody gets lost in a crowd.
 * coat, pants, trim, under, sash, shoe, wrap · motif: what is woven into the cloth · mc: its colour · mp: also on the trousers
 */
export const suits = [null,
  { coat: '#7b4a2c', pants: '#3d4356', trim: '#f0dcb4', under: '#f3e4c6', sash: '#4a2f22', shoe: '#2e2430', wrap: '#5a3a28', motif: 'seams', mc: '#a9713f' },
  { coat: '#27497c', pants: '#1d2b4c', trim: '#a9d4ee', under: '#16203a', sash: '#8cc0de', shoe: '#1b2440', wrap: '#d6e6ee', motif: 'waves', mc: '#7fb6d8' },
  { coat: '#efe4cf', pants: '#5a4034', trim: '#b8463a', under: '#fff8ea', sash: '#fff8ea', shoe: '#4a3228', wrap: '#fff8ea', motif: 'check', mc: '#c4675a' },
  { coat: '#2a1a22', pants: '#1e141c', trim: '#ff8a2e', under: '#140c12', sash: '#ff8a2e', shoe: '#1a1016', wrap: '#54323a', motif: 'flames', mc: '#ff8a2e', mp: 1 },
  { coat: '#2a2468', pants: '#1c1a46', trim: '#ffe9a0', under: '#6a5fb8', sash: '#ffe9a0', shoe: '#191638', wrap: '#8d84cc', motif: 'stars', mc: '#ffe9a0', mp: 1 },
  { coat: '#e2e9f2', pants: '#8b9dba', trim: '#ffffff', under: '#a9c0dc', sash: '#6f84a6', shoe: '#5b6a86', wrap: '#f4f8fc', motif: 'fur', mc: '#ffffff' },
  { coat: '#d9a63c', pants: '#6a3a2a', trim: '#fff0b0', under: '#4a2a1e', sash: '#8d2f2a', shoe: '#8a5a24', wrap: '#e6c06a', motif: 'scales', mc: '#fff0b0' },
  { coat: '#1b1922', pants: '#141219', trim: '#e8c46a', under: '#2c2836', sash: '#e8c46a', shoe: '#c79c42', wrap: '#e8c46a', motif: 'pin', mc: '#e8c46a', mp: 1 },
  { coat: '#9a2f2c', pants: '#29304a', trim: '#f0cf7a', under: '#f7ecd4', sash: '#29304a', shoe: '#2a2230', wrap: '#f7ecd4', motif: 'braid', mc: '#f0cf7a' },
]
export const dressed = (c, n) => ({ ...c, ...suits[n], ...(c.metal ? { metal: shade(suits[n].coat, 0.22), bone: suits[n].trim } : {}) })

const grid = (y0, y1, dx, dy, f) => { let o = ''; for (let j = 0, y = y0; y < y1; y += dy, j++) for (let x = -130 + (j % 2) * dx / 2; x < 130; x += dx) o += f(x, y, j); return o }
const dice = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v) }
const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z"`
const motifs = {
  seams: (c, a, b) => stroke(`M22 ${a} C30 ${(a + b) / 2} 26 ${b - 20} 20 ${b}`, c, 4, 0.8) + stroke(`M30 ${a} C38 ${(a + b) / 2} 34 ${b - 20} 28 ${b}`, INK, 3, 0.45) + grid(a + 30, b, 400, 90, (x, y) => stroke(`M-90 ${y} Q0 ${y + 14} 90 ${y - 4}`, c, 5, 0.55)),
  waves: (c, a, b) => grid(a, b, 44, 22, (x, y) => [20, 13, 6].map((r) => `<path d="M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}" fill="none" stroke="${c}" stroke-width="3.4" opacity=".85"/>`).join('')),
  check: (c, a, b) => { let o = ''; for (let x = -120; x < 120; x += 38) o += `<rect x="${x}" y="${a}" width="15" height="${b - a}" fill="${c}" opacity=".5"/>`; for (let y = a; y < b; y += 38) o += `<rect x="-130" y="${y}" width="260" height="${Math.min(15, b - y)}" fill="${c}" opacity=".5"/>`; return o },
  flames: (c, a, b) => { let o = ''; for (const [h, col] of [[1, shade(c, -0.35)], [0.66, c], [0.36, '#ffd66a']]) { let d = `M-130 ${b}`; for (let x = -130, i = 0; x < 130; x += 34, i++) { const t = b - Math.min(170, (b - a) * 0.62) * h * (0.62 + dice(i + h) * 0.5); d += ` C${x + 2} ${b - 30 * h} ${x + 20} ${t + 40 * h} ${x + 12} ${t} C${x + 34} ${t + 34 * h} ${x + 26} ${b - 40 * h} ${x + 34} ${b - 12 * h}` } o += `<path d="${d} L130 ${b}Z" fill="${col}"/>` } return o },
  stars: (c, a, b) => grid(a + 16, b, 52, 40, (x, y, j) => `${star(x + dice(x + y) * 18, y + dice(x - y) * 14, 6 + dice(x * 3 + j) * 9)} fill="${c}" opacity="${0.55 + dice(y) * 0.45}"/>`),
  fur: (c, a, b) => grid(a, b, 30, 26, (x, y) => stroke(`M${x} ${y} q6 10 2 20 M${x + 9} ${y + 2} q5 8 0 16`, shade('#8fa3c4', dice(x + y) * 0.5), 3.4, 0.6)) + `<path d="${Array.from({ length: 14 }, (_, i) => `M${-126 + i * 19} ${b - 4} q8 -30 18 0`).join(' ')} L140 ${b + 20} L-140 ${b + 20}Z" fill="${c}"/>`,
  scales: (c, a, b) => grid(a, b, 36, 22, (x, y) => `<path d="M${x - 18} ${y} Q${x - 16} ${y + 22} ${x} ${y + 27} Q${x + 16} ${y + 22} ${x + 18} ${y}" fill="none" stroke="${INK}" stroke-width="4" opacity=".55"/><path d="M${x + 3} ${y + 20} Q${x + 12} ${y + 14} ${x + 13} ${y + 3}" fill="none" stroke="${c}" stroke-width="4" opacity=".8"/>`),
  pin: (c, a, b) => stroke(`M-26 ${a} C-32 ${(a + b) / 2} -26 ${b - 10} -22 ${b} M30 ${a} C38 ${(a + b) / 2} 32 ${b - 10} 26 ${b}`, c, 7) + grid(a + 60, b, 400, 120, (x, y) => star(4, y, 15) + ` fill="${c}"/>`),
  braid: (c, a, b) => { let o = ''; for (let y = a + 24; y < b; y += 40) o += stroke(`M-34 ${y} C-18 ${y + 10} 14 ${y + 10} 30 ${y} M-34 ${y} a8 8 0 1 0 -9 8 M30 ${y} a8 8 0 1 1 9 8`, c, 6); return o },
}
/** The cloth pattern between two heights of a part. Plain clothes have none. */
export const weave = (c, y0, y1, legs = 0) => (c.motif && (!legs || c.mp) ? `<g>${motifs[c.motif](c.mc, y0, y1)}</g>` : '')
