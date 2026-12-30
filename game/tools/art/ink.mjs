/** Drawing vocabulary shared by every authored part. Units: 10 px of artwork = 1 world unit. */
export const INK = '#1a1420'
let serial = 0
export const uid = (p = 'i') => `${p}${++serial}`

/** One inked shape: heavy outer contour, then everything else clipped inside it. */
export function piece(d, base, inner = '', { line = 11, ink = INK } = {}) {
  const id = uid('c')
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>
<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round"/>
<g clip-path="url(#${id})"><path d="${d}" fill="${base}"/>${inner}</g>`
}
export const area = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`
export const stroke = (d, color, w = 4, o = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
export const fold = (d, w = 5) => stroke(d, INK, w, 0.75)

/** A brush mark that swells in the middle and dies at both ends: from, control, to, thickness. */
export function brush([x0, y0], [cx, cy], [x1, y1], w, color = INK, o = 1) {
  const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, ox = nx / l * w, oy = ny / l * w
  return `<path d="M${x0} ${y0} Q${cx + ox} ${cy + oy} ${x1} ${y1} Q${cx - ox} ${cy - oy} ${x0} ${y0}Z" fill="${color}" opacity="${o}"/>`
}
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255]
  // Shadows lean to violet and lights to amber, so nothing turns grey.
  const to = k < 0 ? [34, 18, 58] : [255, 226, 176], a = Math.abs(k)
  return '#' + c.map((v, i) => Math.round(v + (to[i] - v) * a).toString(16).padStart(2, '0')).join('')
}
/** Paper grain and dry-brush streaks, applied to finished parts. */
export const grain = (seed, amount = 0.16) => `<filter id="grain" filterUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.035 0.011" numOctaves="4" seed="${seed}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.5  1.6 0 0 0 -0.62" result="m"/>
<feComponentTransfer in="m" result="a"><feFuncA type="linear" slope="${amount * 3}"/></feComponentTransfer>
<feComposite in="a" in2="SourceAlpha" operator="in" result="t"/>
<feBlend in="t" in2="SourceGraphic" mode="multiply" result="b"/><feComposite in="b" in2="SourceAlpha" operator="in"/></filter>`
