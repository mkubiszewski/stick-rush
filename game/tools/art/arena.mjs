import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { INK, area, brush, piece, shade, stroke } from './ink.mjs'
import { out, raster, sheet } from './raster.mjs'

const rng = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')

/** Six moods for the painted distance. The reference arena uses the first. */
export const themes = {
  dusk: { sky: ['#1c2748', '#4c4a78', '#c8697a', '#f6a96b', '#ffdf9e'], sun: [1180, 520, 74, '#fff0c2'], cloud: '#f7a487', cloudDark: '#6a4a78', far: '#7a6390', mid: '#4a4470', near: '#262543', mist: '#f0a184', glow: '#ffcf7a', shape: 'temple', seed: 7 },
  night: { sky: ['#070b1c', '#101c3c', '#1e3a62', '#35628a', '#6b9fb4'], sun: [420, 230, 52, '#e8f4ff'], cloud: '#4f7ba0', cloudDark: '#142443', far: '#2b4a70', mid: '#16294a', near: '#0a1329', mist: '#4b86a8', glow: '#ffbf66', shape: 'city', seed: 21, stars: 1 },
  forge: { sky: ['#1a0d14', '#3c1720', '#7c2a22', '#d2562a', '#ffb04a'], sun: [800, 640, 150, '#ffd27a'], cloud: '#a4402c', cloudDark: '#2a1118', far: '#5a2628', mid: '#36181f', near: '#1a0d14', mist: '#e06a34', glow: '#ffb04a', shape: 'stacks', seed: 33 },
  forest: { sky: ['#17363c', '#2f6460', '#6fa384', '#c4d59a', '#f6efc0'], sun: [560, 330, 60, '#fffbe0'], cloud: '#dfe7b4', cloudDark: '#3c6f68', far: '#5f9382', mid: '#316358', near: '#143632', mist: '#d2e2ae', glow: '#ffe9a0', shape: 'pines', seed: 45 },
  works: { sky: ['#2a2430', '#574250', '#9c6a55', '#dda36a', '#f8dba0'], sun: [980, 440, 66, '#fff1c8'], cloud: '#e3ae82', cloudDark: '#5b4550', far: '#856458', mid: '#57424a', near: '#2c2430', mist: '#e8b684', glow: '#ffd48a', shape: 'stacks', seed: 58 },
  space: { sky: ['#05040f', '#150e30', '#33205c', '#5e3a86', '#a068a8'], sun: [1080, 240, 120, '#e9c9f4'], cloud: '#6e4a98', cloudDark: '#1a1238', far: '#4a3578', mid: '#2a1d4e', near: '#130c28', mist: '#7a50a0', glow: '#8ff0e0', shape: 'pillars', seed: 71, stars: 2 },
}
const W = 1920, H = 1080

/** Wash and dry-brush over a whole layer, so gradients read as paint. */
const wash = (seed, k = 1) => `<filter id="wash" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.0035 0.016" numOctaves="5" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${26 * k}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 .8  2.4 0 0 0 -1.18" result="hi"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .08  0 0 0 0 .05  0 0 0 0 .2  0 2.4 0 0 -1.2" result="lo"/>
<feComponentTransfer in="hi" result="h2"><feFuncA type="linear" slope="${0.2 * k}"/></feComponentTransfer><feComponentTransfer in="lo" result="l2"><feFuncA type="linear" slope="${0.34 * k}"/></feComponentTransfer>
<feComposite in="h2" in2="d" operator="in" result="h3"/><feComposite in="l2" in2="d" operator="in" result="l3"/><feMerge><feMergeNode in="d"/><feMergeNode in="l3"/><feMergeNode in="h3"/></feMerge></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter><filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>`

