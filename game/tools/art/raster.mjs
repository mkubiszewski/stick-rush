import { resolve } from 'node:path'
import { MaxRectsPacker } from 'maxrects-packer'
import sharp from 'sharp'
import { grain } from './ink.mjs'

export const out = resolve(import.meta.dirname, '../../public/assets')
export const DENSITY = 8 // pixels of texture per world unit
export const K = DENSITY / 10

export async function raster(svg, [x, y, w, h], seed, k = K, noise = 0.16) {
  const W = Math.ceil(w * k), H = Math.ceil(h * k)
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${W / k} ${H / k}"><defs>${grain(seed, noise)}</defs><g${noise ? ' filter="url(#grain)"' : ''}>${svg}</g></svg>`
  return { data: await sharp(Buffer.from(doc)).png().toBuffer(), W, H }
}
/** Packs images into one sheet and returns frames in pixels. Bleed stops neighbours from leaking through mipmaps. */
export async function sheet(name, images, max = 2048) {
  const packer = new MaxRectsPacker(max, max, 6, { smart: true, pot: true, square: false, border: 4 })
  for (const i of images) packer.add(i.W, i.H, i)
  if (packer.bins.length !== 1) throw new Error(`${name}: ${packer.bins.length} sheets`)
  const bin = packer.bins[0]
  await sharp({ create: { width: bin.width, height: bin.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(bin.rects.map((r) => ({ input: r.data.data, left: r.x, top: r.y })))
    .webp({ quality: 92, alphaQuality: 100, smartSubsample: true, effort: 5 }).toFile(`${out}/${name}.webp`)
  return { size: [bin.width, bin.height], rects: bin.rects.map((r) => ({ ...r.data, x: r.x, y: r.y })) }
}
