import { Assets, type Texture } from 'pixi.js'
import type { FighterSheet, PartFrame } from '../anim/figure'
import { color } from './paint/pages'

type RGB = [number, number, number]
export interface Art { texture: Texture; sheet: FighterSheet; build: 'folk' | 'big' | 'old' | 'kid' }
const skins = ['#f0b48c', '#e2a377', '#c98a5c', '#a86c48', '#8a5238', '#f3c6a6', '#d99a70']
const hairs = ['#2c2430', '#4a3024', '#7a4a2a', '#a8622e', '#c89a52', '#1f1c26', '#5c4a40']
const cloths = ['#4a4a5c', '#5c4a3c', '#3f5450', '#6a5a44', '#4c4238', '#3a4660', '#5a3f48']
const linens = ['#e4d6b8', '#cdb68a', '#a8b2a4', '#c99a6a', '#8fa3b0']
const GREY = '#d8d2ca'
/** Whoever is known by name keeps the same skin and hair in every chapter. */
const known: Record<string, { skin?: string; hair?: string; two?: string; body?: Body }> = {
  dorota: { hair: '#5a3a2c' }, bronia: { hair: GREY, body: 'dress' }, zofia: { hair: GREY }, lina: { hair: '#3a4470', body: 'coat' }, hipolit: { hair: GREY, two: '#3a4660', body: 'coat' }, kluska: { two: '#5c4a3c', body: 'coat' },
  pipa: { hair: '#7a4a2a' }, wiesiek: { hair: GREY }, lena: { hair: '#2c2430', two: '#f7f0e4', body: 'dress' }, wit: { body: 'coat' }, rownia: { two: '#a83a34', body: 'uniform' }, bec: { hair: '#7a2f1e', two: '#b8442e' }, babcia: { hair: GREY }, dyszel: { hair: '#4a3024' },
}
type Body = 'work' | 'coat' | 'dress' | 'big' | 'uniform'
const bodies: Record<string, Body> = { cap: 'work', straw: 'work', bun: 'dress', kid: 'work', beard: 'big', hood: 'coat', helm: 'uniform', horns: 'big', plume: 'coat', crow: 'coat', crown: 'coat', mask: 'coat', ninja: 'coat' }
const elder = new Set(['bronia', 'babcia', 'dziadek', 'wiesiek', 'zofia', 'baba', 'dziad'])
const seed = (k: string): number => { let n = 7; for (const c of k) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n }
const rgb = (c: string): RGB => { const v = color(c); return [v[0] / 255, v[1] / 255, v[2] / 255] }
const from = <T>(a: T[], n: number): T => a[n % a.length]!
/** Colours of the story are written for thin figures; on a whole coat they need a little more body. */
const cloth = (c: string): RGB => { const v = rgb(c), l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; return v.map((x) => Math.max(0, (l + (x - l) * 1.25) * 0.86)) as RGB }

let raw: Promise<{ texture: Texture; sheet: FighterSheet }> | null = null
export function loadFolk(): Promise<{ texture: Texture; sheet: FighterSheet }> {
  raw ??= (async () => {
    const [texture, res] = await Promise.all([Assets.load<Texture>({ src: 'assets/folk.webp', data: { autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear' } }), fetch('assets/folk.json')])
    if (!res.ok) throw new Error(`folk: ${res.status}`)
    return { texture, sheet: await res.json() as FighterSheet }
  })()
  raw.catch(() => { raw = null })
  return raw
}
/** Dresses one person out of the shared sheet. The same name always gets the same clothes. */
export function dress(all: { texture: Texture; sheet: FighterSheet }, kind: string, col: string, hat: string, size: number): Art {
  const n = seed(kind), k = known[kind] ?? {}, f = all.sheet.frames, body = k.body ?? (size >= 1.18 ? 'big' : bodies[hat] ?? from<Body>(['work', 'coat'], n >>> 3)), big = body === 'big', gown = body === 'dress', old = elder.has(kind) || hat === 'beard'
  const head = hat === 'ninja' ? 'mask' : f['top_' + hat] ? hat : hat === 'bun' ? 'bun' : 'plain', frames: Record<string, PartFrame> = {}
  const put = (name: string, src: string): void => { if (f[src]) frames[name] = f[src] }
  put('leg', big ? 'legBig' : gown ? 'legBare' : 'leg'); put('arm', big ? 'armBig' : body === 'work' && n % 3 || gown ? 'armRoll' : 'arm'); put('foot', big ? 'footBig' : 'foot')
  put('fist', big ? 'fistBig' : 'fist'); put('open', big ? 'openBig' : 'open'); put('chest', { work: 'chestWork', coat: 'chestCoat', dress: 'chestDress', big: 'chestBig', uniform: 'chestUniform' }[body]); put('hips', big ? 'hipsBig' : 'hips')
  if (gown) put('skirt', n % 2 ? 'skirtApron' : 'skirt'); else if (body !== 'work') { put('flapF', 'flapF'); put('flapB', 'flapB') }
  if (body === 'work' && head !== 'kid') put('collar', 'kerchief')
  put('scarf', 'scarf'); put('skull', big ? 'jaw' : 'skull'); put('top', 'top_' + head); if (head === 'bun') put('back', 'back_bun')
  for (const m of ['calm', 'fierce', 'hurt', 'blink', 'smile', 'talk', 'sad', 'awe']) put('face_' + m, (old ? 'old_' : 'face_') + m)
  const dye = [cloth(col), rgb(k.two ?? (gown ? from(linens, n >>> 2) : from(cloths, n >>> 2))), rgb(k.hair ?? (old ? GREY : from(hairs, n >>> 4))), rgb(k.skin ?? from(skins, n >>> 5))]
  return { texture: all.texture, sheet: { density: all.sheet.density, size: all.sheet.size, heavy: big, scarf: '#eadfc6', frames, dye: dye as RGB[], child: size < 0.72 }, build: size < 0.72 ? 'kid' : old ? 'old' : big ? 'big' : 'folk' }
}