function cloud(r, x, y, w, h, light, dark) {
  // A bank is a stack of long lens-shaped strokes, lit from below by the low sun.
  let s = ''
  for (let i = 0; i < 9; i++) {
    const dx = (r() - 0.5) * w * 0.7, dy = (i / 9 - 0.5) * h, ww = w * (0.35 + r() * 0.5), hh = h * (0.12 + r() * 0.2)
    const c = mix(dark, light, Math.min(1, i / 7 + r() * 0.25))
    s += `<path d="M${x + dx - ww / 2} ${y + dy} C${x + dx - ww * .3} ${y + dy - hh * 1.7} ${x + dx + ww * .2} ${y + dy - hh * 1.5} ${x + dx + ww / 2} ${y + dy} C${x + dx + ww * .2} ${y + dy + hh * .7} ${x + dx - ww * .2} ${y + dy + hh * .8} ${x + dx - ww / 2} ${y + dy}Z" fill="${c}" opacity="${0.4 + r() * 0.35}"/>`
  }
  return s
}
function sky(t) {
  const r = rng(t.seed), [sx, sy, sr, sc] = t.sun
  const stops = t.sky.map((c, i) => `<stop offset="${[0, .3, .56, .76, 1][i]}" stop-color="${c}"/>`).join('')
  let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`
  if (t.stars) for (let i = 0; i < 170 * t.stars; i++) s += `<circle cx="${r() * W}" cy="${r() * r() * H * .8}" r="${0.7 + r() * r() * 2.6}" fill="#fff" opacity="${.3 + r() * .7}"/>`
  s += `<circle cx="${sx}" cy="${sy}" r="${sr * 4.4}" fill="${sc}" opacity=".3" filter="url(#soft)"/><circle cx="${sx}" cy="${sy}" r="${sr * 2}" fill="${sc}" opacity=".34" filter="url(#soft)"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${sc}"/>`
  for (let i = 0; i < 12; i++) s += cloud(r, r() * W, 90 + i * 52 + r() * 40, 420 + r() * 620, 44 + r() * 72, t.cloud, t.cloudDark)
  return { svg: s, defs: `<linearGradient id="sky" x2="0" y2="1">${stops}</linearGradient>`, filter: 1 }
}
function ridge(r, base, amp, step, color, light, edge) {
  const pts = []; let y = base
  for (let x = -40; x <= W + 40; x += step * (.6 + r() * .8)) { y = base + (r() - .5) * amp * (pts.length % 2 ? 1.6 : .7) - (pts.length % 2 ? amp * .55 : 0); pts.push([x, y]) }
  let s = `<path d="M-60 ${H} L${pts.map((p) => p.join(' ')).join(' L')} L${W + 60} ${H}Z" fill="${color}"/>`
  // Planes that face the sun, cut like a palette knife.
  for (let i = 1; i < pts.length - 1; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] < pts[i + 1][1]) {
    const [x, y0] = pts[i], [nx, ny] = pts[i + 1], d = Math.max(50, (ny - y0) * 1.5 + 60)
    s += `<path d="M${x} ${y0} L${nx} ${ny} L${x + (nx - x) * .5} ${y0 + d} L${x + 12} ${y0 + d * .6} L${x - 8} ${y0 + d * .34}Z" fill="${light}" opacity="${edge}"/>` + brush([x, y0], [x - 14, y0 + d * .5], [x - 40, y0 + d], 5, shade(color, -.4), .5)
  }
  return s
}
const mistBand = (t, y, h, o) => `<rect x="0" y="${y}" width="${W}" height="${h}" fill="url(#mist)" opacity="${o}"/>`
const mistDef = (t) => `<linearGradient id="mist" x2="0" y2="1"><stop offset="0" stop-color="${t.mist}" stop-opacity="0"/><stop offset=".6" stop-color="${t.mist}"/><stop offset="1" stop-color="${t.mist}" stop-opacity=".9"/></linearGradient>`
function far(t) {
  const r = rng(t.seed + 1)
  return { svg: ridge(r, 640, 190, 120, mix(t.far, t.mist, .35), mix(t.far, t.glow, .45), .55) + mistBand(t, 560, 260, .5) + ridge(r, 770, 150, 90, t.far, mix(t.far, t.glow, .35), .5) + mistBand(t, 740, 340, .75), defs: mistDef(t), filter: .8 }
}
const windows = (r, x, y, w, h, c, n) => Array.from({ length: n }, () => `<rect x="${x + r() * w}" y="${y + r() * h}" width="7" height="11" fill="${c}" opacity="${.6 + r() * .4}"/>`).join('')
function roof(x, y, w, h, c, lit) {
  return `<path d="M${x - w * .5} ${y} C${x - w * .3} ${y - h * .16} ${x - w * .16} ${y - h * .6} ${x - w * .13} ${y - h} L${x + w * .13} ${y - h} C${x + w * .16} ${y - h * .6} ${x + w * .3} ${y - h * .16} ${x + w * .5} ${y} C${x + w * .53} ${y - 5} ${x + w * .56} ${y - 14} ${x + w * .57} ${y - 20} C${x + w * .55} ${y + 9} ${x + w * .47} ${y + 13} ${x + w * .4} ${y + 11} L${x - w * .4} ${y + 11} C${x - w * .47} ${y + 13} ${x - w * .55} ${y + 9} ${x - w * .57} ${y - 20} C${x - w * .56} ${y - 14} ${x - w * .53} ${y - 5} ${x - w * .5} ${y}Z" fill="${c}"/>` + stroke(`M${x + w * .14} ${y - h * .95} C${x + w * .17} ${y - h * .56} ${x + w * .3} ${y - h * .14} ${x + w * .5} ${y - 2}`, lit, 4, .8)
}
function pagoda(r, x, y, k, t, c) {
  const lit = mix(c, t.glow, .65); let s = '', w = 190 * k, yy = y
  for (let i = 0; i < 4; i++) { const h = 66 * k; s += `<rect x="${x - w * .3}" y="${yy - h}" width="${w * .6}" height="${h + 6}" fill="${mix(c, t.near, .25)}"/>` + windows(r, x - w * .24, yy - h * .66, w * .42, h * .2, t.glow, 4) + roof(x, yy - h, w, 34 * k, c, lit); yy -= h + 26 * k; w *= .82 }
  return s + `<path d="M${x - 4 * k} ${yy + 8} L${x} ${yy - 76 * k} L${x + 4 * k} ${yy + 8}Z" fill="${c}"/>` + [0, 1, 2].map((i) => `<ellipse cx="${x}" cy="${yy - 14 * k - i * 14 * k}" rx="${(9 - i * 2) * k}" ry="3" fill="${lit}"/>`).join('')
}
function pine(r, x, y, h, c, lit) {
  let s = `<path d="M${x - h * .02} ${y} L${x} ${y - h} L${x + h * .02} ${y}Z" fill="${c}"/>`
  for (let i = 0; i < 9; i++) { const f = i / 9, yy = y - h * (.16 + f * .82), w = h * .27 * (1 - f * .86), d = h * .085; s += `<path d="M${x} ${yy - d} C${x - w * .5} ${yy - d * .2} ${x - w} ${yy + d * .4} ${x - w * (1 + r() * .16)} ${yy + d} C${x - w * .5} ${yy + d * .5} ${x + w * .4} ${yy + d * .6} ${x + w * (1 + r() * .16)} ${yy + d * .9} C${x + w * .8} ${yy + d * .2} ${x + w * .4} ${yy - d * .3} ${x} ${yy - d}Z" fill="${c}"/>` + brush([x + w * .1, yy - d * .5], [x + w * .6, yy - d * .1], [x + w * .95, yy + d * .7], 3, lit, .6) }
  return s
}
function mid(t) {
  const r = rng(t.seed + 2), c = t.mid, lit = mix(c, t.glow, .5); let s = ''
  if (t.shape === 'temple') { s = ridge(r, 900, 90, 110, mix(c, t.far, .4), lit, .3) + pagoda(r, 420, 900, 1.25, t, c) + pagoda(r, 1530, 930, .92, t, mix(c, t.far, .25)) + pagoda(r, 1010, 940, .6, t, mix(c, t.far, .5)); for (const [x, w] of [[180, 230], [690, 280], [860, 180], [1290, 260], [1750, 250]]) s += `<rect x="${x - w * .36}" y="872" width="${w * .72}" height="220" fill="${c}"/>` + windows(r, x - w * .3, 890, w * .56, 60, t.glow, 7) + roof(x, 878, w, 58, c, lit) }
  if (t.shape === 'city') for (let i = 0; i < 22; i++) { const w = 60 + r() * 100, h = 180 + r() * 470, x = i * 92 - 40, cc = mix(c, t.far, r() * .5); s += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${cc}"/><rect x="${x + w - 5}" y="${H - h}" width="5" height="${h}" fill="${lit}" opacity=".5"/>` + windows(r, x + 8, H - h + 20, w - 24, h * .8, i % 3 ? t.glow : '#7fe6f0', 14) + (r() > .5 ? stroke(`M${x + w / 2} ${H - h} v${-30 - r() * 60}`, cc, 4) : '') }
  if (t.shape === 'stacks') for (let i = 0; i < 9; i++) { const x = 80 + i * 225 + r() * 60, h = 340 + r() * 400, w = 46 + r() * 34; s += `<path d="M${x - w} ${H} L${x - w * .62} ${H - h} L${x + w * .62} ${H - h} L${x + w} ${H}Z" fill="${c}"/>` + stroke(`M${x + w * .56} ${H - h + 8} L${x + w * .92} ${H}`, lit, 6, .7) + stroke(`M${x - w * .66} ${H - h + 26} h${w * 1.32} M${x - w * .7} ${H - h + 64} h${w * 1.4}`, lit, 5, .5) + `<rect x="${x + w}" y="${H - 230 - r() * 70}" width="${150}" height="330" fill="${mix(c, t.near, .3)}"/>` + windows(r, x + w + 14, H - 200, 110, 90, t.glow, 8) }
  if (t.shape === 'pines') for (let i = 0; i < 26; i++) s += pine(r, i * 78 + r() * 50 - 20, H, 330 + r() * 400, mix(c, t.far, r() * .55), lit)
  if (t.shape === 'pillars') for (let i = 0; i < 9; i++) { const x = 90 + i * 220 + r() * 70, y = 380 + r() * 460, w = 60 + r() * 70; s += `<path d="M${x - w} ${y} L${x - w * .3} ${y - 34} L${x + w * .8} ${y - 12} L${x + w} ${y + 16} L${x + w * .3} ${y + 230} L${x} ${y + 340} L${x - w * .4} ${y + 190}Z" fill="${c}"/><path d="M${x + w * .8} ${y - 12} L${x + w} ${y + 16} L${x + w * .3} ${y + 230} L${x + w * .2} ${y + 40}Z" fill="${lit}" opacity=".6"/>` }
  return { svg: s + mistBand(t, 830, 250, .6), defs: mistDef(t), filter: .22 }
}
/** The closest painted layer: a frame around the stage, dark enough that fighters always stand out in front of it. */
function near(t) {
  const r = rng(t.seed + 3), c = t.near, lit = mix(c, t.glow, .42); let s = ''
  if (t.shape === 'temple') {
    // The Wind Gate
    const post = (x, w) => `<path d="M${x - w} ${H} L${x - w * .8} 330 L${x + w * .8} 330 L${x + w} ${H}Z" fill="${c}"/>` + stroke(`M${x + w * .66} 336 L${x + w * .84} ${H}`, lit, 7, .75) + [470, 640, 830].map((y) => `<rect x="${x - w * 1.12}" y="${y}" width="${w * 2.24}" height="22" fill="${shade(c, -.3)}"/><rect x="${x - w * 1.12}" y="${y}" width="${w * 2.24}" height="4" fill="${lit}" opacity=".6"/>`).join('')
    s = post(610, 38) + post(1310, 38) + `<path d="M430 300 C700 344 1220 344 1490 300 L1516 236 C1230 296 690 296 404 236Z" fill="${c}"/>` + stroke('M412 244 C690 300 1230 300 1508 244', lit, 8, .85) + `<rect x="500" y="398" width="920" height="36" fill="${c}"/><rect x="500" y="398" width="920" height="5" fill="${lit}" opacity=".7"/><rect x="900" y="318" width="120" height="96" fill="${shade(c, -.25)}" stroke="${lit}" stroke-width="4"/>`
      + stroke('M930 366 C950 336 990 340 986 364 C984 384 950 384 950 366 M930 390 C960 402 990 396 1002 378', t.glow, 6, .8)
      + [540, 740, 1180, 1380].map((x) => stroke(`M${x} 434 v54`, c, 4) + `<ellipse cx="${x}" cy="514" rx="22" ry="29" fill="#e2603a"/><ellipse cx="${x + 4}" cy="516" rx="12" ry="20" fill="${t.glow}"/><rect x="${x - 13}" y="482" width="26" height="7" fill="${c}"/><rect x="${x - 13}" y="540" width="26" height="7" fill="${c}"/>`).join('')
    // Leaning pines at the sides
    for (const [x, d] of [[110, 1], [1820, -1]]) { s += `<path d="M${x - 24} ${H} C${x - 10 * d} 840 ${x + 70 * d} 700 ${x + 30 * d} 520 L${x + 50 * d} 520 C${x + 104 * d} 700 ${x + 40 * d} 860 ${x + 36} ${H}Z" fill="${c}"/>`; for (let i = 0; i < 9; i++) { const px = x + (r() - .3) * 260 * d, py = 380 + i * 42 + r() * 30, w = 110 + r() * 90; s += `<path d="M${px - w} ${py + 16} C${px - w * .7} ${py - 30} ${px + w * .5} ${py - 46} ${px + w} ${py + 10} C${px + w * .4} ${py + 30} ${px - w * .5} ${py + 34} ${px - w} ${py + 16}Z" fill="${mix(c, t.mid, r() * .35)}"/>` + brush([px - w * .4, py - 18], [px + w * .3, py - 34], [px + w * .9, py + 4], 5, lit, .6) } }
  } else if (t.shape === 'pines') for (const x of [60, 210, 1690, 1860, 1540]) s += pine(r, x, H + 40, 760 + r() * 220, c, lit)
  else if (t.shape === 'pillars') s = `<path d="M0 ${H} L0 700 L150 760 L260 980 L300 ${H}Z M${W} ${H} L${W} 640 L1790 730 L1680 960 L1650 ${H}Z" fill="${c}"/>`
  else for (const [x, w] of [[90, 60], [330, 26], [1600, 26], [1830, 64]]) s += `<rect x="${x - w}" y="0" width="${w * 2}" height="${H}" fill="${c}"/><rect x="${x + w - 9}" y="0" width="9" height="${H}" fill="${lit}" opacity=".55"/>` + [150, 420, 700].map((y) => `<rect x="${x - w * 1.25}" y="${y}" width="${w * 2.5}" height="26" fill="${shade(c, -.3)}"/><rect x="${x - w * 1.25}" y="${y}" width="${w * 2.5}" height="5" fill="${lit}" opacity=".6"/>`).join('')
  return { svg: s, defs: mistDef(t), filter: .16 }
}
async function layer(file, { svg, defs = '', filter }, seed, w, q = 84) {
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(w * H / W)}" viewBox="0 0 ${W} ${H}"><defs>${wash(seed, filter)}${defs}</defs><g filter="url(#wash)">${svg}</g></svg>`
  await sharp(Buffer.from(doc)).webp({ quality: q, alphaQuality: 90, effort: 5 }).toFile(`${out}/${file}.webp`)
}

// ---------------------------------------------------------------- the kit everything solid is built from, 10 px = 1 unit
const P = (box, svg) => ({ box, svg })
const rect = (x, y, w, h) => `M${x} ${y} h${w} v${h} h${-w} Z`
function kit() {
  const r = rng(99), k = {}
  const slab = (seed) => { const q = rng(seed); let s = area(rect(0, 0, 960, 150), '#8d8096') + area(rect(0, 0, 960, 34), '#e2c7a8') + area(rect(0, 30, 960, 8), '#b79a94') ; let x = -40 - q() * 60; while (x < 960) { const w = 150 + q() * 170; s += area(`M${x} 44 h${w - 10} v92 h${-w + 10}Z`, mix('#8d8096', q() > .5 ? '#a08d9a' : '#75698a', q())) + brush([x + 14, 58], [x + w * .5, 50], [x + w - 30, 60], 4, '#cdb8b4', .7) + brush([x + 20, 120], [x + w * .5, 130], [x + w - 40, 118], 5, '#4d4466', .6) + stroke(`M${x + w - 5} 40 V146`, INK, 7, .85) + stroke(`M${x + w - 5} 4 L${x + w - 10} 30`, '#7d6470', 5, .8); if (q() > .6) s += brush([x + w * .4, 44], [x + w * .45, 80], [x + w * .36, 112], 4, INK, .7); x += w } return s + stroke('M0 40 H960', INK, 6, .7) + stroke('M0 146 H960', INK, 8, .9) + stroke('M0 4 H960', '#fff0d2', 7, .9) }
  const body = (seed) => { const q = rng(seed); let s = area(rect(0, 0, 960, 480), '#5b5274'); for (let row = 0; row < 4; row++) { let x = -q() * 190; while (x < 960) { const w = 180 + q() * 190, y = row * 120; s += area(`M${x + 8} ${y + 8} h${w - 14} v104 h${-w + 14}Z`, mix('#5b5274', q() > .5 ? '#6c607e' : '#463f62', q())) + brush([x + 20, y + 20], [x + w / 2, y + 12], [x + w - 34, y + 22], 4, '#8d7f98', .5) + (q() > .7 ? brush([x + w * .3, y + 30], [x + w * .4, y + 60], [x + w * .32, y + 100], 4, INK, .5) : ''); x += w } } return s }
  for (let i = 0; i < 3; i++) k['top' + i] = P([0, -6, 960, 158], slab(i * 7 + 3))
  for (let i = 0; i < 2; i++) k['body' + i] = P([0, 0, 960, 480], body(i * 5 + 11))
  k.side = P([-10, -6, 70, 640], area('M0 0 H46 V640 H0Z', '#4d4466') + stroke('M0 0 V640', INK, 10) + brush([14, 20], [22, 300], [12, 620], 6, '#8d7f98', .6))
  // Tiled eave: cap, middle, cap
  const tile = (x) => piece(`M${x} -20 C${x + 6} 40 ${x + 6} 90 ${x} 128 C${x + 20} 146 ${x + 60} 146 ${x + 80} 128 C${x + 74} 90 ${x + 74} 40 ${x + 80} -20Z`, '#3f5a78', area(rect(x, -20, 26, 170), '#2b3a5c') + stroke(`M${x + 54} -6 C${x + 56} 40 ${x + 56} 80 ${x + 54} 116`, '#8fb0c4', 9, .8), { line: 7 })
  const beam = area(rect(0, 128, 640, 40), '#8a3a34') + stroke('M0 134 H640', '#d2694c', 6) + stroke('M0 168 H640', INK, 8)
  k.eave = P([0, -34, 640, 210], beam + Array.from({ length: 8 }, (_, i) => tile(i * 80)).join('') + area(rect(0, -34, 640, 22), '#e8cfa8') + stroke('M0 -12 H640', INK, 7) + stroke('M0 -30 H640', '#fff3d8', 6))
  k.eaveCap = P([-130, -80, 150, 270], piece('M20 -32 C-40 -34 -90 -44 -118 -72 C-116 -10 -84 40 -40 70 L-20 168 L20 168Z', '#3f5a78', area('M20 -34 C-40 -36 -90 -46 -120 -74 L-110 -40 C-70 -14 -20 -12 20 -12Z', '#e8cfa8') + area('M-30 128 H20 V168 H-24Z', '#8a3a34') + brush([-80, -10], [-40, 50], [10, 90], 8, '#2b3a5c')))
  k.strut = P([-60, -10, 120, 320], piece('M-16 0 L16 0 L12 300 L-12 300 Z', '#8a3a34', area('M-20 0 H-2 V310 H-20Z', '#55242c') + stroke('M9 10 V290', '#d2694c', 5, .8)))
  // Paper screen: the frame that stays, the pane that tears, the same pane cracked
  const pane = (crack) => piece('M-70 0 H70 V690 H-70Z', '#f3dfb6', area('M-80 0 H-20 V700 H-80Z', '#d6a878', .55) + area('M-70 480 H70 V700 H-70Z', '#8a5140') + [170, 340, 480].map((y) => stroke(`M-70 ${y} H70`, '#6b3830', 14)).join('') + stroke('M0 0 V480', '#6b3830', 11) + stroke('M-60 0 V690 M60 0 V690', '#7c4034', 16) + stroke('M-70 8 H70', '#7c4034', 16) + stroke('M52 20 V680', '#d08a5c', 5, .8) + stroke('M-24 90 C10 60 44 110 16 140 C-10 160 -40 130 -24 90', '#c0442f', 8, .55)
    + (crack ? area('M-50 60 L10 90 L-20 150 L40 210 L-10 260 L-54 200Z M20 300 L56 340 L20 430 L-6 380Z', '#2a1a28', .9) + stroke('M10 90 L56 40 M40 210 L60 250 M-10 260 L-40 330', INK, 6) : ''))
  k.pane = P([-80, -10, 160, 710], pane(0)); k.paneHurt = P([-80, -10, 160, 710], pane(1))
  k.crate = P([-10, -10, 460, 460], piece('M0 0 H440 V440 H0Z', '#a8703f', [0, 110, 220, 330].map((y, i) => area(rect(0, y, 440, 106), ['#b47a45', '#9a6338', '#a8703f', '#8d5933'][i]) + stroke(`M0 ${y + 108} H440`, INK, 7, .8) + brush([30, y + 40], [200, y + 30], [400, y + 46], 5, '#6b3f26', .6)).join('') + piece('M0 0 H440 V52 H0Z M0 388 H440 V440 H0Z', '#7c4a2c', stroke('M8 10 H430', '#d8a066', 7, .8)) + piece('M0 0 H52 V440 H0Z M388 0 H440 V440 H388Z', '#7c4a2c', stroke('M430 10 V430', '#d8a066', 6, .7)) + [[26, 26], [414, 26], [26, 414], [414, 414]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#d9c08a" stroke="${INK}" stroke-width="5"/>`).join('')))
  const plank = (hurt) => piece('M0 0 H800 V200 H0Z', '#9c7550', area(rect(0, 0, 800, 44), '#d8b27c') + area(rect(0, 130, 800, 80), '#6b4a3c') + [160, 330, 520, 660].map((x) => stroke(`M${x} 0 L${x - 8} 200`, INK, 8)).join('') + brush([20, 90], [400, 76], [780, 96], 6, '#5a3c34', .7) + (hurt ? stroke('M210 0 L250 70 L220 120 L270 200 M560 0 L520 90 L590 140 L560 200 M250 70 L380 100 L520 90', INK, 13) + stroke('M214 4 L254 72 L228 118', '#ffcf7a', 4, .8) : ''))
  k.crumble = P([-10, -10, 820, 220], plank(0)); k.crumbleHurt = P([-10, -10, 820, 220], plank(1))
  k.ice = P([0, -8, 640, 250], area(rect(0, 0, 640, 240), '#7fb8d8') + area(rect(0, 0, 640, 60), '#e8faff') + area('M0 60 L120 60 L60 240 L0 240Z M240 60 L380 60 L300 240 L210 240Z M500 60 L560 60 L520 240 L470 240Z', '#a9d8ec', .8) + brush([40, 30], [200, 20], [380, 34], 7, '#ffffff') + stroke('M0 4 H640', '#ffffff', 8) + stroke('M0 236 H640', INK, 10) + stroke('M420 70 L460 130 L440 180', '#4a86b0', 6))
  k.spring = P([-10, -40, 820, 270], piece('M40 90 H760 V220 H40Z', '#4a4258', [120, 280, 440, 600].map((x) => stroke(`M${x} 100 L${x + 70} 130 L${x} 160 L${x + 70} 190 L${x} 214`, '#c8c0b0', 13)).join('')) + piece('M0 -20 C200 -44 600 -44 800 -20 V60 C600 84 200 84 0 60Z', '#d8482e', area('M0 -40 H800 V-4 C600 -26 200 -26 0 -4Z', '#ffb47a') + [100, 300, 500, 700].map((x) => area(`M${x - 40} -30 h50 l-30 110 h-50Z`, '#f3dfb6', .85)).join('')))
  k.spike = P([-10, -20, 420, 720], Array.from({ length: 4 }, (_, i) => piece(`M${i * 100 + 6} 260 L${i * 100 + 50} ${-10 + i % 2 * 26} L${i * 100 + 94} 260Z`, '#b8b4c4', area(`M${i * 100 + 6} 260 L${i * 100 + 50} -10 L${i * 100 + 44} 260Z`, '#6c6684', .9) + stroke(`M${i * 100 + 56} 30 L${i * 100 + 80} 240`, '#ffffff', 5, .8), { line: 8 })).join('') + area(rect(0, 250, 400, 460), '#3a3450') + stroke('M0 252 H400', INK, 10))
  k.saw = P([-520, -520, 1040, 1040], piece('M' + Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.2832, q = i % 2 ? 420 : 500; return `${(Math.cos(a) * q).toFixed(0)} ${(Math.sin(a) * q).toFixed(0)}` }).join(' L') + 'Z', '#a9acb8', area('M-520 -520 H0 L-160 520 H-520Z', '#6f7088', .7) + `<circle r="330" fill="none" stroke="#6f7088" stroke-width="18"/>` + stroke('M120 -390 A400 400 0 0 1 390 -120', '#ffffff', 26, .8) + `<circle r="120" fill="#8a3a34" stroke="${INK}" stroke-width="24"/><circle r="44" fill="${INK}"/>`, { line: 26 }))
  k.ring = P([-160, -300, 320, 470], stroke('M0 -290 V-110', INK, 26) + stroke('M0 -290 V-110', '#c9a35c', 13) + `<circle r="112" fill="none" stroke="${INK}" stroke-width="54"/><circle r="112" fill="none" stroke="#d9a548" stroke-width="34"/>` + stroke('M34 -106 A112 112 0 0 1 106 -34', '#fff2c0', 13) + stroke('M-104 40 A112 112 0 0 0 -40 104', '#7c4a2c', 13, .8) + piece('M-26 -146 h52 v44 h-52Z', '#d8302a', stroke('M-20 -124 H20', INK, 5), { line: 9 }))
  k.lantern = P([-150, -220, 300, 440], stroke('M0 -210 V-130', INK, 10) + piece('M-60 -130 H60 C130 -80 130 80 60 130 H-60 C-130 80 -130 -80 -60 -130Z', '#e2603a', area('M-60 -100 H70 C110 -50 110 50 70 100 H-60 C-20 40 -20 -40 -60 -100Z', '#ffcf7a', .9) + [-80, -40, 0, 40, 80].map((y) => stroke(`M-130 ${y} Q0 ${y + 14} 130 ${y}`, '#7c2a22', 6, .7)).join('')) + piece('M-54 -152 h108 v24 h-108Z M-54 128 h108 v24 h-108Z', '#3a2430') + stroke('M0 154 V210', '#d9a548', 12))
  k.wall = P([0, 0, 520, 960], area(rect(0, 0, 520, 960), '#4a3344') + [0, 1, 2, 3].map((i) => area(rect(i * 130 + 6, 0, 118, 960), mix('#5d3f4e', '#6e4c54', r())) + stroke(`M${i * 130} 0 V960`, INK, 9) + brush([i * 130 + 40, 60 + r() * 200], [i * 130 + 60, 400], [i * 130 + 44, 860], 6, '#33222f', .7)).join('') + area(rect(0, 420, 520, 60), '#8a3a34') + stroke('M0 420 H520 M0 480 H520', INK, 9))
  // Debris, dust and light, white where the engine tints them
  k.shard0 = P([-60, -60, 120, 120], piece('M-40 -20 L10 -46 L44 -8 L18 40 L-26 34Z', '#f3dfb6', area('M-40 -20 L10 -46 L-10 40 L-40 34Z', '#b98a62', .7), { line: 8 }))
  k.shard1 = P([-90, -30, 180, 60], piece('M-76 -8 L70 -16 L80 6 L-60 16Z', '#8a5140', stroke('M-60 -4 L66 -10', '#d08a5c', 5), { line: 8 }))
  k.stone0 = P([-60, -60, 120, 120], piece('M-38 -24 L6 -44 L42 -14 L30 32 L-20 40 L-46 10Z', '#8d8096', area('M-46 10 L-38 -24 L-6 0 L-20 40Z', '#463f62', .9) + stroke('M8 -34 L34 -12', '#e2c7a8', 6), { line: 8 }))
  const soft = (id, stops) => `<radialGradient id="${id}">${stops}</radialGradient>`
  k.glow = P([-320, -320, 640, 640], `<defs>${soft('g1', '<stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>')}</defs><circle r="320" fill="url(#g1)"/>`)
  k.shadow = P([-320, -90, 640, 180], `<defs>${soft('g2', '<stop offset="0" stop-color="#120a22" stop-opacity=".8"/><stop offset=".6" stop-color="#120a22" stop-opacity=".45"/><stop offset="1" stop-color="#120a22" stop-opacity="0"/>')}</defs><ellipse rx="320" ry="90" fill="url(#g2)"/>`)
  const puff = (seed) => { const q = rng(seed); return Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.28, d = 60 + q() * 46, s = 58 + q() * 46; return `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d * .8}" r="${s}" fill="#fff"/>` }).join('') + area('M-120 40 C-60 110 70 120 130 50 C90 140 -80 150 -120 40Z', '#c9b8c8', .9) + stroke('M-60 -40 C-30 -70 10 -60 14 -30 M30 20 C60 0 84 20 78 48', '#c9b8c8', 9, .8) }
  for (let i = 0; i < 3; i++) k['puff' + i] = P([-220, -200, 440, 400], puff(i * 13 + 5))
  // Hand-cut impact stars, calligraphy slashes and sumi-ink splatters
  const star = (seed, n, a, b) => { const q = rng(seed); return 'M' + Array.from({ length: n * 2 }, (_, i) => { const w = i / n * Math.PI + (q() - .5) * .26, d = i % 2 ? b * (.72 + q() * .44) : a * (.56 + q() * .56); return `${(Math.cos(w) * d).toFixed(0)} ${(Math.sin(w) * d).toFixed(0)}` }).join(' L') + 'Z' }
  for (let i = 0; i < 3; i++) k['hit' + i] = P([-330, -330, 660, 660], area(star(i * 9 + 1, 9 + i, 310, 86), '#fff4d6', .92) + area(star(i * 9 + 4, 8, 195, 58), '#ffd98a') + area(star(i * 9 + 6, 7, 94, 36), '#ffffff'))
  k.ink0 = P([-220, -220, 440, 440], area('M-84 -32 C-140 -78 -110 -150 -36 -110 C20 -170 110 -150 96 -74 C172 -58 188 30 112 68 C142 134 54 176 4 114 C-56 172 -152 126 -114 54 C-188 30 -170 -62 -84 -32Z', '#ffffff', .98) + '<circle cx="-164" cy="-98" r="22" fill="#fff"/><circle cx="158" cy="-118" r="18" fill="#fff"/><circle cx="174" cy="96" r="24" fill="#fff"/><circle cx="-146" cy="138" r="16" fill="#fff"/><circle cx="48" cy="-176" r="14" fill="#fff"/>')
  k.ink1 = P([-180, -70, 360, 140], area('M-168 0 C-94 -46 34 -56 146 -12 C170 -4 170 6 146 14 C34 54 -94 44 -168 0Z', '#ffffff', .98) + '<circle cx="-146" cy="-34" r="12" fill="#fff"/><circle cx="-96" cy="38" r="10" fill="#fff"/>')
  k.ink2 = P([-170, -170, 340, 340], '<circle cx="-26" cy="-18" r="54" fill="#fff"/><circle cx="62" cy="24" r="36" fill="#fff"/><circle cx="-88" cy="54" r="26" fill="#fff"/><circle cx="34" cy="-84" r="22" fill="#fff"/><circle cx="114" cy="-38" r="18" fill="#fff"/><circle cx="-106" cy="-76" r="16" fill="#fff"/><circle cx="-12" cy="108" r="18" fill="#fff"/><circle cx="96" cy="94" r="14" fill="#fff"/>')
  k.slash = P([-340, -150, 680, 300], area('M-324 58 C-140 -114 140 -132 326 24 C176 -48 -98 -24 -274 96 C-306 112 -338 86 -324 58Z', '#ffffff', .98) + area('M-246 84 C-96 -18 112 -32 270 36 C128 -2 -74 16 -222 106Z', '#ffffff', .65))
  k.ringFx = P([-260, -260, 520, 520], '<path d="M0 -224 C128 -224 226 -122 222 4 C218 134 114 226 -10 220 C-136 214 -226 116 -220 -12 C-214 -128 -124 -216 -14 -224 C-112 -200 -184 -116 -186 -6 C-188 106 -108 188 2 190 C114 192 192 108 190 -4 C188 -114 108 -196 0 -224Z" fill="#ffffff"/>')
  k.arc = P([-20, -430, 470, 860], `<path d="M0 -400 C240 -300 400 -120 410 30 C400 200 280 340 120 400 C260 280 320 150 310 30 C300 -120 180 -280 0 -400Z" fill="#fff"/><path d="M60 -350 C230 -240 340 -90 346 30 C340 160 270 280 170 356 C260 250 292 140 286 34 C278 -90 200 -230 60 -350Z" fill="#ffe2b0"/>`)
  k.streak = P([-300, -24, 600, 48], area('M-290 0 C-100 -20 180 -16 290 0 C180 16 -100 20 -290 0Z', '#fff'))
  k.spark = P([-90, -16, 180, 32], area('M-86 0 C-20 -13 50 -10 86 0 C50 10 -20 13 -86 0Z', '#fff'))
  k.crack = P([-420, -80, 840, 160], area('M-400 20 L-250 -6 L-170 18 L-90 -22 L0 4 L70 -26 L150 10 L260 -10 L400 14 L240 16 L170 34 L60 6 L10 40 L-80 6 L-160 42 L-250 14Z', '#160e22', .95) + area('M-90 -22 L-120 -60 L-70 -26Z M70 -26 L110 -66 L96 -20Z M10 40 L30 74 L30 20Z', '#160e22', .95) + stroke('M-240 -2 L-168 24 L-90 -14 L0 10 L70 -18 L150 16', '#ffcf9a', 5, .5))
  k.leaf0 = P([-40, -30, 80, 60], area('M-34 6 C-20 -26 20 -26 34 -4 C16 20 -16 24 -34 6Z', '#f08a5a') + stroke('M-28 4 Q0 -4 28 -4', '#a8442f', 4))
  k.leaf1 = P([-30, -30, 60, 60], area('M-24 0 C-14 -26 14 -24 24 -2 C16 22 -14 24 -24 0Z', '#ffc9a8'))
  // Signs of a knock-out, won on the road of a player.
  k.coin = P([-34, -34, 68, 68], piece('M0 -26 A26 26 0 1 1 -.1 -26Z', '#e9b440', area('M-26 -4 C-20 20 6 28 22 14 C10 34 -30 30 -26 -4Z', '#a86a22', .8) + `<circle r="16" fill="none" stroke="#fff0b4" stroke-width="4"/>` + stroke('M-7 6 C-8 -12 12 -12 8 2 C5 10 -4 8 -2 0', '#8d5418', 4), { line: 5 }))
  k.star = P([-38, -38, 76, 76], piece('M0 -31 L8.500 -11 L30 -9.500 L13.500 4.500 L18.500 26 L0 14.500 L-18.500 26 L-13.500 4.500 L-30 -9.500 L-8.500 -11Z', '#ffd860', area('M0 -31 L-8 -11 L-30 -9 L-13 4 L-18 26 L0 4Z', '#fff3c0', .8), { line: 5 }))
  k.feather = P([-46, -20, 92, 40], piece('M-40 4 C-20 -18 24 -18 42 -2 C26 14 -14 16 -30 8Z', '#f4f1ec', stroke('M-40 4 Q0 -4 38 -2', '#a9a3b4', 3) + stroke('M-10 -12 L-2 -3 M8 -13 L14 -3 M-4 10 L4 -1', '#c9c3d2', 3), { line: 4 }))
  k.paper = P([-20, -14, 40, 28], area('M-16 -8 L14 -11 L17 7 L-13 10Z', '#fff'))
  k.flag = P([-10, -20, 260, 600], piece('M0 0 H230 V560 L116 500 L0 560Z', '#b8342c', area('M0 0 H70 V560 H0Z', '#7c2230', .8) + `<circle cx="118" cy="210" r="74" fill="none" stroke="#f3dfb6" stroke-width="18"/>` + stroke('M84 236 C96 170 168 168 160 212 C154 244 108 238 116 208', '#f3dfb6', 15) + stroke('M0 40 H230', '#f3dfb6', 12)))
  return k
}
export async function buildKit() {
  const K = 0.4, list = await Promise.all(Object.entries(kit()).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, 300 + i, K, /glow|shadow|hit|arc|streak|spark|puff|leaf1|ink|slash|ringFx/.test(name) ? 0 : .2)) })))
  const { size, rects } = await sheet('kit', list)
  writeFileSync(`${out}/kit.json`, JSON.stringify({
    frames: Object.fromEntries(rects.map((r) => [r.name, { frame: { x: r.x, y: r.y, w: r.W, h: r.H }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: r.W, h: r.H }, sourceSize: { w: r.W, h: r.H }, anchor: { x: -r.p.box[0] * K / r.W, y: -r.p.box[1] * K / r.H } }])),
    meta: { image: 'kit.webp', size: { w: size[0], h: size[1] }, scale: String(K * 10) },
  }))
}
export async function build() {
  await Promise.all(Object.entries(themes).flatMap(([name, t]) => [
    layer(`${name}-sky`, sky(t), t.seed, 1280, 80), layer(`${name}-far`, far(t), t.seed + 5, 1440), layer(`${name}-mid`, mid(t), t.seed + 9, 1920), layer(`${name}-near`, near(t), t.seed + 14, 1920),
  ]))
  await buildKit()
}
