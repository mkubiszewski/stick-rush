import { INK, area, brush, piece, shade, stroke } from './ink.mjs'
import { P, armHeavy, ear, face, fist, foot, jaw, moods, open, ribbon, skinShade, skull } from './figures.mjs'

/**
 * Everybody who lives in the campaign. One sheet: bodies, faces and headgear are separate drawings that combine freely,
 * and four pure colours stand for cloth, second cloth, hair and skin. The shader swaps them, so each person keeps an own look.
 */
export const KEY = { coat: '#ff00ff', two: '#00ff00', hair: '#00ffff', skin: '#0000ff' }
const LINEN = '#eadfc6', BELT = '#4a3428', BOOT = '#3a2c2c', STRAW = '#d9b566', BRASS = '#d9a441'
const c = { skin: KEY.skin, coat: KEY.coat, pants: KEY.two, hair: KEY.hair, brow: '#241c26', iris: '#5a4a3c', shoe: BOOT, trim: '#8a6a4c', wrap: LINEN, sash: KEY.two, metal: '#8d8a86', scarf: KEY.coat }
const { coat, two, hair, skin } = KEY
const button = (x, y, r = 6, col = BRASS) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="3.5"/>`

// ---------------------------------------------------------------- legs and arms
function leg() {
  const d = 'M-52 -34 C-68 20 -70 96 -62 160 C-62 220 -58 280 -50 330 L46 330 C54 280 62 220 62 158 C64 92 58 14 50 -34 Z', boot = 'M-46 300 C-20 310 20 310 44 298 L36 392 L-34 392 Z'
  return P([-80, -44, 160, 442], piece(boot, BOOT, area('M-50 290 L-12 290 L-10 392 L-50 392 Z', shade(BOOT, -0.45), 0.8) + stroke('M20 318 L18 380', shade(BOOT, 0.35), 6, 0.7)) + piece(d, two,
    area('M-80 -40 L-18 -40 C-34 60 -40 150 -26 340 L-80 340 Z', shade(two, -0.42), 0.8) + area('M24 -40 C42 40 46 160 38 330 L70 330 L64 -40 Z', shade(two, 0.16), 0.75)
    + brush([-8, 20], [6, 90], [-12, 164], 5, shade(two, -0.6)) + brush([26, 60], [38, 120], [20, 190], 4, shade(two, -0.55)) + brush([-52, 176], [-10, 196], [40, 176], 5) + brush([-40, 210], [-6, 232], [34, 206], 4) + brush([-44, 296], [-6, 314], [40, 294], 5) + stroke('M-54 318 Q0 330 50 316', shade(two, -0.5), 5)), { length: 380 })
}
function legBare() {
  const d = 'M-36 -30 C-46 30 -46 100 -38 160 C-42 220 -36 290 -24 388 L24 388 C36 300 44 230 38 160 C44 100 42 30 34 -30 Z'
  return P([-60, -40, 120, 438], piece(d, skin, area('M-60 -40 L-10 -40 C-22 80 -22 220 -8 396 L-60 396 Z', shade(skin, -0.34), 0.75) + brush([-14, 168], [6, 180], [24, 166], 4, shade(skin, -0.55)) + area('M-60 270 C-20 282 20 282 60 268 L60 396 L-60 396 Z', LINEN) + area('M-60 270 L-8 280 L-6 396 L-60 396 Z', shade(LINEN, -0.35), 0.7)), { length: 380 })
}
function arm(rolled) {
  const d = 'M-36 -28 C-52 0 -48 60 -40 104 C-38 134 -38 160 -34 184 C-30 214 -28 246 -24 274 L24 274 C30 244 36 210 36 182 C40 154 42 130 42 104 C48 60 48 4 34 -28 C12 -42 -16 -42 -36 -28 Z'
  const sleeve = (y) => area(`M-64 -50 L64 -50 L62 ${y - 10} C40 ${y + 4} -30 ${y + 6} -64 ${y - 6} Z`, coat) + area(`M-64 -50 L-14 -50 C-26 30 -26 90 -12 ${y + 2} L-64 ${y} Z`, shade(coat, -0.42), 0.85) + area(`M18 -40 C36 0 36 60 26 ${y - 12} L62 ${y - 14} L58 -40 Z`, shade(coat, 0.2), 0.7)
  return P([-60, -48, 120, 334], piece(d, rolled ? skin : coat, rolled
    ? area('M-60 90 L-10 90 C-16 160 -14 220 -8 290 L-60 290 Z', shade(skin, -0.34), 0.75) + stroke('M24 150 C26 180 20 210 16 232', shade(skin, 0.4), 5, 0.6) + sleeve(118) + piece('M-50 100 C-20 116 24 114 52 96 L54 128 C24 144 -20 144 -50 132 Z', coat, area('M-54 96 L-10 112 L-8 146 L-54 140 Z', shade(coat, -0.42), 0.8), { line: 7 }) + brush([-20, 20], [6, 40], [22, 10], 4, shade(coat, -0.66)) + brush([-30, 60], [-4, 78], [26, 66], 4, shade(coat, -0.66))
    : sleeve(300) + brush([-20, 20], [6, 40], [22, 10], 4, shade(coat, -0.66)) + brush([-34, 100], [-6, 118], [34, 100], 5, shade(coat, -0.66)) + brush([-28, 134], [-4, 146], [26, 132], 4, shade(coat, -0.66)) + brush([-22, 200], [0, 212], [20, 198], 4, shade(coat, -0.66)) + piece('M-34 236 C-10 246 14 244 34 234 L30 282 L-30 282 Z', two, area('M-40 230 L-8 240 L-8 286 L-40 286 Z', shade(two, -0.42), 0.8) + button(14, 260, 5), { line: 7 })), { length: 266 })
}
const wide = (p, k) => ({ ...p, box: [p.box[0] * k, p.box[1], p.box[2] * k, p.box[3]], svg: `<g transform="scale(${k} 1)">${p.svg}</g>` })

// ---------------------------------------------------------------- trunks
const slim = 'M-50 16 C-56 -34 -76 -96 -74 -152 C-72 -192 -50 -218 -18 -230 L28 -232 C52 -222 68 -198 72 -162 C76 -126 62 -90 56 -54 C52 -30 52 -6 50 16 C18 28 -22 28 -50 16 Z'
const slimBox = [-98, -252, 194, 290]
const cloth = (k) => area('M-100 -250 L-34 -250 C-54 -170 -40 -80 -14 40 L-100 40 Z', shade(k, -0.44), 0.85) + area('M52 -220 C74 -190 74 -150 58 -110 C52 -90 48 -60 48 -30 L90 -30 L96 -220 Z', shade(k, 0.2), 0.75)
const creases = (k) => brush([-46, -130], [-14, -92], [-28, -20], 6, shade(k, -0.7)) + brush([-20, -90], [4, -56], [-8, 6], 5, shade(k, -0.7)) + brush([18, -56], [28, -30], [20, 8], 4, shade(k, -0.7))
const collarBits = (k) => piece('M-18 -236 C-14 -210 6 -196 24 -190 L38 -214 L34 -238 Z', k, area('M-20 -236 L4 -236 L20 -190 L0 -190 Z', shade(k, -0.35), 0.7), { line: 6 })
/** Work shirt, open vest and a kerchief. */
function chestWork() {
  return P(slimBox, piece(slim, coat, cloth(coat) + creases(coat)
    + piece('M-86 -240 L-20 -236 C-34 -170 -34 -80 -6 40 L-70 40 C-70 -40 -92 -120 -86 -240 Z', two, area('M-90 -240 L-44 -240 C-60 -160 -52 -60 -34 40 L-90 40 Z', shade(two, -0.44), 0.85) + brush([-44, -120], [-26, -70], [-34, 0], 5, shade(two, -0.7)), { line: 7 })
    + piece('M44 -232 C70 -190 74 -140 58 -96 C52 -60 52 -20 52 30 L36 30 C38 -40 48 -100 46 -150 C46 -190 40 -214 30 -234 Z', two, area('M58 -200 L80 -200 L60 -60 L50 -60 Z', shade(two, 0.2), 0.7), { line: 6 })
    + button(20, -120, 5, LINEN) + button(18, -76, 5, LINEN) + button(16, -32, 5, LINEN)))
}
/** Long coat done up to the neck, with a belt. */
function chestCoat() {
  return P(slimBox, piece(slim, coat, cloth(coat) + creases(coat) + stroke('M22 -196 C34 -130 32 -60 28 20', INK, 6) + stroke('M10 -194 C20 -130 18 -60 14 20', shade(coat, -0.55), 4)
    + [-160, -118, -76].map((y) => button(40, y)).join('') + piece('M-24 -238 C-34 -210 0 -186 26 -184 L48 -210 L38 -240 Z', two, area('M-30 -240 L-2 -238 L16 -184 L-20 -190 Z', shade(two, -0.42), 0.8), { line: 7 })
    + area('M-70 -14 C-20 2 20 2 64 -16 L64 12 C20 28 -20 28 -70 14 Z', BELT) + stroke('M-66 -14 C-20 2 20 2 62 -16', INK, 5) + piece('M10 -10 L38 -12 L38 14 L10 16 Z', BRASS, '', { line: 5 })))
}
/** Blouse, bodice and a knitted shawl over the shoulders. */
function chestDress() {
  const d = 'M-42 16 C-44 -30 -66 -92 -66 -148 C-66 -188 -46 -216 -16 -228 L26 -230 C48 -220 62 -196 66 -160 C72 -128 64 -94 52 -58 C46 -34 42 -8 42 16 C16 26 -18 26 -42 16 Z'
  return P(slimBox, piece(d, coat, cloth(coat) + brush([-30, -70], [-10, -40], [-20, 6], 5, shade(coat, -0.7)) + brush([10, -70], [22, -40], [14, 6], 4, shade(coat, -0.7)) + stroke('M30 -110 L16 14', shade(coat, -0.6), 5) + [-88, -60, -32].map((y) => stroke(`M18 ${y} L36 ${y + 10}`, LINEN, 5)).join('')
    + piece('M-86 -250 L-10 -240 C0 -214 14 -200 34 -196 L30 -236 L90 -230 C88 -176 60 -134 24 -112 C-20 -118 -66 -132 -88 -160 Z', two, area('M-90 -250 L-40 -244 C-56 -200 -50 -150 -26 -112 L-90 -140 Z', shade(two, -0.44), 0.85) + brush([-60, -200], [-20, -160], [18, -130], 5, shade(two, -0.66)) + brush([60, -210], [48, -170], [30, -136], 5, shade(two, -0.66)) + [-70, -46, -22, 2, 22].map((x) => stroke(`M${x} ${-136 + x * .2} L${x - 4} ${-112 + x * .2}`, shade(two, 0.35), 4)).join(''), { line: 8 })))
}
/** A big body: shirt over a proud belly, braces and a wide belt. */
function chestBig() {
  const d = 'M-74 20 C-92 -30 -106 -96 -104 -156 C-100 -202 -70 -228 -28 -238 L34 -240 C72 -230 98 -200 104 -158 C118 -110 122 -60 100 -14 C92 4 84 14 78 20 C30 34 -32 34 -74 20 Z'
  return P([-128, -260, 262, 306], piece(d, coat, area('M-140 -260 L-46 -260 C-70 -170 -58 -70 -30 50 L-140 50 Z', shade(coat, -0.44), 0.85) + area('M72 -210 C96 -180 100 -130 100 -80 C104 -50 96 -20 80 10 L130 10 L130 -210 Z', shade(coat, 0.2), 0.75)
    + brush([-60, -60], [0, -34], [70, -60], 6, shade(coat, -0.7)) + brush([-40, -120], [-10, -90], [-30, -30], 6, shade(coat, -0.7))
    + piece('M-58 -236 C-70 -160 -60 -60 -44 40 L-20 40 C-34 -60 -42 -160 -26 -240 Z', two, area('M-70 -236 L-46 -236 C-56 -140 -46 -60 -32 40 L-60 40 Z', shade(two, -0.4), 0.8), { line: 6 }) + piece('M44 -240 C66 -160 68 -60 56 40 L78 40 C94 -60 92 -170 70 -226 Z', two, '', { line: 6 })
    + area('M-100 -18 C-30 8 40 8 112 -20 L104 16 C40 38 -30 38 -92 18 Z', BELT) + stroke('M-90 -16 C-30 8 40 8 106 -20', INK, 6) + piece('M14 -6 L50 -9 L50 24 L14 27 Z', BRASS, area('M22 2 L42 0 L42 17 L22 19 Z', shade(BRASS, -0.5)), { line: 6 }) + collarBits(LINEN)))
}
/** Uniform of an office: high collar, sash across, epaulettes. */
function chestUniform() {
  return P(slimBox, piece(slim, coat, cloth(coat) + creases(coat) + piece('M-70 -214 C-20 -150 20 -80 40 20 L62 20 C54 -80 10 -180 -44 -232 Z', two, area('M-70 -214 C-20 -150 20 -80 40 20 L30 20 C6 -80 -40 -160 -80 -206 Z', shade(two, -0.44), 0.8), { line: 7 })
    + [-176, -140, -104].map((y) => button(48, y, 6)).join('') + piece('M-22 -240 C-26 -216 4 -200 30 -200 L42 -222 L36 -242 Z', two, '', { line: 7 }) + piece('M-84 -196 C-70 -224 -40 -228 -20 -216 L-26 -194 C-44 -202 -60 -198 -70 -180 Z', BRASS, area('M-84 -196 L-50 -224 L-50 -190 Z', shade(BRASS, -0.4), 0.7), { line: 7 })))
}
function hips() {
  const d = 'M-54 -44 C-60 -10 -64 24 -54 50 C-20 66 24 66 56 48 C62 20 58 -14 52 -46 C16 -56 -22 -54 -54 -44 Z'
  return P([-78, -64, 156, 136], piece(d, two, area('M-80 -60 L-20 -60 C-34 0 -26 40 -10 70 L-80 70 Z', shade(two, -0.42), 0.8) + brush([0, 10], [6, 36], [-4, 60], 5)
    + area('M-62 -48 C-20 -36 20 -36 62 -50 L62 -22 C22 -8 -22 -8 -62 -20 Z', BELT) + stroke('M-62 -20 C-22 -8 22 -8 62 -22', INK, 5) + piece('M18 -36 L44 -39 L44 -12 L18 -9 Z', BRASS, area('M25 -29 L37 -31 L37 -19 L25 -17 Z', shade(BRASS, -0.5)), { line: 5 })))
}
function tails(front) {
  const d = front ? 'M-32 -8 C-38 40 -36 90 -30 140 L4 150 L42 136 C46 86 44 36 36 -8 Z' : 'M-38 -8 C-52 40 -60 92 -56 142 L-18 152 L16 138 C24 90 26 40 24 -8 Z'
  return P([-76, -22, 134, 188], piece(d, coat, area('M-80 -20 L-6 -20 C-18 40 -18 100 -8 164 L-80 164 Z', shade(coat, -0.42), 0.8) + brush([4, 20], [12, 70], [2, 122], 5, shade(coat, -0.7)) + stroke(front ? 'M-34 128 L4 138 L42 124' : 'M-60 130 L-18 140 L18 126', shade(coat, -0.5), 5)))
}
/** A skirt hangs from the hips along both legs: a strip bent towards the point between the knees. */
function skirt(apron) {
  const d = 'M-58 -22 C-78 60 -100 160 -112 262 C-70 284 -30 272 0 284 C36 272 76 284 114 260 C100 160 78 60 56 -22 C16 -32 -20 -32 -58 -22 Z'
  return P([-134, -34, 268, 330], piece(d, coat, area('M-134 -40 L-24 -40 C-50 80 -66 180 -58 296 L-134 296 Z', shade(coat, -0.42), 0.85) + area('M34 -30 C60 60 84 160 92 270 L130 270 L100 -30 Z', shade(coat, 0.18), 0.7)
    + brush([-10, 10], [-26, 130], [-30, 260], 7, shade(coat, -0.7)) + brush([26, 20], [44, 140], [50, 262], 6, shade(coat, -0.7)) + brush([4, 60], [6, 150], [10, 266], 5, shade(coat, -0.6)) + stroke('M-110 236 C-70 258 -30 246 0 258 C36 246 76 258 112 234', two, 11)
    + (apron ? piece('M2 -30 C18 40 24 120 22 206 C44 214 74 210 92 196 C84 110 72 40 54 -28 Z', LINEN, area('M2 -30 C18 40 24 120 22 206 L44 212 C44 120 34 40 22 -30 Z', shade(LINEN, -0.34), 0.7) + brush([48, 20], [62, 100], [66, 190], 4, shade(LINEN, -0.55)) + stroke('M40 110 Q60 120 78 106', shade(LINEN, -0.6), 5), { line: 7 }) : '')), { length: 262 })
}
const kerchief = P([-86, -50, 168, 104], piece('M-52 -14 C-34 -32 30 -34 48 -16 C54 0 46 14 30 22 L22 46 L6 24 C-20 26 -46 18 -52 4 Z', two, area('M-80 -50 L-14 -50 C-28 -10 -24 14 -4 40 L-80 40 Z', shade(two, -0.44), 0.8) + brush([-46, -4], [0, 12], [44, -6], 5, shade(two, -0.66)) + stroke('M10 -22 Q32 -22 40 -10', shade(two, 0.45), 6, 0.8)))

// ---------------------------------------------------------------- headgear, drawn around the skull
const L = (d, inner = '') => piece(d, hair, area('M-120 -240 L-30 -240 C-50 -140 -50 -80 -40 60 L-120 60 Z', shade(hair, -0.4), 0.6) + inner, { line: 9 })
const shine = (d) => stroke(d, shade(hair, 0.32), 7, 0.8)
const sides = L('M-68 -112 C-80 -84 -74 -54 -56 -34 C-48 -52 -44 -72 -40 -90 C-36 -84 -30 -78 -24 -76 C-24 -92 -22 -104 -16 -114 Z')
const back = (d, inner) => P([-150, -260, 270, 330], L(d, inner))
const BOX = [-150, -270, 300, 330]
const T = (svg) => P(BOX, svg)
const tops = {
  cap: T(sides + piece('M-80 -108 C-92 -150 -52 -192 6 -190 C52 -188 80 -160 78 -124 C94 -122 108 -112 112 -100 C88 -100 66 -104 46 -110 C4 -120 -44 -118 -80 -108 Z', two, area('M-100 -200 L-34 -200 C-56 -160 -50 -130 -40 -104 L-100 -96 Z', shade(two, -0.44), 0.85) + stroke('M14 -174 C46 -170 62 -152 66 -138', shade(two, 0.35), 8, 0.8) + brush([-20, -188], [-6, -150], [-16, -116], 4, shade(two, -0.65)) + stroke('M44 -116 C70 -122 92 -118 106 -104', INK, 5) + button(4, -188, 7, shade(two, -0.3)), { line: 9 })),
  straw: T(L('M-60 -100 C-72 -70 -68 -44 -50 -26 C-42 -48 -38 -72 -34 -98 Z') + piece('M-136 -94 C-92 -112 -58 -118 -58 -122 C-58 -172 -36 -194 4 -194 C44 -194 62 -172 62 -124 C82 -118 108 -108 128 -98 C74 -80 -76 -76 -136 -94 Z', STRAW, area('M-140 -90 L-60 -200 L-26 -200 C-46 -160 -44 -120 -20 -80 L-140 -70 Z', shade(STRAW, -0.4), 0.7) + [-104, -70, -36, 0, 36, 72, 104].map((x) => stroke(`M${x * .45} -192 L${x} -84`, shade(STRAW, -0.5), 3.5, 0.7)).join('') + area('M-60 -142 C-24 -130 28 -130 64 -144 L64 -120 C28 -108 -24 -108 -60 -118 Z', two) + stroke('M-60 -142 C-24 -130 28 -130 64 -144 M-60 -118 C-24 -108 28 -108 64 -120', INK, 4) + stroke('M24 -184 C46 -180 54 -164 54 -150', shade(STRAW, 0.5), 7, 0.7))),
  bun: T(L('M-62 -70 C-82 -110 -66 -170 -8 -176 C44 -180 74 -150 68 -114 C52 -112 34 -120 18 -136 C4 -114 -22 -104 -40 -100 C-46 -90 -46 -78 -50 -62 Z', shine('M-34 -152 Q0 -170 38 -154') + brush([18, -136], [-10, -150], [-50, -130], 4) + brush([20, -138], [44, -144], [64, -126], 3)) + L('M-46 -92 C-52 -70 -50 -54 -40 -40 C-34 -54 -32 -72 -34 -92 Z')),
  kid: T(L('M-64 -74 C-84 -92 -86 -122 -74 -136 C-90 -146 -84 -172 -64 -170 C-62 -194 -34 -202 -20 -188 C-8 -212 24 -208 26 -190 C46 -202 70 -184 62 -166 C82 -160 80 -134 70 -118 C58 -116 50 -124 46 -132 C40 -118 26 -112 14 -116 C16 -122 16 -128 14 -134 C2 -116 -22 -106 -40 -102 C-46 -92 -48 -82 -52 -68 Z', shine('M-40 -164 Q0 -190 42 -166') + brush([-60, -160], [-44, -140], [-50, -112], 4) + brush([-16, -188], [-6, -160], [-16, -130], 4) + brush([30, -190], [38, -166], [30, -140], 4))),
  plain: T(L('M-62 -66 C-82 -96 -80 -150 -42 -172 C-6 -192 52 -186 66 -150 C72 -136 70 -122 66 -112 C48 -110 30 -122 22 -134 C10 -112 -18 -104 -38 -102 C-44 -90 -46 -78 -50 -62 Z', shine('M-36 -156 Q4 -176 44 -154') + brush([20, -134], [0, -150], [-40, -132], 4) + brush([-50, -150], [-56, -120], [-54, -86], 4))),
  beard: T(L('M-62 -58 C-80 -84 -76 -112 -58 -122 C-46 -108 -40 -92 -38 -76 C-40 -40 -22 -20 4 -14 C6 -28 18 -40 30 -42 C44 -44 60 -44 64 -34 C74 0 60 40 28 54 C-14 48 -50 0 -62 -58 Z', brush([-30, -30], [-10, 0], [6, 40], 5) + brush([4, -10], [16, 14], [22, 44], 5) + brush([44, -12], [46, 14], [36, 40], 4) + shine('M58 -20 C60 0 54 18 44 32')) + `<path d="M30 -29 Q44 -34 56 -28 Q50 -20 42 -20 Q34 -21 30 -29Z" fill="#5a1626" stroke="${INK}" stroke-width="4"/>` + L('M14 -44 C24 -54 40 -52 46 -46 C54 -52 64 -48 68 -38 C58 -34 50 -36 46 -40 C38 -32 24 -34 14 -44 Z') + stroke('M4 -146 C22 -150 40 -144 50 -134', shade(skin, 0.45), 7, 0.7)),
  hood: T(L('M-26 -120 C-10 -130 20 -132 40 -122 C30 -110 14 -104 -4 -106 C-10 -94 -14 -84 -22 -76 Z') + piece('M10 14 C-44 14 -84 -26 -86 -86 C-90 -150 -50 -196 6 -196 C46 -194 78 -166 78 -126 C60 -138 30 -146 6 -138 C-20 -130 -30 -108 -28 -76 C-26 -44 -12 -18 26 -4 C24 6 18 12 10 14 Z', coat, area('M-100 -200 L-34 -200 C-62 -140 -56 -50 0 20 L-100 20 Z', shade(coat, -0.44), 0.85) + stroke('M12 -182 C42 -178 60 -160 66 -146', shade(coat, 0.35), 8, 0.8) + brush([-46, -150], [-60, -90], [-30, -20], 6, shade(coat, -0.7)) + stroke('M78 -126 C60 -138 30 -146 6 -138 C-20 -130 -30 -108 -28 -76 C-26 -44 -12 -18 26 -4', shade(coat, -0.6), 7), { line: 10 })),
  helm: T(sides + piece('M-82 -96 C-86 -160 -44 -206 6 -206 C54 -206 82 -164 78 -108 L100 -92 C70 -96 40 -104 10 -104 C-24 -104 -58 -100 -96 -76 Z', coat, area('M-100 -210 L-30 -210 C-54 -160 -48 -120 -36 -92 L-100 -70 Z', shade(coat, -0.44), 0.85) + stroke('M20 -192 C48 -186 62 -164 64 -140', shade(coat, 0.45), 9, 0.9) + stroke('M-84 -100 C-46 -118 40 -122 80 -108', two, 12) + piece('M14 -168 L38 -172 L46 -148 L28 -130 L10 -146 Z', BRASS, '', { line: 6 })) + piece('M-6 -204 C-10 -226 4 -240 18 -238 C28 -230 26 -214 18 -204 Z', two, '', { line: 7 }) + stroke('M-46 -84 C-40 -46 -14 -10 22 0', BELT, 8)),
  // Two braids pinned up high under a kerchief: horns, if you owe her money.
  horns: T(L('M-60 -140 C-108 -142 -134 -186 -122 -240 C-112 -254 -98 -248 -96 -234 C-98 -206 -82 -190 -44 -190 Z', brush([-118, -214], [-104, -206], [-96, -214], 4) + brush([-112, -188], [-96, -184], [-88, -198], 4) + brush([-92, -164], [-80, -170], [-76, -188], 4)) + L('M40 -164 C74 -172 96 -204 90 -244 C96 -258 112 -254 116 -240 C126 -194 102 -148 60 -134 Z', brush([92, -214], [104, -208], [114, -216], 4) + brush([84, -186], [98, -182], [104, -188], 4))
    + piece('M-76 -84 C-86 -146 -44 -188 6 -186 C54 -184 78 -150 72 -114 C44 -128 -4 -130 -30 -112 C-40 -100 -44 -84 -48 -64 Z', two, area('M-100 -190 L-34 -190 C-60 -140 -54 -100 -44 -60 L-100 -60 Z', shade(two, -0.44), 0.85) + [[-30, -150], [6, -162], [40, -150], [-56, -116], [-6, -136], [56, -128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${LINEN}"/>`).join('') + stroke('M-46 -70 C-42 -92 -36 -104 -28 -112 C-4 -130 44 -128 72 -114', shade(two, -0.55), 5)) + L('M-46 -92 C-50 -66 -44 -48 -34 -36 C-28 -52 -28 -74 -30 -96 Z')),
  plume: T(L('M-60 -56 C-96 -60 -124 -90 -120 -124 C-106 -112 -98 -112 -90 -116 C-112 -140 -112 -176 -90 -196 C-86 -178 -78 -168 -66 -166 C-70 -196 -48 -224 -18 -226 C-24 -210 -18 -198 -6 -192 C10 -208 40 -206 52 -184 C40 -182 34 -174 32 -164 C16 -156 0 -148 -16 -130 C-34 -116 -44 -92 -46 -66 Z', shine('M-70 -140 Q-40 -184 10 -178') + brush([-88, -110], [-70, -96], [-52, -90], 5) + brush([-66, -166], [-52, -140], [-40, -120], 5) + brush([-6, -192], [-12, -170], [-26, -146], 4))
    + `<circle cx="22" cy="-78" r="19" fill="#d8f0ea" fill-opacity="0.35" stroke="${INK}" stroke-width="6"/><circle cx="55" cy="-78" r="13" fill="#d8f0ea" fill-opacity="0.35" stroke="${INK}" stroke-width="6"/>` + stroke('M41 -80 L43 -80 M3 -80 L-34 -86', INK, 6)),
  mask: T(L('M-62 -66 C-82 -96 -80 -150 -42 -172 C-6 -192 52 -186 66 -150 C72 -136 70 -122 66 -112 C40 -126 -10 -126 -38 -102 C-44 -90 -46 -78 -50 -62 Z', shine('M-36 -156 Q4 -176 44 -154')) + piece('M-6 -100 C20 -108 50 -106 72 -98 C76 -80 70 -62 56 -60 C46 -60 42 -68 38 -72 C30 -60 14 -56 2 -64 C-6 -74 -10 -90 -6 -100 Z', two, area('M-10 -110 L16 -110 L10 -60 L-10 -60 Z', shade(two, -0.4), 0.7), { line: 7 }) + '<ellipse cx="24" cy="-80" rx="9" ry="7" fill="#fff8ea"/><ellipse cx="55" cy="-80" rx="6" ry="7" fill="#fff8ea"/>' + `<circle cx="27" cy="-80" r="4" fill="${INK}"/><circle cx="57" cy="-80" r="4" fill="${INK}"/>` + stroke('M-6 -92 L-60 -104', INK, 6)),
  crow: T(piece('M-76 -40 C-92 -120 -60 -186 0 -188 C44 -188 70 -164 74 -130 C108 -126 132 -104 138 -76 C108 -86 86 -86 62 -90 C40 -104 10 -104 -14 -88 C-28 -70 -34 -44 -32 -10 C-54 -12 -68 -22 -76 -40 Z', '#2c2836', area('M-100 -190 L-30 -190 C-60 -120 -52 -40 -30 0 L-100 0 Z', '#17131f', 0.8) + stroke('M10 -174 C36 -170 52 -154 56 -140', '#6a6480', 7, 0.8) + stroke('M74 -128 C104 -122 124 -104 134 -80', two, 7) + `<circle cx="42" cy="-134" r="13" fill="#f6ead2" stroke="${INK}" stroke-width="5"/><circle cx="46" cy="-134" r="5" fill="${INK}"/>`)),
  crown: T(sides + L('M-60 -80 C-78 -120 -60 -160 -10 -164 C44 -166 70 -140 66 -112 C40 -126 -10 -126 -38 -102 Z') + piece('M-74 -118 L-92 -206 L-48 -160 L-14 -232 L22 -164 L74 -212 L68 -122 C30 -138 -30 -136 -74 -118 Z', BRASS, area('M-100 -210 L-40 -200 L-40 -120 L-100 -110 Z', shade(BRASS, -0.42), 0.7) + stroke('M-74 -128 C-30 -148 30 -150 68 -134', shade(BRASS, 0.5), 7) + button(-12, -156, 9, '#c8443a'))),
}
const backs = {
  bun: back('M-52 -96 C-68 -92 -76 -100 -80 -112 C-116 -104 -132 -140 -112 -166 C-90 -186 -56 -174 -50 -146 C-40 -130 -42 -110 -52 -96 Z', brush([-108, -146], [-88, -150], [-70, -134], 5) + brush([-100, -124], [-84, -126], [-66, -118], 4) + shine('M-100 -160 Q-84 -168 -70 -156')),
  long: back('M-20 -160 C-76 -170 -96 -120 -86 -60 C-92 -20 -84 20 -64 44 C-40 30 -26 0 -26 -40 Z', brush([-66, -110], [-72, -40], [-60, 30], 5) + brush([-46, -90], [-50, -30], [-46, 20], 4)),
}

