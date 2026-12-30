import { INK, area, brush, piece, shade, stroke, uid } from './ink.mjs'
import { weave } from './wardrobe.mjs'

/**
 * The same seven people a moment before they face the viewer, their nose still a little to the right.
 * A body that turns round passes through these drawings, first mirrored and then as they are, instead of flipping like a card.
 * Joints and proportions are those of the side view, so any of the parts can be exchanged for one tick.
 */
const front = 'M-52 -62 C-50 -30 -24 0 8 2 C38 0 58 -28 62 -62 C74 -114 56 -160 4 -160 C-48 -160 -64 -114 -52 -62 Z'
const wide = 'M-56 -62 C-54 -26 -28 4 8 6 C42 4 62 -26 66 -62 C78 -116 58 -162 4 -162 C-52 -162 -68 -114 -56 -62 Z'
const L = 'M-120 -270 L-22 -270 C-46 -170 -44 -70 -14 40 L-120 40 Z' // the side away from the light, on everything alike
const dark = (color, k = -0.42, o = 0.8) => area(L, shade(color, k), o)
const skin = (c) => dark(c.skin, -0.3, 0.6) + area('M-60 -130 L70 -130 L70 -108 C40 -100 -30 -100 -60 -108 Z', shade(c.skin, -0.36), 0.6) + area('M-10 -4 C16 4 44 -8 60 -40 L70 10 L-10 14 Z', shade(c.skin, -0.3), 0.6)
const ears = (c) => [-54, 66].map((x) => piece(`M${x - 8} -86 C${x - 14} -72 ${x - 10} -52 ${x} -50 C${x + 10} -52 ${x + 14} -72 ${x + 8} -86 Z`, c.skin, area(`M${x - 5} -78 L${x + 5} -78 L${x + 2} -58 L${x - 3} -58 Z`, shade(c.skin, -0.45), 0.7), { line: 6 })).join('')
const hair = (d, c, hi = '') => piece(d, c.hair, dark(c.hair, -0.4, 0.6) + hi, { line: 9 })
const shine = (c, d) => stroke(d, shade(c.hair, 0.32), 7, 0.8)

const moods = {
  calm: { lid: 0, brow: [0, 0], mouth: 'M-2 -28 Q12 -22 26 -29' },
  fierce: { lid: 3, brow: [7, -6], mouth: 'teeth' },
  hurt: { shut: 1, brow: [-7, 5], mouth: 'cry' },
}
function eye(x, w, c, m, side) {
  const y = -76, h = 21
  if (m.shut) return stroke(`M${x - side * w * .55} ${y - 8} L${x + side * w * .5} ${y} L${x - side * w * .5} ${y + 8}`, INK, 6)
  const top = -h * .55 + m.lid
  return `<path d="M${x - w * .6} ${y + 1} Q${x} ${y + top - 5} ${x + w * .6} ${y + 1} Q${x} ${y + h * .8} ${x - w * .6} ${y + 1}Z" fill="#fff8ea"/>
<ellipse cx="${x + 3}" cy="${y + 1}" rx="${w * .27}" ry="${h * .46}" fill="${c.iris}"/><ellipse cx="${x + 3.4}" cy="${y + 1}" rx="${w * .13}" ry="${h * .3}" fill="${INK}"/><circle cx="${x + 6}" cy="${y - h * .18}" r="3.2" fill="#fff"/>
<path d="M${x - w * .76} ${y + 3} Q${x} ${y + top - 13} ${x + w * .76} ${y + 3} Q${x} ${y + top - 1} ${x - w * .76} ${y + 3}Z" fill="${INK}"/>`
}
function mouth(m) {
  if (m.mouth === 'teeth') return `<path d="M-6 -35 Q12 -40 30 -35 L27 -21 Q12 -16 -3 -21Z" fill="#fff6e6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${stroke('M-3 -28 L28 -28 M6 -37 L7 -20 M18 -37 L18 -20', INK, 2.5)}`
  if (m.mouth === 'cry') return `<path d="M0 -36 Q12 -44 25 -36 Q26 -15 12 -14 Q0 -16 0 -36Z" fill="#5a1626" stroke="${INK}" stroke-width="5"/><path d="M5 -21 Q12 -26 20 -21 L12 -16Z" fill="#e2616a"/>`
  return stroke(m.mouth, INK, 5)
}
function face(c, m, heavy, lips = true) {
  const [i, o] = m.brow, w = heavy ? 7 : 5
  return eye(-16, 22, c, m, -1) + eye(38, 20, c, m, 1)
    + brush([-34, -102 + o], [-20, -109], [-2, -99 + i], w, c.brow) + brush([25, -99 + i], [40, -109], [54, -102 + o], w, c.brow)
    + brush([17, -72], [23, -58], [12, -52], 3) + (lips ? mouth(m) : '')
}
const band = (c) => piece('M-58 -114 C-24 -126 36 -126 68 -114 L68 -95 C36 -107 -24 -107 -56 -95 Z', c.cloth, dark(c.cloth, -0.4) + stroke('M10 -118 Q38 -118 58 -110', shade(c.cloth, 0.5), 5, 0.8), { line: 8 })

