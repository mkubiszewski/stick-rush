import { mkdirSync, writeFileSync } from 'node:fs'
import { build as arena } from './arena.mjs'
import { build as gear } from './gear.mjs'
import { cast, parts } from './figures.mjs'
import { folk } from './folk.mjs'
import { DENSITY, K, out, raster, sheet } from './raster.mjs'

async function figures() {
  await Promise.all(cast.map(async (who, n) => {
    const list = await Promise.all(Object.entries(parts(who)).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, n * 40 + i)) })))
    const { size, rects } = await sheet('fighter-' + who.id, list)
    const frames = Object.fromEntries(rects.map((r) => [r.name, { r: [r.x, r.y, r.W, r.H], o: [-r.p.box[0] * K, -r.p.box[1] * K], ...(r.p.length ? { l: r.p.length * K } : {}) }]))
    writeFileSync(`${out}/fighter-${who.id}.json`, JSON.stringify({ density: DENSITY, heavy: who.heavy, scarf: who.c.scarf, size, frames }))
  }))
}
async function people() {
  const list = await Promise.all(Object.entries(folk()).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, 900 + i, K, 0.1)) })))
  const { size, rects } = await sheet('folk', list)
  writeFileSync(`${out}/folk.json`, JSON.stringify({ density: DENSITY, size, frames: Object.fromEntries(rects.map((r) => [r.name, { r: [r.x, r.y, r.W, r.H], o: [-r.p.box[0] * K, -r.p.box[1] * K], ...(r.p.length ? { l: r.p.length * K } : {}) }])) }))
}
const only = process.argv[2]
mkdirSync(out, { recursive: true })
if (!only || only === 'figures') await figures()
if (!only || only === 'folk') await people()
if (!only || only === 'arena') await arena()
if (!only || only === 'gear') await gear()
