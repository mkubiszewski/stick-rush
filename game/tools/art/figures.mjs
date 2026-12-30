import { INK, area, brush, fold, piece, shade, stroke } from './ink.mjs'
import { turning } from './turn.mjs'
import { weave } from './wardrobe.mjs'

/**
 * Six fighters. Every part is drawn facing right with its joint at the origin.
 * `box` is [x, y, w, h] in artwork pixels; strips run down +y from the first joint to the last.
 */
const P = (box, svg, extra = {}) => ({ box, svg, ...extra })

// ---------------------------------------------------------------- limbs
function legSlim(c) {
  const d = 'M-50 -34 C-66 20 -70 96 -62 160 C-60 206 -56 246 -40 278 C-34 306 -30 344 -25 386 L27 386 C31 344 36 304 42 274 C56 236 62 200 62 158 C64 92 58 14 50 -34 Z'
  const wrap = 'M-44 268 C-20 284 22 284 46 266 L30 392 L-28 392 Z'
  return P([-80, -44, 160, 442], piece(d, c.pants,
    weave(c, -60, 292, 1) + area('M-80 -40 L-18 -40 C-34 60 -40 150 -22 270 L-30 400 L-80 400 Z', shade(c.pants, -0.42), 0.8)
    + area('M22 -40 C40 40 46 120 36 210 C52 190 66 160 70 100 L64 -40 Z', shade(c.pants, 0.16), 0.75)
    + brush([-8, 20], [6, 90], [-12, 164], 5, shade(c.pants, -0.6)) + brush([26, 60], [38, 120], [20, 190], 4, shade(c.pants, -0.55))
    + brush([-52, 176], [-10, 196], [40, 176], 5) + brush([-48, 204], [-14, 214], [22, 200], 4) + brush([-30, 236], [0, 262], [34, 240], 4)
    + area(wrap, c.wrap) + area('M-44 268 C-34 276 -18 280 -4 280 L-6 392 L-34 392 Z', shade(c.wrap, -0.36), 0.7)
    + [292, 314, 337, 360].map((y, i) => stroke(`M-46 ${y + (i % 2 ? 9 : -4)} Q0 ${y + 12} 46 ${y + (i % 2 ? -6 : 9)}`, shade(c.wrap, -0.62), 4)).join('')
    + stroke('M-46 270 Q0 290 48 268', INK, 7)), { length: 380 })
}
function legHeavy(c) {
  const d = 'M-66 -36 C-84 20 -88 100 -78 170 C-74 214 -60 244 -54 276 C-52 312 -46 348 -40 388 L44 388 C48 350 56 312 58 276 C70 240 80 208 82 164 C84 90 78 16 68 -36 Z'
  return P([-98, -46, 196, 446], piece(d, c.pants,
    weave(c, -60, 292, 1) + area('M-100 -40 L-26 -40 C-44 60 -48 160 -30 280 L-34 400 L-100 400 Z', shade(c.pants, -0.42), 0.8)
    + area('M34 -40 C54 40 60 130 48 220 L90 160 L84 -40 Z', shade(c.pants, 0.15), 0.7)
    + brush([-6, 10], [12, 80], [-10, 150], 6, shade(c.pants, -0.6)) + brush([38, 50], [50, 100], [30, 170], 5, shade(c.pants, -0.55))
    // Knee plate and greave
    + piece('M-52 150 C-30 128 40 128 64 152 C70 190 52 222 8 230 C-34 224 -56 192 -52 150 Z', c.metal, area('M-60 140 L-8 140 L-14 236 L-60 236 Z', shade(c.metal, -0.45), 0.7) + stroke('M12 146 C34 146 48 156 52 172', shade(c.metal, 0.6), 7, 0.9) + stroke('M-46 186 Q8 208 62 184', INK, 5), { line: 9 })
    + piece('M-50 250 C-20 262 30 262 56 248 L46 392 L-42 392 Z', c.metal, area('M-52 250 L-14 256 L-10 392 L-46 392 Z', shade(c.metal, -0.5), 0.7) + stroke('M30 268 L26 376', shade(c.metal, 0.55), 6, 0.8) + stroke('M-50 300 Q4 316 54 298', c.trim, 10) + stroke('M-46 352 Q4 366 48 350', c.trim, 10), { line: 9 })), { length: 380 })
}
function armSlim(c) {
  const d = 'M-34 -26 C-50 0 -46 60 -38 104 C-36 134 -34 160 -30 184 C-26 214 -22 246 -18 274 L20 274 C24 244 32 210 32 182 C36 154 38 130 38 104 C44 60 46 4 32 -26 C10 -40 -14 -40 -34 -26 Z'
  return P([-58, -46, 114, 330], piece(d, c.skin,
    area('M-60 90 L-10 90 C-16 160 -14 220 -8 290 L-60 290 Z', shade(c.skin, -0.34), 0.75)
    + stroke('M22 150 C24 170 18 190 14 200', shade(c.skin, 0.45), 5, 0.7)
    + area('M-60 -50 L60 -50 L58 92 C46 112 30 106 14 116 C-4 124 -22 112 -60 116 Z', c.coat) + weave(c, -60, 92)
    + area('M-60 -50 L-14 -50 C-26 10 -26 70 -14 126 L-60 126 Z', shade(c.coat, -0.42), 0.85)
    + area('M16 -40 C34 -10 34 40 24 86 L60 84 L56 -40 Z', shade(c.coat, 0.2), 0.7)
    + brush([-6, 4], [10, 40], [-4, 88], 4, shade(c.coat, -0.66)) + brush([-34, 30], [-12, 46], [16, 40], 4, shade(c.coat, -0.66)) + brush([-30, 66], [-4, 84], [26, 72], 4, shade(c.coat, -0.66))
    + stroke('M-60 116 C-22 112 -4 124 14 116 C30 106 46 112 58 92', INK, 7)
    + area('M-40 188 C-10 200 14 198 40 184 L30 292 L-30 292 Z', c.wrap) + area('M-40 188 L-6 196 L-6 292 L-34 292 Z', shade(c.wrap, -0.36), 0.7)
    + [208, 228, 249].map((y, i) => stroke(`M-34 ${y + (i % 2 ? 7 : -3)} Q0 ${y + 8} 34 ${y + (i % 2 ? -5 : 7)}`, shade(c.wrap, -0.62), 4)).join('') + stroke('M-36 190 Q0 204 36 186', INK, 5)), { length: 266 })
}
function armHeavy(c) {
  const d = 'M-50 -30 C-72 4 -68 70 -54 112 C-54 150 -54 176 -46 200 C-40 226 -34 250 -30 274 L32 274 C40 248 50 222 52 192 C58 160 56 134 54 110 C66 66 68 0 48 -30 C16 -48 -20 -48 -50 -30 Z'
  return P([-82, -58, 162, 344], piece(d, c.skin,
    area('M-90 -50 L-20 -50 C-38 40 -34 120 -14 180 L-14 290 L-90 290 Z', shade(c.skin, -0.36), 0.75)
    + brush([-20, 40], [22, 74], [40, 24], 5, shade(c.skin, -0.6)) + stroke('M30 0 C42 26 42 54 34 76', shade(c.skin, 0.4), 7, 0.7) + brush([-34, 112], [0, 128], [34, 112], 4, shade(c.skin, -0.6))
    + piece('M-58 150 C-20 166 26 164 60 144 L40 288 L-40 288 Z', c.metal, area('M-60 140 L-16 150 L-12 290 L-50 290 Z', shade(c.metal, -0.5), 0.7) + stroke('M36 168 L26 262', shade(c.metal, 0.55), 7, 0.8) + stroke('M-54 186 Q0 204 56 180', c.trim, 11) + stroke('M-44 244 Q0 258 44 240', c.trim, 9), { line: 9 })
    + stroke('M-54 -6 Q-2 22 54 -8', c.trim, 13) + stroke('M-54 2 Q-2 30 54 0', INK, 4)), { length: 266 })
}

