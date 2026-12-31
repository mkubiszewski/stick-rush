import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { expect, it } from 'vitest'

it.each(['scarf', 'bull'])('%s keeps its rig and distinct cloth across ten looks', async id => {
  const file = 'public/assets/fighter-' + id
  const { frames, size } = JSON.parse(readFileSync(file + '.json', 'utf8'))
  for (const { r: [x, y, w, h] } of Object.values(frames) as { r: [number, number, number, number] }[]) {
    expect(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= size[0] && y + h <= size[1]).toBe(true)
  }
  const [left, top, width, height] = frames.chest.r
  const coats = new Set<string>()
  let master: Buffer | undefined
  for (let n = 0; n < 10; n++) {
    const atlas = sharp(file + (n ? '-' + n : '') + '.webp')
    const meta = await atlas.metadata()
    expect([meta.width, meta.height]).toEqual(size)
    const alpha = await atlas.clone().extractChannel('alpha').raw().toBuffer()
    master ??= alpha
    expect(alpha.equals(master), 'alpha mismatch on outfit ' + n).toBe(true)
    const coat = await atlas.extract({ left, top, width, height }).raw().toBuffer()
    coats.add(createHash('sha256').update(coat).digest('hex'))
  }
  expect(coats.size).toBe(10)
}, 30000)