const heads = {
  pal: (c, m) => ears(c) + piece(front, c.skin, skin(c) + [[-10, -56], [-2, -60], [26, -56], [34, -60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${shade(c.skin, -0.45)}"/>`).join('')) + face(c, m)
    + hair('M-54 -84 C-76 -92 -84 -118 -70 -132 C-82 -148 -70 -170 -48 -170 C-40 -192 -10 -198 6 -186 C22 -200 50 -192 54 -174 C76 -174 88 -152 78 -136 C90 -122 82 -96 66 -84 C68 -100 62 -112 50 -116 C20 -126 -14 -126 -38 -116 C-50 -110 -54 -98 -54 -84 Z', c, shine(c, 'M-34 -166 Q6 -182 44 -164') + brush([-50, -166], [-36, -146], [-44, -120], 4) + brush([4, -186], [10, -160], [2, -132], 4) + brush([54, -174], [54, -154], [48, -130], 4))
    + band(c)
    + hair('M-12 -134 C-20 -118 -16 -102 -4 -94 C-2 -106 6 -112 14 -114 C18 -104 28 -98 40 -98 C42 -118 30 -138 10 -142 C0 -142 -8 -140 -12 -134 Z', c, brush([8, -140], [12, -124], [8, -108], 3)),
  scarf: (c, m) => hair('M-40 -160 C-78 -150 -82 -96 -72 -60 C-68 -44 -58 -34 -46 -32 L62 -32 C76 -40 82 -70 82 -96 C82 -140 66 -160 40 -166 Z', c)
    + piece(front, c.skin, skin(c) + area('M-34 -56 C-26 -62 -14 -60 -10 -53 C-18 -46 -30 -47 -34 -56Z M34 -54 C40 -61 50 -61 56 -56 C52 -47 40 -46 34 -54Z', '#e8745a', 0.35)) + face(c, m)
    + hair('M-62 -102 C-72 -150 -40 -186 6 -186 C52 -186 82 -150 74 -102 C44 -126 -30 -126 -62 -102 Z', c, shine(c, 'M-30 -160 Q6 -176 42 -158') + brush([-34, -178], [-24, -150], [-38, -118], 4) + brush([30, -182], [36, -158], [34, -124], 4))
    + band(c)
    + hair('M-36 -138 C-44 -112 -42 -94 -30 -82 C-24 -98 -16 -106 -6 -112 C-6 -102 0 -94 10 -88 C14 -100 20 -108 30 -114 C32 -104 42 -96 54 -92 C56 -118 44 -146 10 -152 C-10 -154 -28 -150 -36 -138 Z', c, shine(c, 'M-18 -136 Q8 -146 32 -134') + brush([-6, -146], [-2, -130], [-6, -112], 3) + brush([28, -142], [34, -130], [30, -114], 3))
    + hair('M-54 -112 C-66 -84 -64 -58 -52 -38 C-44 -54 -40 -76 -42 -100 Z', c) + hair('M64 -112 C76 -84 76 -58 64 -38 C56 -54 52 -76 54 -100 Z', c),
  horns: (c, m) => piece(wide, c.skin, skin(c)) + face(c, m, true, false)
    + hair('M-56 -66 C-60 -20 -34 22 8 28 C48 24 72 -18 68 -66 C58 -52 46 -46 34 -44 C22 -52 0 -52 -12 -44 C-28 -46 -46 -54 -56 -66 Z', c, brush([-30, -30], [-22, 0], [-6, 18], 5) + brush([4, -20], [10, 6], [8, 24], 4) + brush([44, -30], [40, -6], [26, 14], 4))
    + (m.mouth.startsWith('M') ? stroke('M-4 -30 Q10 -35 26 -30', INK, 6) : `<path d="M-6 -35 Q10 -41 28 -35 Q26 -20 11 -18 Q-4 -20 -6 -35Z" fill="#fff6e6" stroke="${INK}" stroke-width="5"/>`)
    + piece('M-34 -152 C-74 -146 -104 -170 -108 -224 C-92 -202 -72 -192 -44 -188 C-26 -180 -20 -160 -34 -152 Z', c.bone, area('M-120 -230 L-80 -176 L-30 -148 L-50 -138 L-120 -160 Z', shade(c.bone, -0.45), 0.7) + brush([-78, -184], [-72, -170], [-78, -158], 4) + brush([-58, -186], [-52, -172], [-56, -154], 4))
    + piece('M44 -154 C80 -152 108 -180 110 -232 C96 -208 78 -196 54 -190 C36 -182 30 -162 44 -154 Z', c.bone, area('M36 -146 L84 -164 L114 -196 L110 -140 L46 -136 Z', shade(c.bone, -0.45), 0.6) + brush([80, -186], [78, -172], [84, -160], 4))
    + piece('M-70 -96 C-76 -150 -44 -186 6 -186 C56 -186 86 -150 80 -96 C62 -106 46 -110 28 -110 L10 -84 L-8 -110 C-28 -110 -50 -106 -70 -96 Z', c.metal, dark(c.metal, -0.5) + stroke('M30 -172 C54 -164 66 -142 68 -124', shade(c.metal, 0.6), 9, 0.9) + stroke('M-70 -104 C-36 -118 46 -118 80 -104', c.trim, 13) + brush([8, -186], [14, -150], [10, -118], 5)),
  ninja: (c, m) => piece(front, c.skin, skin(c)) + face(c, m)
    + `<path d="M-66 -96 C-76 -150 -42 -182 6 -182 C54 -182 84 -150 76 -96 C74 -40 46 4 8 6 C-32 4 -62 -40 -66 -96 Z M-42 -104 C-50 -74 -40 -48 -22 -38 C-4 -31 24 -31 42 -38 C58 -48 64 -74 56 -104 C32 -116 -18 -116 -42 -104 Z" fill="${INK}" stroke="${INK}" stroke-width="11" stroke-linejoin="round" fill-rule="evenodd"/>`
    + cowl(c)
    + piece('M-46 -140 C-34 -172 48 -172 60 -140 C58 -120 34 -104 10 -100 C-14 -104 -42 -120 -46 -140 Z', '#f4ead6', area('M-60 -170 L-14 -170 C-22 -146 -16 -120 6 -98 L-60 -98 Z', '#c9a58c', 0.7) + `<path d="M-32 -138 Q-18 -146 -6 -132 Q-20 -128 -32 -138Z M46 -138 Q32 -146 22 -132 Q36 -128 46 -138Z M2 -110 Q10 -114 18 -110 L10 -101Z" fill="${INK}"/>` + stroke('M-24 -156 L-14 -148 M40 -156 L30 -148', c.trim, 6), { line: 8 })
    + piece('M-44 -148 C-62 -178 -62 -206 -56 -218 C-36 -208 -18 -188 -12 -166 Z', '#f4ead6', area('M-42 -164 L-50 -202 L-24 -174 Z', c.trim), { line: 8 }) + piece('M26 -166 C32 -188 50 -208 70 -218 C76 -206 76 -178 58 -148 Z', '#f4ead6', area('M38 -174 L64 -202 L56 -164 Z', c.trim), { line: 8 }),
  straw: (c, m) => hair('M-40 -140 C-72 -120 -76 -60 -68 -14 C-66 4 -60 14 -50 22 C-46 -10 -44 -50 -36 -80 Z', c, brush([-58, -80], [-56, -30], [-54, 4], 4)) + hair('M50 -140 C80 -120 84 -60 76 -20 C74 -4 68 6 60 14 C56 -16 52 -50 46 -80 Z', c) + ears(c) + piece(front, c.skin, skin(c)) + face(c, m)
    + hair('M-46 -124 C-54 -94 -50 -68 -38 -52 C-32 -72 -24 -96 -16 -118 Z', c) + hair('M-14 -122 C-14 -108 -6 -96 4 -90 C10 -102 18 -112 34 -118 Z', c) + hair('M58 -124 C66 -94 64 -70 54 -54 C46 -72 40 -96 34 -118 Z', c)
    + piece('M-122 -94 C-82 -114 -46 -178 4 -208 C54 -178 92 -118 132 -96 C76 -78 -68 -76 -122 -94 Z', c.straw, area('M-140 -80 L4 -212 C-30 -160 -40 -120 -28 -78 Z', shade(c.straw, -0.4), 0.7) + [-96, -62, -28, 4, 38, 72, 104].map((x) => stroke(`M4 -206 L${x} -86`, shade(c.straw, -0.55), 3.5, 0.8)).join('') + stroke('M-96 -110 C-46 -98 56 -98 104 -112', shade(c.straw, -0.6), 5) + stroke('M-54 -148 C-22 -138 32 -138 62 -148', c.trim, 11) + stroke('M20 -188 L78 -132', shade(c.straw, 0.5), 7, 0.7))
    + stroke('M-46 -88 C-44 -46 -22 -6 8 2 C38 -6 56 -46 58 -88', c.trim, 6),
  plume: (c, m) => hair('M-36 -160 C-78 -156 -84 -100 -72 -62 C-68 -50 -58 -42 -50 -42 L62 -42 C74 -52 82 -80 80 -108 C78 -144 62 -160 40 -164 Z', c) + ears(c) + piece(front, c.skin, skin(c) + stroke('M-38 -56 L-24 -48 M-30 -62 L-18 -54', c.trim, 6)) + face(c, m)
    + hair('M-62 -96 C-90 -112 -114 -150 -118 -196 C-98 -178 -84 -174 -70 -174 C-80 -200 -78 -228 -64 -254 C-54 -224 -36 -206 -14 -204 C-12 -226 2 -246 22 -258 C20 -232 30 -210 50 -198 C62 -206 76 -222 80 -240 C96 -206 92 -140 72 -96 C44 -128 -32 -128 -62 -96 Z', c, shine(c, 'M-44 -166 Q4 -188 48 -166') + brush([-80, -170], [-62, -142], [-46, -118], 5) + brush([-20, -202], [-10, -162], [-16, -124], 5) + brush([32, -210], [38, -172], [32, -128], 4) + area('M-118 -196 L-78 -152 L-86 -176 Z M-64 -254 L-48 -208 L-72 -212 Z M22 -258 L28 -212 L6 -218 Z M80 -240 L80 -196 L62 -204 Z', shade(c.hair, 0.5), 0.8))
    + band(c),
  helm: (c, m) => piece(wide, c.skin, skin(c)) + face(c, m, true)
    + piece('M-72 -60 C-84 -140 -46 -188 6 -188 C58 -188 92 -140 82 -60 C80 -38 70 -20 56 -12 C46 -18 44 -34 48 -52 L54 -98 C34 -112 -20 -112 -40 -98 L-36 -52 C-32 -34 -36 -18 -46 -12 C-62 -20 -70 -38 -72 -60 Z', c.metal, dark(c.metal, -0.5) + stroke('M34 -174 C58 -162 70 -138 72 -112', shade(c.metal, 0.6), 9, 0.9) + stroke('M-38 -40 L-44 -102 C-20 -118 34 -118 58 -102 L52 -40', c.trim, 11) + [[-56, -70], [-52, -40], [68, -70], [64, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c.trim}" stroke="${INK}" stroke-width="4"/>`).join(''))
    + piece('M-28 -124 C-46 -170 -36 -220 8 -230 C54 -220 66 -170 46 -124 C36 -138 24 -142 10 -142 C-6 -142 -18 -138 -28 -124 Z', c.cloth, area('M-60 -240 L-4 -240 C-18 -200 -16 -160 -6 -120 L-60 -120 Z', shade(c.cloth, -0.45), 0.8) + [-16, 8, 32].map((x) => brush([8 + (x - 8) * .5, -222], [x, -190], [x, -148], 4)).join('')),
}
/** The hood is a ring around the face, which `piece` cannot clip. */
function cowl(c) {
  const id = uid('cowl'), d = 'M-66 -96 C-76 -150 -42 -182 6 -182 C54 -182 84 -150 76 -96 C74 -40 46 4 8 6 C-32 4 -62 -40 -66 -96 Z M-42 -104 C-50 -74 -40 -48 -22 -38 C-4 -31 24 -31 42 -38 C58 -48 64 -74 56 -104 C32 -116 -18 -116 -42 -104 Z'
  return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${c.cloth}" fill-rule="evenodd"/>${dark(c.cloth, -0.44) + brush([-50, -110], [-52, -70], [-32, -30], 5, shade(c.cloth, -0.7)) + brush([-10, -22], [10, -14], [30, -22], 4) + brush([-4, -8], [10, -2], [24, -10], 4)}</g>`
}
function chestSlim(c) {
  const d = 'M-52 16 C-58 -34 -80 -96 -84 -152 C-84 -196 -56 -224 -20 -234 L28 -234 C62 -224 88 -196 88 -154 C84 -98 62 -34 54 16 C20 28 -20 28 -52 16 Z'
  return [d, weave(c, -260, 180) + dark(c.coat, -0.44, 0.85) + area('M62 -220 C84 -190 80 -140 64 -100 C56 -70 52 -40 50 -10 L96 -20 L100 -220 Z', shade(c.coat, 0.2), 0.75)
    + area('M-24 -240 L32 -240 C30 -190 22 -140 6 -104 C-10 -140 -20 -190 -24 -240 Z', c.under) + stroke('M-14 -196 Q4 -184 24 -196', shade(c.under, 0.25), 4, 0.6) + stroke('M-8 -166 Q6 -156 18 -166', shade(c.under, 0.25), 4, 0.6)
    + piece('M16 -240 C18 -190 10 -140 -6 -104 L6 -80 C32 -120 46 -180 46 -240 Z', c.trim, '', { line: 6 })
    + piece('M-44 -238 C-38 -170 -18 -110 20 -66 L30 -92 C8 -130 -10 -180 -12 -240 Z', c.trim, area('M-50 -240 C-44 -170 -22 -110 14 -62 L0 -62 C-34 -110 -56 -170 -60 -240 Z', shade(c.trim, -0.4), 0.8), { line: 7 })
    + brush([-46, -110], [-26, -76], [-34, -14], 6, shade(c.coat, -0.7)) + brush([20, -60], [22, -30], [10, 8], 5, shade(c.coat, -0.7)) + brush([54, -110], [38, -76], [40, -16], 5, shade(c.coat, -0.7)) + brush([-12, -66], [-4, -36], [-14, 6], 4, shade(c.coat, -0.7))]
}
function chestHeavy(c) {
  const d = 'M-74 18 C-86 -40 -114 -100 -116 -158 C-112 -206 -78 -234 -30 -242 L36 -242 C82 -234 116 -206 118 -158 C116 -100 90 -40 78 18 C30 32 -30 32 -74 18 Z'
  const plate = 'M-96 -188 C-64 -222 68 -222 100 -188 C108 -140 92 -92 68 -62 C30 -40 -26 -40 -62 -62 C-88 -92 -104 -140 -96 -188 Z'
  return [d, weave(c, -260, 180) + dark(c.coat, -0.44, 0.85)
    + piece(plate, c.metal, dark(c.metal, -0.5) + area('M60 -214 C90 -190 94 -150 78 -108 L114 -110 L114 -220 Z', shade(c.metal, 0.4), 0.75) + stroke('M-90 -174 Q2 -148 96 -174', INK, 6) + stroke('M-82 -118 Q2 -92 86 -118', INK, 6) + brush([0, -210], [4, -130], [0, -50], 5) + stroke('M-92 -184 C-60 -216 64 -216 96 -184', c.trim, 11)
      + [-54, 2, 58].map((x) => `<circle cx="${x}" cy="${-146 - Math.abs(x) * 0.08}" r="6" fill="${c.trim}" stroke="${INK}" stroke-width="4"/>`).join(''), { line: 10 })
    + brush([-52, -40], [0, -22], [50, -40], 5) + brush([-28, -34], [-20, -8], [-32, 20], 5) + brush([30, -34], [36, -10], [28, 16], 5)]
}
function hips(c, k) {
  const d = 'M-56 -46 C-60 -10 -62 24 -54 50 C-20 66 24 66 56 50 C62 20 60 -14 56 -46 C16 -56 -22 -56 -56 -46 Z'
  return `<g transform="scale(${k} 1)">` + piece(d, c.pants, weave(c, -60, 80, 1) + dark(c.pants, -0.42) + brush([2, 8], [8, 36], [0, 60], 5)
    + piece('M-60 -47 C-20 -36 20 -36 60 -47 L62 -7 C22 6 -22 6 -62 -7 Z', c.sash, dark(c.sash, -0.42) + stroke('M-60 -28 Q0 -14 62 -28', shade(c.sash, -0.6), 5), { line: 8 })
    + (k > 1 ? `<circle cx="6" cy="-20" r="21" fill="${c.trim}" stroke="${INK}" stroke-width="7"/><circle cx="6" cy="-20" r="9" fill="${shade(c.trim, -0.5)}"/>` : piece('M-4 -40 C14 -46 26 -30 22 -14 C16 0 -2 0 -8 -12 C-12 -24 -10 -34 -4 -40 Z', c.sash, brush([-2, -30], [10, -22], [14, -10], 4), { line: 7 }))) + '</g>'
}
const boxes = { scarf: [-100, -204, 200, 224], pal: [-100, -214, 204, 234], horns: [-124, -248, 250, 292], ninja: [-90, -234, 184, 256], straw: [-136, -222, 282, 254], plume: [-134, -274, 246, 296], helm: [-98, -244, 204, 262] }
/** Drawings of the turn for one fighter; `kind` names the head. */
export function turning(kind, heavy, c) {
  const [d, inner] = heavy ? chestHeavy(c) : chestSlim(c), k = heavy ? 1.35 : 1
  const out = { chestQ: { box: heavy ? [-134, -262, 270, 306] : [-104, -252, 212, 290], svg: piece(d, c.coat, inner) }, hipsQ: { box: [-78 * k, -66 * k, 156 * k, 138 * k], svg: hips(c, k) } }
  for (const m in moods) out['headQ_' + m] = { box: boxes[kind], svg: heads[kind](c, moods[m]) }
  return out
}