// ---------------------------------------------------------------- hands and feet
const handColors = (c) => (c.glove ? c.glove : c.skin)
function fist(c, k = 1) {
  const s = handColors(c), d = 'M-20 -8 C-30 6 -30 34 -18 46 C-4 56 24 56 36 46 C46 34 46 8 34 -4 C18 -14 -6 -14 -20 -8 Z'
  return P([-44 * k, -26 * k, 100 * k, 94 * k], `<g transform="scale(${k})">` + piece(d, s,
    area('M-40 -20 L-2 -20 C-12 10 -10 40 4 64 L-40 64 Z', shade(s, -0.36), 0.7) + area('M14 -14 C30 -8 38 8 36 24 L52 20 L44 -18 Z', shade(s, 0.3), 0.7)
    + brush([6, 30], [8, 42], [6, 54], 3) + brush([20, 28], [22, 40], [20, 52], 3) + brush([-6, 32], [-6, 42], [-6, 52], 3)
    + piece('M-14 6 C2 0 22 4 26 14 C26 24 10 26 -8 24 Z', s, area('M-14 16 L26 18 L24 30 L-14 30 Z', shade(s, -0.3), 0.6), { line: 6 })) + '</g>')
}
function open(c, k = 1) {
  const s = handColors(c)
  const f = (d) => piece(d, s, '', { line: 9 })
  return P([-44 * k, -30 * k, 100 * k, 128 * k], `<g transform="scale(${k})">` + f('M14 26 C28 44 38 62 42 76 C36 84 28 82 24 74 L4 40 Z') + f('M2 32 C10 52 18 74 18 88 C12 96 4 94 2 84 L-8 40 Z') + f('M-10 30 C-6 52 -4 72 -6 84 C-14 90 -20 86 -20 76 L-22 36 Z')
    + piece('M-20 -8 C-28 8 -28 30 -20 44 C-6 52 14 48 24 36 C30 22 26 4 18 -6 C4 -14 -10 -14 -20 -8 Z', s, area('M-40 -20 L-6 -20 C-14 10 -14 34 -6 60 L-40 60 Z', shade(s, -0.36), 0.65) + brush([-10, 30], [4, 24], [14, 10], 3))
    + f('M14 0 C28 -2 42 8 46 18 C44 28 36 28 30 24 L14 18 Z') + '</g>')
}
function foot(c, k = 1) {
  const d = 'M-28 -20 C-34 2 -36 22 -30 34 L78 34 C88 26 84 10 66 4 C48 0 34 -8 26 -22 C10 -30 -12 -30 -28 -20 Z', s = c.shoe
  return P([-50 * k, -38 * k, 148 * k, 88 * k], `<g transform="scale(${k})">` + piece(d, s,
    area('M-50 -30 L-8 -30 C-14 0 -8 20 4 40 L-50 40 Z', shade(s, -0.45), 0.7) + stroke('M36 0 C52 6 64 8 70 14', shade(s, 0.4), 6, 0.8) + area('M-40 26 L96 26 L96 40 L-40 40 Z', shade(s, -0.6)) + brush([44, 4], [40, 14], [44, 26], 4) + stroke('M-32 -8 Q0 6 28 -12', c.trim, 8)) + '</g>')
}

