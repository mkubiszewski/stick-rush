import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { out } from './raster.mjs'
import { suits, weave } from './wardrobe.mjs'

export const painted = new Set(['bull', 'scarf'])
const dye = { chest: 'coat', chestQ: 'coat', shoulder: 'coat', flapB: 'coat', flapF: 'trim', hips: 'sash', hipsQ: 'sash', sash: 'sash', leg: 'pants', foot: 'shoe' }

async function pattern(suit, name, w, h) {
  if (!['chest', 'chestQ', 'leg'].includes(name)) return
  const lines = weave(suit, 0, 180, name === 'leg')
  if (!lines) return
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="-110 0 220 180" preserveAspectRatio="none">${lines}</svg>`
  return sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
}

// Protect the ink, let highlights show through the dye, keep the exact cutout.
function tint(buf, i, rgb, motif, j) {
  const l = 0.3 * buf[i] + 0.6 * buf[i + 1] + 0.1 * buf[i + 2]
  const strength = Math.min(0.82, Math.max(0, (l - 14) / 32))
  const thread = motif ? motif[j + 3] / 340 : 0
  for (let k = 0; k < 3; k++) {
    const cloth = rgb[k] * Math.min(1.15, 0.32 + l / 110) + Math.max(0, l - 105) * 0.6
    const color = motif ? cloth + thread * (motif[j + k] - cloth) : cloth
    buf[i + k] = Math.min(255, Math.round(buf[i + k] * (1 - strength) + color * strength))
  }
}

export async function dressPainted(id) {
  const file = out + '/fighter-' + id
  const { frames, size: [width, height] } = JSON.parse(readFileSync(file + '.json', 'utf8'))
  const master = await sharp(file + '.webp').ensureAlpha().raw().toBuffer()
  for (const [index, suit] of suits.entries()) {
    if (!suit) continue
    const pixels = Buffer.from(master)
    for (const [name, field] of Object.entries(dye)) {
      if (!frames[name]) continue
      const [x, y, w, h] = frames[name].r
      const rows = name === 'leg' ? Math.floor(h * 0.65) : h
      const motif = await pattern(suit, name, w, rows)
      const rgb = Buffer.from(suit[field].slice(1), 'hex')
      for (let v = 0; v < rows; v++) for (let u = 0; u < w; u++) {
        const i = ((y + v) * width + x + u) * 4
        if (pixels[i + 3]) tint(pixels, i, rgb, motif, (v * w + u) * 4)
      }
    }
    await sharp(pixels, { raw: { width, height, channels: 4 } })
      .webp({ quality: 86, alphaQuality: 100 }).toFile(file + '-' + index + '.webp')
  }
}
