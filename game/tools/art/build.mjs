import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build as arena, buildKit } from './arena.mjs'
import { build as gear } from './gear.mjs'
import { cast, parts } from './figures.mjs'
import { folk } from './folk.mjs'
import { dressed } from './wardrobe.mjs'
import { painted, dressPainted } from './painted.mjs'
import { DENSITY, K, out, raster, sheet } from './raster.mjs'

async function figures() {
  await Promise.all(cast.map(async (who, n) => {
    if (painted.has(who.id)) return // Painted masters and their frame maps are checked in.
    const list = await Promise.all(Object.entries(parts(who)).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, n * 40 + i)) })))
    const { size, rects } = await sheet('fighter-' + who.id, list)
    const frames = Object.fromEntries(rects.map((r) => [r.name, { r: [r.x, r.y, r.W, r.H], o: [-r.p.box[0] * K, -r.p.box[1] * K], ...(r.p.length ? { l: r.p.length * K } : {}) }]))
    writeFileSync(`${out}/fighter-${who.id}.json`, JSON.stringify({ density: DENSITY, heavy: who.heavy, scarf: who.c.scarf, size, frames }))
  }))
}
/** Outfits are the same drawings in other cloth. Boxes do not change, so every variant shares the frames of its fighter. */
async function wardrobe() {
  for (const [n, who] of cast.entries()) if (who.id !== 'pal') {
    if (painted.has(who.id)) { await dressPainted(who.id); continue }
    const base = JSON.stringify(JSON.parse(readFileSync(`${out}/fighter-${who.id}.json`, 'utf8')).frames)
    for (let suit = 1; suit <= 9; suit++) {
      const list = await Promise.all(Object.entries(parts({ ...who, c: dressed(who.c, suit) })).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, n * 40 + i)) })))
      const { rects } = await sheet(`fighter-${who.id}-${suit}`, list), frames = Object.fromEntries(rects.map((r) => [r.name, { r: [r.x, r.y, r.W, r.H], o: [-r.p.box[0] * K, -r.p.box[1] * K], ...(r.p.length ? { l: r.p.length * K } : {}) }]))
      if (JSON.stringify(frames) !== base) throw new Error(`${who.id} ${suit}: the sheet is packed differently from the plain one`)
    }
  }
}
async function people() {
  const list = await Promise.all(Object.entries(folk()).map(async ([name, p], i) => ({ name, p, ...(await raster(p.svg, p.box, 900 + i, K, 0.1)) })))
  const { size, rects } = await sheet('folk', list)
  writeFileSync(`${out}/folk.json`, JSON.stringify({ density: DENSITY, size, frames: Object.fromEntries(rects.map((r) => [r.name, { r: [r.x, r.y, r.W, r.H], o: [-r.p.box[0] * K, -r.p.box[1] * K], ...(r.p.length ? { l: r.p.length * K } : {}) }])) }))
}
const only = process.argv[2]
mkdirSync(out, { recursive: true })
if (!only || only === 'figures') await figures()
if (!only || only === 'wardrobe') await wardrobe()
if (!only || only === 'folk') await people()
if (!only || only === 'arena') await arena()
if (only === 'kit') await buildKit()
if (!only || only === 'gear') await gear()
