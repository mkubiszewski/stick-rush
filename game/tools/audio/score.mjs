// The campaign's own melodies, read out of the first release as plain notes for the recorded orchestra. node tools/audio/score.mjs > score.json
import { readFileSync } from 'node:fs'
const code = readFileSync(new URL('../../../saga-music.js', import.meta.url), 'utf8')
const cut = (a, b) => { const i = code.indexOf(a), j = code.indexOf(b, i); if (i < 0 || j < 0) throw new Error(a); return code.slice(i, j) }
const rules = cut(' const tunes={', ' const read={}')
const { tunes, part, bar } = new Function(`const {floor}=Math;${rules};return {tunes,part,bar,forget(){hand=[]}}`)()
const order = { ABAC: 'ABC', ABACDB: 'ABCD' }, out = {}
for (const [id, t] of Object.entries(tunes)) {
  const form = order[t.form] ?? t.form, notes = []; let at = 0
  for (const s of form) for (let i = 0; i < 8; i++, at += t.beats) for (const text of t.parts) {
    const p = part(text)
    for (const o of bar(t, t[s], i, p)) notes.push([p.inst, p.line, p.lo, p.hi, p.v, p.pan, at + o.b, o.d, o.n, o.j ?? 0])
  }
  out[id] = { bpm: t.bpm, beats: at, bar: t.beats, wet: t.wet, sea: t.sea ?? 0, notes }
}
process.stdout.write(JSON.stringify(out))