// ---------------------------------------------------------------- trunk
function chestSlim(c) {
  const d = 'M-50 16 C-56 -34 -80 -100 -78 -156 C-76 -196 -52 -222 -18 -232 L28 -234 C54 -224 72 -200 76 -164 C80 -128 62 -92 56 -56 C52 -30 52 -6 50 16 C18 28 -22 28 -50 16 Z'
  return P([-98, -252, 194, 290], piece(d, c.coat,
    weave(c, -260, 180) + area('M-100 -250 L-34 -250 C-54 -170 -40 -80 -14 40 L-100 40 Z', shade(c.coat, -0.44), 0.85)
    + area('M52 -220 C74 -190 74 -150 58 -110 C52 -90 48 -60 48 -30 L90 -30 L96 -220 Z', shade(c.coat, 0.2), 0.75)
    + area('M-8 -240 L36 -240 C48 -190 52 -140 40 -96 C22 -140 4 -190 -8 -240 Z', c.under)
    + stroke('M4 -200 Q26 -186 46 -196', shade(c.under, 0.25), 4, 0.6) + stroke('M14 -172 Q32 -160 48 -168', shade(c.under, 0.25), 4, 0.6)
    + piece('M-28 -240 C-10 -180 12 -120 48 -84 L38 -50 C-2 -96 -34 -160 -50 -232 Z', c.trim, area('M-50 -232 C-34 -160 -2 -96 38 -50 L30 -46 C-14 -96 -46 -160 -60 -232 Z', shade(c.trim, -0.4), 0.8), { line: 7 })
    + piece('M30 -240 C52 -200 60 -150 50 -92 L42 -84 C44 -140 36 -190 18 -240 Z', c.trim, '', { line: 6 })
    + brush([-46, -130], [-14, -92], [-28, -20], 6, shade(c.coat, -0.7)) + brush([-20, -90], [4, -56], [-8, 6], 5, shade(c.coat, -0.7)) + brush([18, -56], [28, -30], [20, 8], 4, shade(c.coat, -0.7)) + brush([-66, -170], [-40, -164], [-30, -140], 4, shade(c.coat, -0.7)) + brush([-52, -40], [-34, -20], [-36, 10], 4)))
}
function chestHeavy(c) {
  const d = 'M-72 18 C-84 -40 -112 -100 -110 -160 C-106 -206 -74 -232 -28 -240 L34 -242 C76 -232 104 -200 108 -158 C112 -110 92 -70 84 -30 C80 -10 80 4 76 18 C30 32 -30 32 -72 18 Z'
  const plate = 'M-92 -190 C-60 -222 60 -226 96 -186 C104 -140 90 -96 70 -64 C30 -40 -30 -40 -64 -62 C-90 -96 -100 -140 -92 -190 Z'
  return P([-130, -262, 260, 306], piece(d, c.coat,
    weave(c, -260, 180) + area('M-140 -260 L-50 -260 C-70 -170 -56 -70 -30 50 L-140 50 Z', shade(c.coat, -0.44), 0.85)
    + piece(plate, c.metal, area('M-110 -230 L-30 -230 C-48 -160 -40 -90 -16 -30 L-110 -30 Z', shade(c.metal, -0.5), 0.8) + area('M56 -214 C86 -190 90 -150 74 -108 L110 -110 L110 -220 Z', shade(c.metal, 0.4), 0.75)
      + stroke('M-84 -176 Q4 -150 92 -174', INK, 6) + stroke('M-80 -120 Q4 -92 84 -118', INK, 6) + brush([10, -210], [16, -130], [6, -50], 5)
      + stroke('M-88 -186 C-58 -214 58 -218 92 -182', c.trim, 11) + [-60, -10, 44].map((x) => `<circle cx="${x}" cy="${-148 + Math.abs(x) * -0.05}" r="6" fill="${c.trim}" stroke="${INK}" stroke-width="4"/>`).join(''), { line: 10 })
    + brush([-52, -40], [-10, -24], [40, -40], 5) + brush([-20, -34], [-10, -8], [-24, 20], 5) + brush([34, -34], [42, -10], [32, 16], 5)))
}
function shoulder(c) {
  return P([-86, -66, 172, 150], piece('M-70 40 C-74 -10 -50 -50 0 -52 C48 -52 72 -12 70 36 C40 60 -40 62 -70 40 Z', c.metal,
    area('M-90 -60 L-22 -60 C-40 -20 -38 30 -22 70 L-90 70 Z', shade(c.metal, -0.5), 0.8) + stroke('M20 -36 C44 -26 52 -4 52 16', shade(c.metal, 0.6), 9, 0.85) + stroke('M-68 34 Q0 60 68 30', c.trim, 13) + stroke('M-66 8 Q0 34 66 4', INK, 6)))
}
function hips(c, k = 1) {
  const d = 'M-54 -44 C-60 -10 -64 24 -54 50 C-20 66 24 66 56 48 C62 20 58 -14 52 -46 C16 -56 -22 -54 -54 -44 Z'
  return P([-78 * k, -64 * k, 156 * k, 136 * k], `<g transform="scale(${k} 1)">` + piece(d, c.pants,
    weave(c, -60, 80, 1) + area('M-80 -60 L-20 -60 C-34 0 -26 40 -10 70 L-80 70 Z', shade(c.pants, -0.42), 0.8) + brush([0, 10], [6, 36], [-4, 60], 5)
    + piece('M-60 -46 C-20 -36 20 -36 60 -48 L62 -8 C22 6 -22 6 -62 -4 Z', c.sash, area('M-70 -50 L-16 -42 L-18 6 L-70 4 Z', shade(c.sash, -0.42), 0.8) + stroke('M-60 -28 Q0 -14 62 -30', shade(c.sash, -0.6), 5) + stroke('M20 -36 Q44 -38 58 -42', shade(c.sash, 0.4), 5, 0.8), { line: 8 })
    + (k > 1 ? `<circle cx="22" cy="-20" r="21" fill="${c.trim}" stroke="${INK}" stroke-width="7"/><circle cx="22" cy="-20" r="9" fill="${shade(c.trim, -0.5)}"/>` : piece('M14 -40 C32 -46 44 -30 40 -14 C34 0 16 0 10 -12 C6 -24 8 -34 14 -40 Z', c.sash, brush([16, -30], [28, -22], [32, -10], 4), { line: 7 }))) + '</g>')
}
function flap(c, front) {
  const d = front ? 'M-30 -8 C-34 40 -30 90 -22 134 L6 148 L36 128 C42 86 42 36 36 -8 Z' : 'M-38 -8 C-52 40 -58 92 -52 136 L-18 148 L16 134 C24 90 26 40 24 -8 Z'
  return P([-74, -22, 130, 184], piece(d, c.coat,
    weave(c, -260, 180) + area('M-80 -20 L-6 -20 C-18 40 -18 100 -8 160 L-80 160 Z', shade(c.coat, -0.42), 0.8) + brush([4, 20], [12, 70], [2, 122], 5, shade(c.coat, -0.7)) + stroke(front ? 'M-26 120 L6 134 L38 114' : 'M-56 122 L-18 134 L18 120', c.trim, 9)))
}

