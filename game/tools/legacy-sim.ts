import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Serves the untouched legacy simulation as `virtual:legacy-sim`.
 *
 * The four source files stay the single source of truth for rules. They are wrapped in one factory that
 *  - receives `Math`, so both ends of an online match compute identical results in every browser,
 *  - optionally hands `walk` and `leap` to the new controller (a later declaration wins in a function body).
 * Every rewrite is asserted: if the legacy file changes shape, the build stops instead of drifting.
 */
export const root = resolve(import.meta.dirname, '../..')
export const files = ['brawl-maps.js', 'brawl-gear.js', 'brawl.js', 'brawl-bot.js']
/** The first release's school, tournament, course and road of a player: pure bookkeeping over the same rules. */
const modes = ['brawl-solo.js', 'brawl-course.js', 'brawl-road.js']
const id = 'virtual:legacy-sim', textId = 'virtual:legacy-text', modesId = 'virtual:legacy-modes'

/** English for the names the rules carry (arenas, fighters, cards, twists). Campaign lines never enter this bundle. */
function texts(): string {
  const said = new Set<string>()
  for (const f of ['brawl-maps.js', 'brawl-gear.js', ...modes]) for (const m of readFileSync(resolve(root, f), 'utf8').matchAll(/'([^'\n]{2,})'/g)) said.add(m[1]!)
  const out: Record<string, string> = {}
  for (const line of readFileSync(resolve(root, 'lang-en.js'), 'utf8').split('\n')) { const [pl, en] = line.split('=>'); if (pl && en && said.has(pl)) out[pl] = en }
  if (Object.keys(out).length < 60) throw new Error('legacy-text: the translation file changed shape')
  return 'export default ' + JSON.stringify(out)
}

export function swap(code: string, from: string, to: string): string {
  if (code.split(from).length !== 2) throw new Error(`legacy-sim: expected exactly one "${from}"`)
  return code.replace(from, () => to)
}

/** Declares `Arenas`, `Gear`, `Brawl` and `Bot` inside a function that already has `Math`, `mover` and `extraMaps`. */
export function rules(): string {
  const src = Object.fromEntries(files.map((f) => [f, readFileSync(resolve(root, f), 'utf8')])) as Record<string, string>
  let brawl = src['brawl.js']!
  // `**` may differ in the last bit between engines; these are the only places the rules use it.
  brawl = swap(brawl, 's.wave**2*.006', 's.wave*s.wave*.006')
  brawl = swap(brawl, 'p.st.reach**.5', 'sqrt(p.st.reach)')
  brawl = swap(brawl, '.6**(rep-1)*.94**max(0,c.n-3)', 'Math.powi(.6,rep-1)*Math.powi(.94,max(0,c.n-3))')
  brawl = swap(brawl, ' function walk(s,p,dir,b,tap){', ' function walkV1(s,p,dir,b,tap){')
  brawl = swap(brawl, ' function leap(s,p,b,dir){', ' function leapV1(s,p,b,dir){')
  brawl = swap(
    brawl,
    ' return {plug,bits,',
    ` const env={ice:p=>world.find(q=>q.i===p.ride)?.t===I,turbo:s=>twist(s,'turbo'),light:s=>twist(s,'moon')||!!arenas.maps[s.map].gravity,wide:s=>wide(s)>1280,sprint,vault,trick,emit}
 function walk(s,p,dir,b,tap){return mover?mover.walk(env,s,p,dir,b,tap):walkV1(s,p,dir,b,tap)}
 function leap(s,p,b,dir){return mover?mover.leap(env,s,p,b,dir):leapV1(s,p,b,dir)}
 return {plug,bits,`,
  )
  return `const module = undefined, require = undefined;
${src['brawl-maps.js']}
for (const m of extraMaps) Arenas.maps.push(m);
${src['brawl-gear.js']}
${brawl}
${src['brawl-bot.js']}`
}
const wrap = (): string => `export function createLegacy(Math, mover, extraMaps = []) {
${rules()}
return { Arenas, Gear, Brawl, Bot };
}`

export function legacySim(): Plugin {
  return {
    name: 'legacy-sim',
    resolveId: (q) => (q === id || q === textId || q === modesId ? '\0' + q : null),
    load(q) {
      if (q === '\0' + textId) return texts()
      if (q === '\0' + modesId) return `export function createModes(Brawl, Arenas) {\nconst module = undefined;\n${modes.map((f) => { this.addWatchFile(resolve(root, f)); return readFileSync(resolve(root, f), 'utf8') }).join('\n')}\nreturn { Solo, Course, Road };\n}`
      if (q !== '\0' + id) return null
      for (const f of files) this.addWatchFile(resolve(root, f))
      return wrap()
    },
  }
}