export function folk() {
  const out = {
    leg: leg(), legBare: legBare(), legBig: wide(leg(), 1.3), arm: arm(false), armRoll: arm(true), armBig: wide(arm(true), 1.35),
    fist: fist(c), open: open(c), fistBig: fist(c, 1.25), openBig: open(c, 1.2), foot: foot(c), footBig: foot(c, 1.2),
    chestWork: chestWork(), chestCoat: chestCoat(), chestDress: chestDress(), chestBig: chestBig(), chestUniform: chestUniform(), hips: hips(), hipsBig: wide(hips(), 1.36),
    flapF: tails(true), flapB: tails(false), skirt: skirt(false), skirtApron: skirt(true), kerchief, scarf: ribbon(c, LINEN, 22, 420),
    skull: P([-104, -176, 196, 196], piece(skull, skin, skinShade(c) + area('M4 -58 C14 -62 26 -60 30 -54 C22 -48 10 -48 4 -58Z', '#e8745a', 0.3)) + ear(c)),
    jaw: P([-104, -176, 196, 196], piece(jaw, skin, skinShade(c) + area('M2 -56 C12 -62 26 -60 30 -52 C22 -44 8 -44 2 -56Z', '#e8745a', 0.35)) + ear(c)),
  }
  for (const m in moods) { out['face_' + m] = P([-10, -130, 90, 130], face(c, moods[m], false)); out['old_' + m] = P([-10, -130, 90, 130], face({ ...c, brow: '#e8e2d8' }, moods[m], true) + stroke('M6 -58 Q14 -52 24 -54 M0 -84 L-8 -88 M0 -78 L-9 -78', shade(skin, -0.5), 3.5)) }
  for (const k in tops) out['top_' + k] = tops[k]
  for (const k in backs) out['back_' + k] = backs[k]
  return out
}
void armHeavy