// ---------------------------------------------------------------- heads
const skull = 'M-40 -34 C-26 -14 4 -2 28 -4 C44 -8 53 -26 56 -44 C58 -50 66 -54 68 -61 C67 -68 60 -76 60 -90 C62 -134 30 -160 -10 -158 C-54 -154 -74 -116 -66 -80 C-62 -58 -52 -44 -40 -34 Z'
const jaw = 'M-44 -40 C-34 -12 0 6 32 2 C52 -2 60 -24 62 -44 C64 -50 72 -54 74 -61 C72 -70 64 -76 64 -92 C64 -136 30 -160 -10 -158 C-56 -154 -78 -116 -70 -80 C-66 -60 -54 -48 -44 -40 Z'
const moods = {
  calm: { lid: 0, brow: [0, 0], mouth: 'M34 -29 Q44 -25 52 -31' },
  fierce: { lid: 3, brow: [7, -7], mouth: 'teeth' },
  hurt: { shut: 1, brow: [-8, 6], mouth: 'cry' },
  blink: { shut: 2, brow: [0, 0], mouth: 'M34 -29 Q44 -25 52 -31' },
  smile: { lid: 1, brow: [-3, 2], mouth: 'M30 -32 Q44 -18 54 -36' },
  // What a story needs on a face: words, worry, wonder.
  talk: { lid: 0, brow: [-2, 0], mouth: 'talk' },
  sad: { lid: 4, brow: [-9, 7], mouth: 'M34 -25 Q44 -33 53 -26' },
  awe: { lid: -4, brow: [-8, -8], mouth: 'round' },
}
function eye(x, y, w, h, c, m, far) {
  if (m.shut === 1) return stroke(far ? `M${x - w * .5} ${y - 7} L${x + w * .5} ${y} L${x - w * .4} ${y + 7}` : `M${x + w * .55} ${y - 8} L${x - w * .5} ${y} L${x + w * .5} ${y + 8}`, INK, 6)
  if (m.shut) return stroke(`M${x - w * .6} ${y} Q${x} ${y + 8} ${x + w * .6} ${y - 1}`, INK, 6)
  const top = -h * .55 + m.lid
  return `<path d="M${x - w * .6} ${y + 1} Q${x - w * .2} ${y + top - 4} ${x + w * .6} ${y + top + 5} L${x + w * .5} ${y + h * .4} Q${x} ${y + h * .62} ${x - w * .6} ${y + 1}Z" fill="#fff8ea"/>
<ellipse cx="${x + w * .12}" cy="${y + 1}" rx="${w * .27}" ry="${h * .47}" fill="${c.iris}"/><ellipse cx="${x + w * .14}" cy="${y + 1}" rx="${w * .13}" ry="${h * .3}" fill="${INK}"/><circle cx="${x + w * .24}" cy="${y - h * .18}" r="3.4" fill="#fff"/>
<path d="M${x - w * .8} ${y + 3} Q${x - w * .2} ${y + top - 12} ${x + w * .72} ${y + top + 6} Q${x} ${y + top - 1} ${x - w * .8} ${y + 3}Z" fill="${INK}"/>`
}
function face(c, m, heavy) {
  const by = -104, [i, o] = m.brow
  return eye(23, -78, 23, 22, c, m, false) + eye(51, -78, 13, 20, c, m, true)
    + brush([4, by + o], [18, by - 5], [38, by + 5 + i], heavy ? 7 : 5, c.brow) + brush([46, by + 5 + i], [54, by - 2], [62, by + 2 + o], heavy ? 5 : 4, c.brow)
    + brush([61, -70], [66, -62], [58, -55], 2.5)
    + (m.mouth === 'teeth' ? `<path d="M28 -36 Q42 -42 56 -36 L54 -22 Q42 -18 31 -23Z" fill="#fff6e6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${stroke('M31 -29 L55 -29 M39 -37 L40 -21 M47 -38 L48 -21', INK, 2.5)}`
      : m.mouth === 'talk' ? `<path d="M33 -36 Q44 -39 55 -35 Q54 -17 43 -16 Q34 -19 33 -36Z" fill="#5a1626" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M36 -34 Q44 -36 53 -33 L52 -29 L37 -30Z" fill="#fff6e6"/>`
      : m.mouth === 'round' ? `<ellipse cx="45" cy="-26" rx="7" ry="9" fill="#5a1626" stroke="${INK}" stroke-width="5"/>`
      : m.mouth === 'cry' ? `<path d="M34 -36 Q46 -44 55 -34 Q54 -16 42 -16 Q34 -20 34 -36Z" fill="#5a1626" stroke="${INK}" stroke-width="5"/><path d="M38 -22 Q44 -26 50 -21 L44 -17Z" fill="#e2616a"/>` : stroke(m.mouth, INK, 5))
}
const skinShade = (c) => area('M-90 -170 L-20 -170 C-40 -110 -30 -50 10 10 L-90 10 Z', shade(c.skin, -0.3), 0.7) + area('M-10 -130 L74 -130 L74 -110 C40 -102 10 -104 -10 -112 Z', shade(c.skin, -0.36), 0.6) + area('M6 -4 C30 0 50 -10 58 -30 L70 -10 L30 14 Z', shade(c.skin, -0.3), 0.6)
const ear = (c) => piece('M-26 -84 C-40 -92 -48 -76 -42 -60 C-38 -48 -26 -48 -22 -58 Z', c.skin, area('M-38 -78 C-30 -80 -28 -68 -34 -60 Z', shade(c.skin, -0.5), 0.8), { line: 6 })
const lock = (d, c, hi = '') => piece(d, c.hair, area('M-120 -220 L-30 -220 C-50 -140 -50 -80 -40 -20 L-120 -20 Z', shade(c.hair, -0.4), 0.6) + hi, { line: 9 })
const sheen = (c, d) => stroke(d, shade(c.hair, 0.32), 7, 0.8)
const band = (c) => piece('M-70 -112 C-30 -128 30 -132 66 -116 L66 -98 C30 -112 -30 -108 -70 -92 Z', c.cloth, area('M-80 -120 L-24 -130 L-26 -100 L-80 -84 Z', shade(c.cloth, -0.4), 0.8) + stroke('M10 -120 Q40 -122 60 -112', shade(c.cloth, 0.5), 5, 0.8), { line: 8 })

export const heads = {
 // Short unruly hair under the band, a freckled nose.
  pal: (c, m) => piece(skull, c.skin, skinShade(c) + [[8, -58], [18, -62], [26, -55], [14, -52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${shade(c.skin, -0.45)}"/>`).join('')) + face(c, m) + ear(c)
    + lock('M-66 -76 C-84 -84 -92 -112 -78 -126 C-92 -140 -84 -166 -62 -168 C-58 -190 -28 -198 -14 -186 C2 -204 34 -200 38 -182 C60 -184 76 -164 68 -146 C80 -134 74 -118 68 -112 C40 -128 -20 -130 -46 -108 C-52 -96 -48 -80 -52 -66 Z', c, sheen(c, 'M-40 -160 Q0 -182 38 -160') + brush([-60, -160], [-44, -140], [-52, -116], 4) + brush([-10, -186], [0, -160], [-8, -132], 4) + brush([34, -182], [40, -160], [32, -134], 4))
    + band(c)
    + lock('M4 -132 C-4 -118 0 -104 12 -96 C12 -108 20 -114 30 -116 C34 -106 44 -100 56 -100 C56 -118 44 -138 24 -140 C14 -140 8 -138 4 -132 Z', c, brush([22, -138], [26, -122], [22, -108], 3)),

  scarf: (c, m) => lock('M-20 -170 C-70 -176 -96 -130 -84 -84 C-78 -56 -62 -36 -46 -30 C-52 -56 -48 -84 -30 -96 Z', c)
    + piece(skull, c.skin, skinShade(c) + area('M4 -58 C14 -62 26 -60 30 -54 C22 -48 10 -48 4 -58Z', '#e8745a', 0.35)) + face(c, m) + ear(c)
    + lock('M-70 -104 C-78 -150 -44 -186 4 -184 C48 -182 74 -152 70 -116 C40 -132 -20 -132 -70 -104 Z', c, sheen(c, 'M-30 -160 Q6 -176 40 -156') + brush([-40, -178], [-30, -150], [-46, -116], 4) + brush([20, -184], [30, -160], [20, -124], 4))
    + band(c)
    // Fringe falls over the band
    + lock('M-22 -138 C-30 -112 -28 -94 -16 -80 C-10 -98 0 -108 10 -116 C10 -108 16 -102 26 -98 C28 -106 34 -114 44 -118 C46 -108 52 -100 62 -96 C62 -120 50 -146 20 -152 C2 -154 -14 -150 -22 -138 Z', c, sheen(c, 'M-4 -136 Q14 -146 36 -134') + brush([10, -146], [14, -130], [10, -112], 3) + brush([40, -140], [46, -130], [44, -116], 3))
    + lock('M-44 -108 C-50 -80 -46 -56 -34 -34 C-28 -50 -24 -72 -26 -96 Z', c),
  horns: (c, m) => piece(jaw, c.skin, skinShade(c)) + face(c, m, true)
    // Beard
    + lock('M-44 -62 C-44 -20 -20 16 26 26 C56 28 72 0 68 -34 C60 -44 50 -46 42 -42 C30 -48 16 -44 8 -34 C-6 -40 -22 -52 -30 -70 Z', c, brush([0, -20], [10, 4], [24, 20], 5) + brush([30, -22], [38, 0], [40, 20], 4) + brush([54, -26], [58, -10], [52, 8], 4))
    + (m.mouth === 'teeth' || m.mouth === 'cry' || m.mouth === 'talk' || m.mouth === 'round' ? `<path d="M30 -34 Q44 -40 56 -33 Q54 -20 43 -18 Q32 -20 30 -34Z" fill="#fff6e6" stroke="${INK}" stroke-width="5"/>` : stroke('M32 -30 Q44 -34 56 -29', INK, 6))
    + piece('M-80 -96 C-82 -150 -44 -186 4 -184 C52 -182 80 -146 76 -98 C60 -108 48 -110 40 -108 L36 -92 L24 -108 C-10 -112 -50 -106 -80 -96 Z', c.metal, area('M-100 -190 L-30 -190 C-50 -150 -46 -120 -34 -96 L-100 -90 Z', shade(c.metal, -0.5), 0.8) + stroke('M20 -170 C48 -164 62 -142 64 -122', shade(c.metal, 0.6), 9, 0.9) + stroke('M-80 -104 C-46 -118 40 -122 76 -106', c.trim, 13) + brush([0, -184], [10, -150], [4, -116], 5))
    + piece('M-52 -150 C-90 -150 -122 -178 -124 -226 C-108 -204 -84 -196 -54 -192 C-36 -186 -34 -156 -52 -150 Z', c.bone, area('M-130 -230 L-90 -180 L-40 -150 L-60 -140 L-130 -170 Z', shade(c.bone, -0.45), 0.7) + brush([-92, -186], [-86, -172], [-92, -160], 4) + brush([-72, -188], [-66, -174], [-70, -156], 4))
    + piece('M36 -166 C62 -176 88 -200 90 -240 C104 -206 96 -160 62 -140 C44 -136 28 -152 36 -166 Z', c.bone, area('M30 -150 L80 -170 L104 -200 L100 -140 L40 -130 Z', shade(c.bone, -0.45), 0.6)),
  ninja: (c, m) => piece(skull, c.skin, skinShade(c)) + face(c, m)
    // Fox half-mask pushed up, cowl around the jaw
    + piece('M-72 -90 C-80 -150 -44 -182 2 -180 C46 -178 70 -148 68 -112 C40 -122 6 -120 -12 -106 C-22 -80 -20 -50 0 -34 C20 -26 44 -24 58 -30 C52 0 22 8 -8 -2 C-44 -14 -66 -48 -72 -90 Z', c.cloth, area('M-100 -190 L-34 -190 C-56 -120 -48 -50 -4 10 L-100 10 Z', shade(c.cloth, -0.44), 0.8) + stroke('M8 -168 C36 -162 54 -144 58 -128', shade(c.cloth, 0.4), 7, 0.8) + brush([-40, -130], [-24, -80], [-34, -40], 5, shade(c.cloth, -0.7)) + brush([-8, -20], [16, -14], [44, -20], 4))
    + piece('M-34 -150 C-20 -176 30 -176 58 -150 C78 -138 90 -126 92 -116 C76 -112 60 -112 48 -118 C24 -128 -10 -128 -34 -150 Z', '#f4ead6', area('M-40 -150 L40 -124 L90 -112 L60 -104 L-40 -130 Z', '#c9a58c', 0.7) + `<path d="M8 -152 Q22 -158 34 -146 Q20 -142 8 -152Z" fill="${INK}"/><path d="M76 -128 Q88 -126 92 -116 L82 -116Z" fill="${INK}"/>` + stroke('M44 -160 L58 -140 M34 -166 L44 -152', c.trim, 6), { line: 8 })
    + piece('M-34 -152 C-50 -184 -48 -212 -40 -222 C-20 -210 -4 -190 0 -168 Z', '#f4ead6', area('M-32 -166 L-36 -206 L-14 -176 Z', c.trim), { line: 8 }) + piece('M22 -168 C26 -196 40 -214 52 -220 C60 -200 58 -178 50 -160 Z', '#f4ead6', area('M34 -170 L48 -204 L48 -170 Z', c.trim), { line: 8 }),
  straw: (c, m) => lock('M-30 -150 C-76 -140 -84 -90 -74 -40 C-70 -10 -62 10 -50 24 C-44 -10 -40 -50 -26 -80 Z', c, brush([-60, -80], [-56, -30], [-54, 6], 4)) + piece(skull, c.skin, skinShade(c)) + face(c, m) + ear(c)
    + lock('M-30 -120 C-36 -90 -32 -62 -20 -44 C-14 -64 -8 -88 -10 -118 Z', c) + lock('M10 -122 C6 -104 10 -92 18 -84 C24 -98 30 -108 44 -116 Z', c)
    + piece('M-132 -92 C-90 -112 -50 -176 -2 -206 C44 -178 88 -128 122 -100 C70 -84 -70 -76 -132 -92 Z', c.straw, area('M-140 -90 L-10 -210 C-40 -160 -50 -120 -30 -80 L-140 -70 Z', shade(c.straw, -0.4), 0.7) + [-100, -64, -30, 0, 30, 62, 92].map((x) => stroke(`M-2 -204 L${x} -86`, shade(c.straw, -0.55), 3.5, 0.8)).join('') + stroke('M-104 -108 C-50 -96 50 -100 96 -118', shade(c.straw, -0.6), 5) + stroke('M-60 -146 C-26 -136 24 -138 56 -150', c.trim, 11) + stroke('M12 -186 L70 -132', shade(c.straw, 0.5), 7, 0.7))
    + stroke('M-30 -88 C-30 -50 -8 -8 22 0', c.trim, 6),
  plume: (c, m) => lock('M-20 -168 C-72 -172 -94 -124 -82 -80 C-78 -56 -60 -40 -44 -40 C-46 -70 -40 -90 -24 -100 Z', c) + piece(skull, c.skin, skinShade(c) + stroke('M12 -58 L26 -50 M20 -64 L32 -56', c.trim, 6)) + face(c, m) + ear(c)
    // Swept flame hair
    + lock('M-66 -96 C-96 -110 -130 -150 -140 -196 C-116 -176 -96 -170 -80 -172 C-92 -196 -92 -226 -78 -252 C-66 -222 -44 -204 -22 -200 C-20 -222 -8 -240 12 -250 C10 -226 22 -206 46 -194 C70 -178 76 -150 70 -118 C40 -132 -26 -130 -66 -96 Z', c, sheen(c, 'M-50 -168 Q-10 -190 40 -168') + brush([-90, -170], [-70, -140], [-50, -118], 5) + brush([-30, -200], [-20, -160], [-24, -124], 5) + brush([20, -206], [30, -170], [24, -130], 4) + area('M-140 -196 L-90 -150 L-100 -176 Z M-78 -252 L-60 -206 L-84 -210 Z M12 -250 L16 -210 L-6 -216 Z', shade(c.hair, 0.5), 0.8))
    + band(c),
  helm: (c, m) => piece(jaw, c.skin, skinShade(c)) + face(c, m, true)
    + piece('M-78 -60 C-90 -140 -50 -188 4 -186 C56 -184 84 -142 78 -92 L62 -98 C40 -110 6 -110 -8 -100 L-14 -44 C-18 -22 -30 -10 -46 -14 C-64 -24 -74 -40 -78 -60 Z', c.metal, area('M-100 -190 L-34 -190 C-56 -130 -50 -70 -34 0 L-100 0 Z', shade(c.metal, -0.5), 0.8) + stroke('M22 -172 C50 -164 66 -140 68 -116', shade(c.metal, 0.6), 9, 0.9) + stroke('M76 -100 C44 -120 6 -118 -10 -106 L-18 -44', c.trim, 11) + [-50, -30].map((x, i) => `<circle cx="${x}" cy="${-62 + i * 26}" r="6" fill="${c.trim}" stroke="${INK}" stroke-width="4"/>`).join(''))
    + piece('M-86 -128 C-84 -190 -40 -224 12 -220 C44 -216 66 -196 72 -172 C40 -196 0 -196 -26 -178 C-48 -164 -56 -140 -56 -112 Z', c.cloth, area('M-100 -100 L-50 -200 L-30 -180 L-60 -110 Z', shade(c.cloth, -0.45), 0.8) + [-60, -34, -4, 26].map((x, i) => brush([x - 6, -196 - i * 5], [x + 4, -186], [x + 8, -170 - i * 4], 4)).join('')),
}

// ---------------------------------------------------------------- cloth strips (rope-skinned)
function tail(c) {
  const d = 'M-14 -10 C-34 50 -42 130 -34 200 C-30 250 -14 300 4 344 C8 300 18 280 30 262 C44 200 42 110 16 -10 Z'
  return P([-54, -20, 110, 376], piece(d, c.hair, area('M-60 -20 L-6 -20 C-24 80 -22 180 4 344 L-60 344 Z', shade(c.hair, -0.4), 0.7) + stroke('M12 60 C24 120 24 180 16 230', shade(c.hair, 0.32), 9, 0.8) + brush([-2, 30], [-8, 150], [4, 300], 5) + brush([-22, 120], [-20, 200], [-4, 290], 4), { line: 9 }), { length: 330 })
}
function ribbon(c, color, w, h) {
  const d = `M${-w} 0 C${-w * 1.06} ${h * .3} ${-w * .94} ${h * .6} ${-w} ${h * .9} L${-w * .5} ${h} L${-w * .28} ${h * .925} L${w * .1} ${h * .99} L${w * .34} ${h * .92} L${w * .8} ${h * .975} L${w} ${h * .88} C${w * .94} ${h * .6} ${w * 1.06} ${h * .3} ${w} 0 Z`
  const folds = [0.08, 0.24, 0.4, 0.58, 0.74].map((t, i) => brush([-w * .8 + i % 2 * w * .4, h * t], [w * .2, h * (t + .1)], [w * .6 - i % 2 * w * .3, h * (t + .19)], w * .11, shade(color, -0.62), 0.9) + brush([w * .5 - i % 3 * w * .3, h * (t + .02)], [w * .75, h * (t + .1)], [w * .3, h * (t + .16)], w * .09, shade(color, 0.42), 0.75)).join('')
  return P([-w - 12, -8, w * 2 + 24, h + 20], piece(d, color, area(`M${-w * 1.2} 0 L${-w * .38} 0 C${-w * .1} ${h * .3} ${-w * .7} ${h * .6} ${-w * .34} ${h} L${-w * 1.2} ${h} Z`, shade(color, -0.42), 0.8) + folds
    + stroke(`M${-w * .84} ${h * .84} L${w * .84} ${h * .82}`, shade(color, -0.55), 5), { line: 10 }), { length: h })
}
function collar(c, k = 1) {
  return P([-86 * k, -50 * k, 168 * k, 104 * k], `<g transform="scale(${k})">` + piece('M-62 -18 C-40 -40 34 -42 58 -20 C68 0 62 24 40 32 C10 44 -40 42 -62 26 C-74 12 -72 -6 -62 -18 Z', c.scarf,
    area('M-90 -50 L-18 -50 C-34 -10 -30 20 -10 50 L-90 50 Z', shade(c.scarf, -0.44), 0.8) + brush([-58, -8], [0, 14], [58, -8], 6, shade(c.scarf, -0.66)) + brush([-56, 12], [-4, 32], [48, 14], 5, shade(c.scarf, -0.66)) + stroke('M10 -28 Q40 -28 50 -14', shade(c.scarf, 0.45), 7, 0.8)) + '</g>')
}

const skins = { warm: '#f0b48c', tan: '#d18f64', deep: '#8a5238', pale: '#f3c6a6', brown: '#a96a45' }
/** Order follows the fighter list in the rules: Szarfa, Byk, Lis, Żuraw, Iskra, Mur. */
export const cast = [
  { id: 'scarf', heavy: false, c: { skin: skins.warm, hair: '#2a2438', brow: '#1d1828', iris: '#c8741c', coat: '#b23a34', under: '#2c2536', trim: '#f0dfbe', pants: '#38406e', wrap: '#e6d8be', shoe: '#3b2f3a', sash: '#e8b24a', scarf: '#d8302a', cloth: '#d8302a' } },
  // The second hero of the campaign.
  { id: 'pal', heavy: false, c: { skin: skins.tan, hair: '#5a3a26', brow: '#3a2418', iris: '#4a7a4c', coat: '#4a6a4c', under: '#e4d6b8', trim: '#e6c9a0', pants: '#5a4634', wrap: '#d9c7a4', shoe: '#33281f', sash: '#a8502e', scarf: '#f0c23c', cloth: '#f0c23c' } },
  { id: 'bull', heavy: true, c: { skin: skins.brown, hair: '#3a2620', brow: '#2a1a16', iris: '#7fb2a8', coat: '#5c3a30', under: '#2c2536', trim: '#e0a63e', pants: '#4a3b40', wrap: '#c7b293', shoe: '#2e2528', sash: '#8d3f2a', scarf: '#2f9c94', cloth: '#2f9c94', metal: '#6d8288', bone: '#ecdcba' } },
  { id: 'fox', heavy: false, c: { skin: skins.pale, hair: '#c4622a', brow: '#7a3516', iris: '#3f9a5c', coat: '#3f4a52', under: '#262430', trim: '#e07a32', pants: '#2f343f', wrap: '#b9c0b4', shoe: '#2a2630', sash: '#e07a32', scarf: '#e0862e', cloth: '#4a5a60' } },
  { id: 'crane', heavy: false, c: { skin: skins.tan, hair: '#4a4452', brow: '#33303c', iris: '#5a6ca8', coat: '#dcd6c8', under: '#35405c', trim: '#3f6ea0', pants: '#4c5e84', wrap: '#efe6d2', shoe: '#4a3a34', sash: '#3f6ea0', scarf: '#4c86c4', cloth: '#4c86c4', straw: '#d9b566' } },
  { id: 'spark', heavy: false, c: { skin: skins.deep, hair: '#e2572c', brow: '#7c2a14', iris: '#e8b23a', coat: '#5a2f6c', under: '#2a1f36', trim: '#f2b53c', pants: '#3a2a4c', wrap: '#e9cfa2', shoe: '#33243a', sash: '#f2b53c', scarf: '#b04ad0', cloth: '#f2b53c' } },
  { id: 'wall', heavy: true, c: { skin: skins.tan, hair: '#3c3a40', brow: '#2c2a30', iris: '#8a93a8', coat: '#3c5146', under: '#26302c', trim: '#d9c48a', pants: '#3a4440', wrap: '#c4bfa8', shoe: '#2b2c2c', sash: '#a34a34', scarf: '#5fa05a', cloth: '#a34a34', metal: '#8a8578', bone: '#e4d8bc' } },
]
export function parts({ id, heavy, c }) {
  const out = {
    leg: heavy ? legHeavy(c) : legSlim(c), arm: heavy ? armHeavy(c) : armSlim(c),
    fist: fist(heavy ? { ...c, glove: shade(c.metal, -0.15) } : c, heavy ? 1.3 : 1), open: open(heavy ? { ...c, glove: shade(c.metal, -0.15) } : c, heavy ? 1.25 : 1), foot: foot(c, heavy ? 1.2 : 1),
    chest: heavy ? chestHeavy(c) : chestSlim(c), hips: hips(c, heavy ? 1.35 : 1), flapF: flap(c, true), flapB: flap(c, false),
    collar: collar(c, heavy ? 1.2 : 1), scarf: ribbon(c, c.scarf, 34, 900), sash: ribbon(c, c.sash, 15, 200),
  }
  if (heavy) out.shoulder = shoulder(c)
  if (id === 'scarf') out.tail = tail(c)
  if (id === 'scarf' || id === 'spark' || id === 'pal') out.bandTail = ribbon(c, c.cloth, 11, 170)
  const box = { scarf: [-108, -204, 196, 224], pal: [-108, -214, 200, 234], horns: [-144, -256, 266, 300], ninja: [-104, -240, 214, 260], straw: [-150, -222, 290, 262], plume: [-158, -268, 250, 290], helm: [-108, -240, 204, 262] }
  const kind = { scarf: 'scarf', pal: 'pal', bull: 'horns', fox: 'ninja', crane: 'straw', spark: 'plume', wall: 'helm' }[id]
  for (const m in moods) out['head_' + m] = P(box[kind], heads[kind](c, moods[m]))
  return Object.assign(out, turning(kind, heavy, c))
}
export { P, armHeavy, armSlim, ear, face, fist, flap, foot, hips, jaw, moods, open, ribbon, skinShade, skull }
