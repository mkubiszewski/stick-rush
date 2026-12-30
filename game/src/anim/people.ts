import { clip, type Clip, type Key } from './pose'

/**
 * How the people of the campaign stand, walk, talk, rest and hold on. Written for somebody who is not about to hit anyone:
 * arms hang, the chin is up, weight rests on one leg. Everything runs in ticks except `stroll`, which runs on ground covered.
 */
export const easy: Key = { x: 0, y: -2.7, rot: 0, t: 2, c: 2, h: -3, sh: 0.1, nx: 4.5, ny: 0, na: 0, fx: -6, fy: 0, fa: 5, ax: 5, ay: 24, bx: 0, by: 24.6, ae: 1, be: 1, sq: 0 }
const e = (k: Key): Key => ({ ...easy, ...k })
const O = { a: 'open', b: 'open' } as const
const loop = { loop: true, plant: true }, calm = { ...loop, flow: true }, hang: Key = { ...easy, y: 0, nx: 5, ny: -4, na: 40, fx: -6, fy: -1, fa: 52 }

export const people = {
  // ------------------------------------------------------------ standing and walking
  stand: clip(easy, [[0, {}, 'io', O], [30, { y: -2.1, c: 3.4, ay: 23.2, by: 23.8, h: -2 }], [64, { y: -2.9, c: 1.4, ay: 24.2, h: -4 }], [96, { y: -2.3, c: 3, h: -2.6, ay: 23.6 }], [130, { y: -2.7, c: 2, h: -3, ay: 24, by: 24.6 }]], calm),
  standBig: clip(e({ y: 0.6, nx: 11, fx: -11, c: 6, h: -7, ax: 10, ay: 21, bx: -4, by: 22 }), [[0, {}, 'io', O], [38, { y: 1.8, c: 9, ay: 22.4, by: 23 }], [80, { y: 0, c: 4, ay: 20 }], [116, { y: 0.6, c: 6, ay: 21, by: 22 }]], calm),
  standOld: clip(e({ y: 0.9, t: 14, c: 18, h: -26, nx: 7, ax: 9, ay: 21, bx: 6, by: 22 }), [[0, {}, 'io', O], [44, { y: 1.9, c: 20, ay: 22, h: -28 }], [96, { y: 0.9, c: 18, ay: 21, h: -26 }]], calm),
  // A hero at ease: ready, but not threatening anyone.
  ready: clip(e({ y: -2, t: 3, c: 1, nx: 7, fx: -7, fa: 8, ax: 6, ay: 21, bx: 3, by: 22 }), [[0, {}], [22, { y: -0.7, c: 2.6, ay: 20.2, by: 21 }], [50, { y: -2.1, c: 0.4, ay: 21.4 }], [78, { y: -1.7, c: 1, ay: 21, by: 22 }]], calm),
  stroll: clip({ ...easy, sh: 0 }, [
    [0, { y: 0.4, sh: -0.4, nx: 17, na: -16, fx: -16, fy: -2, fa: 40, ax: -8, ay: 23, bx: 9, by: 22 }, 'io', O], [0.13, { y: 1.2, nx: 8.6, na: 0, fx: -13, fy: -8, fa: 46, ax: -5, ay: 24, bx: 6, by: 23 }, 'lin'],
    [0.27, { y: -1.2, sh: 0, nx: -1, fx: 3, fy: -7, fa: 10, ax: 1, ay: 24.6, bx: 1, by: 24.4 }, 'lin'], [0.42, { y: -1.6, sh: 0.3, nx: -11.5, na: 14, fx: 17, fy: -4, fa: -16, ax: 7, ay: 23, bx: -6, by: 23.4 }, 'lin'],
    [0.5, { y: 0.4, sh: 0.4, fx: 17, fy: 0, fa: -16, nx: -16, ny: -2, na: 40, bx: -8, by: 23, ax: 9, ay: 22 }, 'lin'], [0.63, { y: 1.2, fx: 8.6, fa: 0, nx: -13, ny: -8, na: 46, bx: -5, by: 24, ax: 6, ay: 23 }, 'lin'],
    [0.77, { y: -1.2, sh: 0, fx: -1, nx: 3, ny: -7, na: 10, bx: 1, by: 24.6, ax: 1, ay: 24.4 }, 'lin'], [0.92, { y: -1.6, sh: -0.3, fx: -11.5, fa: 14, nx: 17, ny: -4, na: -16, bx: 7, by: 23, ax: -6, ay: 23.4 }, 'lin'],
    [1, { y: 0.4, sh: -0.4, nx: 17, ny: 0, na: -16, fx: -16, fy: -2, fa: 40, ax: -8, ay: 23, bx: 9, by: 22 }, 'lin'],
  ], { loop: true, flow: true }),
  // ------------------------------------------------------------ talking and listening
  tell: clip(easy, [
    [0, { ax: 13, ay: 12 }, 'io', O], [14, { t: 5, h: -6, ax: 20, ay: 3 }, 'out'], [26, { ax: 17, ay: 8 }], [38, { t: 3, h: 1, ax: 21, ay: 2, bx: 6, by: 20 }, 'out'], [58, { ax: 12, ay: 14, bx: 14, by: 10, h: -4 }], [74, { t: 6, bx: 19, by: 4, ax: 15, ay: 9, h: -8 }, 'out'], [92, { bx: 12, by: 14, t: 2 }], [112, { ax: 13, ay: 12, bx: 0, by: 24.6, h: -3 }],
  ], loop),
  scold: clip(e({ y: -1.1, t: 9, c: 6, h: -12, nx: 10, fx: -10, bx: -7, by: 12, be: 1 }), [
    [0, { ax: 14, ay: -4 }, 'io', { a: 'fist', b: 'fist' }], [9, { ax: 23, ay: -3, t: 13 }, 'snap'], [20, { ax: 17, ay: -9, t: 9 }], [29, { ax: 24, ay: -1, t: 14 }, 'snap'], [46, { ax: 15, ay: -7, t: 8 }], [66, { ax: 14, ay: -4, t: 9 }],
  ], loop),
  sorrow: clip(e({ y: -0.7, t: 9, c: 15, h: 14, ax: 8, ay: 22, bx: 5, by: 23 }), [[0, {}, 'io', O], [40, { y: 0.3, c: 18, h: 20 }], [70, { h: 6, ax: 13, ay: 14 }], [96, { y: -0.7, c: 15, h: 14, ax: 8, ay: 22 }]], calm),
  cower: clip(e({ x: -3, y: 0.9, t: -8, c: 16, h: 2, nx: 8, fx: -10, ax: 12, ay: -3, bx: 10, by: -6 }), [[0, {}, 'io', O], [7, { x: -3.8, ay: -4 }], [14, { x: -2.8, ay: -2.4 }], [22, { x: -3, ay: -3 }]], loop),
  marvel: clip(e({ t: -5, c: -8, h: -16, ax: 15, ay: 6, bx: 9, by: 9, nx: 8, fx: -8 }), [[0, {}, 'io', O], [30, { h: -20, ax: 17, ay: 2, bx: 11, by: 5 }], [62, { h: -16, ax: 15, ay: 6, bx: 9, by: 9 }]], calm),
  akimbo: clip(e({ t: -4, c: -5, h: -6, nx: 9, fx: -9, ax: -5, ay: 15, ae: -1, bx: 9, by: 14 }), [[0, {}], [34, { c: -7, h: -9, y: -3 }], [72, { c: -5, h: -6, y: -2.7 }]], calm),
  asking: clip(easy, [[0, { h: 6, ax: 10, ay: 16, bx: 6, by: 19 }, 'io', O], [16, { t: 6, h: 10, ax: 18, ay: 7, bx: 15, by: 8 }, 'out'], [46, { h: 2, ax: 17, ay: 9, bx: 14, by: 10 }], [76, { t: 2, h: 6, ax: 10, ay: 16, bx: 6, by: 19 }]], loop),
  chuckle: clip(e({ t: -2, c: 0, h: -10, ax: 9, ay: 12, bx: 4, by: 20 }), [[0, {}, 'io', O], [5, { y: -1.3, c: 5 }], [10, { y: -3, c: -1 }], [15, { y: -1.3, c: 5 }], [20, { y: -3, c: -1 }], [44, { y: -2.7, c: 0, ax: 15, ay: 8 }], [70, { ax: 9, ay: 12 }]], loop),
  listen: clip(e({ h: -5 }), [[0, {}, 'io', O], [46, { h: -5 }], [52, { h: 4 }], [60, { h: -5 }], [66, { h: 2 }], [74, { h: -5 }], [120, { y: -2.1, c: 3.4 }], [160, { y: -2.7, c: 2 }]], loop),
  // ------------------------------------------------------------ what a scene asks for
  sit: clip({ ...easy, x: -3, y: 19, t: -3, c: 9, h: -4, nx: 17, ny: 0, na: 0, fx: 14, fy: 0, fa: 0, ax: 13, ay: 13, bx: 11, by: 14 }, [[0, {}, 'io', O], [44, { c: 11, y: 19.4, ay: 13.8 }], [90, { c: 9, y: 19, ay: 13 }]], { loop: true }),
  sitTell: clip({ ...easy, x: -3, y: 19, t: 1, c: 8, h: -6, nx: 17, na: 0, fx: 14, fa: 0, ax: 13, ay: 13, bx: 11, by: 14 }, [[0, {}, 'io', O], [14, { ax: 19, ay: 2, t: 4 }, 'out'], [34, { ax: 15, ay: 8 }], [48, { ax: 20, ay: 1, h: 1 }, 'out'], [76, { ax: 13, ay: 13, h: -6, t: 1 }]], { loop: true }),
  sleep: clip({ ...easy, x: 0, y: 33.4, rot: -88, t: 2, c: 6, h: 8, nx: 8, ny: 28, na: 40, fx: -1, fy: 32, fa: 50, ax: 10, ay: 9, bx: -4, by: 15 }, [[0, {}, 'io', { mood: 'blink', ...O }], [56, { c: 9, ay: 7.6 }, 'io'], [130, { c: 6, ay: 9 }]], { loop: true }),
  doze: clip({ ...easy, x: -4, y: 19.4, t: 0, c: 20, h: 26, nx: 18, na: -10, fx: 14, fa: 0, ax: 12, ay: 16, bx: 10, by: 17 }, [[0, {}, 'io', { mood: 'blink', ...O }], [70, { c: 24, h: 34 }], [82, { c: 17, h: 12 }, 'out'], [140, { c: 20, h: 26 }]], { loop: true }),
  wave: clip(e({ t: -2, h: -8 }), [[0, { ax: 11, ay: -20 }, 'io', { mood: 'smile', ...O }], [8, { ax: 18, ay: -17 }], [16, { ax: 6, ay: -23 }], [24, { ax: 18, ay: -17 }], [32, { ax: 6, ay: -23 }], [40, { ax: 11, ay: -20 }]], loop),
  cheer: clip(e({ t: -4, c: -6, h: -12, nx: 8, fx: -8 }), [[0, { y: 5, ax: 9, ay: -17, bx: -4, by: -19 }, 'io', { mood: 'smile' }], [7, { y: -2, ax: 12, ay: -23, bx: -8, by: -23, sq: 0.05, na: 24, fa: 28 }, 'out'], [15, { y: 5.6, ax: 8, ay: -15, bx: -4, by: -17, sq: -0.03, na: 0, fa: 5 }, 'in'], [22, { y: 5, sq: 0, ax: 9, ay: -17, bx: -4, by: -19 }]], loop),
  dance: clip(easy, [
    [0, { x: -4, y: 6, t: -6, c: 8, nx: 11, ny: 0, fx: -9, ax: 17, ay: -11, bx: -13, by: 6 }, 'io', { mood: 'smile', ...O }], [9, { x: 0, y: 0, ny: -13, na: 26, nx: 9 }, 'out'], [18, { x: 4, y: 6, t: 8, c: -4, nx: 12, ny: 0, na: 0, ax: 9, ay: 9, bx: -11, by: -14 }, 'in'],
    [27, { x: 0, y: 0, fy: -13, fa: 44, fx: -6 }, 'out'], [36, { x: -4, y: 6, t: -6, c: 8, nx: 11, fy: 0, fa: 5, fx: -9, ax: 17, ay: -11, bx: -13, by: 6 }, 'in'],
  ], { loop: true }),
  flail: clip({ ...hang, t: -8, c: -12, h: -18 }, [[0, { ax: 17, ay: -16, bx: -18, by: -11, nx: 14, ny: -13, fx: -9, fy: -3 }, 'io', { mood: 'awe', ...O }], [5, { ax: 21, ay: -4, bx: -11, by: -20, nx: 4, ny: -3, fx: 6, fy: -14 }], [10, { ax: 9, ay: -22, bx: -20, by: -2, nx: -6, ny: -5, fx: 14, fy: -9 }], [15, { ax: 17, ay: -16, bx: -18, by: -11, nx: 14, ny: -13, fx: -9, fy: -3 }]], { loop: true }),
  climb: clip({ ...hang, t: 4, c: 0, h: -14, x: -2 }, [[0, { ax: 12, ay: -21, bx: 12, by: -5, nx: 8, ny: -14, na: 0, fx: 7, fy: -2, fa: 20 }, 'io'], [12, { ax: 12, ay: -5, bx: 12, by: -21, nx: 7, ny: -2, na: 20, fx: 8, fy: -14, fa: 0 }], [24, { ax: 12, ay: -21, bx: 12, by: -5, nx: 8, ny: -14, na: 0, fx: 7, fy: -2, fa: 20 }]], { loop: true }),
  dangle: clip({ ...hang, t: -3, c: -4, h: -14 }, [[0, { ax: 5, ay: -25, bx: 3, by: -25, nx: 9, fx: -3 }, 'io', { mood: 'awe' }], [12, { nx: 1, ny: -8, fx: 5, fy: 0 }], [24, { nx: 9, ny: -4, fx: -3, fy: -1 }]], { loop: true }),
  carry: clip(e({ y: -0.1, t: -5, c: 3, h: -4, nx: 9, fx: -9, ax: 15, ay: 10, bx: 15, by: 12 }), [[0, {}], [30, { y: 0.9, ay: 11, by: 13 }], [62, { y: -0.1, ay: 10, by: 12 }]], calm),
  carryWalk: clip({ ...easy, sh: 0, t: -4, ax: 15, ay: 10, bx: 15, by: 12 }, [
    [0, { y: 1.4, nx: 17, na: -16, fx: -16, fy: -2, fa: 40 }], [0.13, { y: 2.4, nx: 8.6, na: 0, fx: -13, fy: -8, fa: 46 }, 'lin'], [0.27, { y: 0, nx: -1, fx: 3, fy: -7, fa: 10 }, 'lin'], [0.42, { y: -0.6, nx: -11.5, na: 14, fx: 17, fy: -4, fa: -16 }, 'lin'],
    [0.5, { y: 1.4, fx: 17, fy: 0, fa: -16, nx: -16, ny: -2, na: 40 }, 'lin'], [0.63, { y: 2.4, fx: 8.6, fa: 0, nx: -13, ny: -8, na: 46 }, 'lin'], [0.77, { y: 0, fx: -1, nx: 3, ny: -7, na: 10 }, 'lin'], [0.92, { y: -0.6, fx: -11.5, fa: 14, nx: 17, ny: -4, na: -16 }, 'lin'], [1, { y: 1.4, nx: 17, ny: 0, na: -16, fx: -16, fy: -2, fa: 40 }, 'lin'],
  ], { loop: true, flow: true }),
  hoist: clip(e({ y: 0.9, t: 0, c: -3, h: -8, nx: 9, fx: -9, ax: 7, ay: -24, bx: 3, by: -24 }), [[0, {}], [34, { y: 1.9, ay: -23.4, by: -23.4 }], [70, { y: 0.9, ay: -24, by: -24 }]], calm),
  /** On a mat: hips by the ground, knees up. */
  sitLow: clip({ ...easy, x: -9, y: 26, t: -2, c: 12, h: -4, nx: 14, ny: 0, na: 0, fx: 9, fy: 0, fa: 0, ax: 14, ay: 11, bx: 12, by: 12 }, [[0, {}, 'io', O], [44, { c: 14, y: 25.7, ay: 12 }], [92, { c: 12, y: 26, ay: 11 }]], { loop: true }),
  kneel: clip(e({ x: -2, y: 18, t: 10, c: 10, h: -10, nx: 14, ny: 0, na: 0, fx: -17, fy: -3, fa: 74, ax: 14, ay: 15, bx: 11, by: 17 }), [[0, {}, 'io', O], [40, { c: 13, ay: 16 }], [84, { c: 10, ay: 15 }]], { loop: true }),
  work: clip(e({ x: -2, y: 18, t: 14, c: 12, h: -8, nx: 14, fx: -17, fy: -3, fa: 74, ax: 10, ay: 2, bx: 14, by: 17 }), [[0, {}], [7, { ax: 20, ay: 15, t: 20 }, 'snap'], [12, { ax: 19, ay: 13 }], [30, { ax: 10, ay: 0, t: 12 }], [44, { ax: 10, ay: 2, t: 14 }]], { loop: true }),
  point: clip(e({ t: 6, h: -6, nx: 10, fx: -9 }), [[0, { ax: 25, ay: -4 }, 'io'], [30, { ax: 26, ay: -6 }], [60, { ax: 25, ay: -4 }]], loop),
  bow: clip(e({ x: -5, y: 5, t: 40, c: 22, h: 6, ax: 12, ay: 20, bx: 8, by: 22, nx: 6 }), [[0, {}, 'io', O], [50, { t: 43 }], [100, { t: 40 }]], calm),
  arms: clip(e({ t: -3, c: -2, h: -4, nx: 9, fx: -8, ax: 9, ay: 9, bx: 12, by: 8 }), [[0, {}], [40, { c: 0, ay: 9.6, by: 8.6 }], [92, { c: -2, ay: 9, by: 8 }]], calm),
  lean: clip(e({ x: -6, y: -1.1, t: -16, c: 8, h: 4, nx: 13, fx: 3, ax: 9, ay: 10, bx: 11, by: 9 }), [[0, {}], [48, { c: 10, h: 0 }], [100, { c: 8, h: 4 }]], calm),
  // ------------------------------------------------------------ fighters of the campaign give themselves away
  coil: clip(e({ x: -7, y: 14, t: 16, c: 10, h: -18, sh: -0.9, nx: 14, fx: -16, fa: 16, ax: -9, ay: 6, bx: 14, by: 2 }), [[0, {}, 'io', { mood: 'fierce', a: 'fist', b: 'fist' }], [5, { x: -8, y: 15 }], [10, { x: -7, y: 14 }]], loop),
  bide: clip(e({ x: -4, y: 9, t: -4, c: 10, h: -6, nx: 15, fx: -14, ax: 17, ay: -7, bx: 9, by: 2 }), [[0, {}, 'io', { mood: 'fierce', a: 'open', b: 'fist' }], [26, { y: 10, ax: 18, ay: -8 }], [54, { y: 9, ax: 17, ay: -7 }]], loop),
  teeter: clip(e({ x: -4, y: 4, t: -8, c: 6, nx: 7, fx: -3 }), [[0, { ax: 18, ay: -12, bx: -18, by: -4 }, 'io', { mood: 'awe', ...O }], [6, { ax: 20, ay: 2, bx: -14, by: -16, t: 4 }], [12, { ax: 13, ay: -18, bx: -20, by: 0, t: -10 }], [18, { ax: 18, ay: -12, bx: -18, by: -4, t: -8 }]], loop),
} satisfies Record<string, Clip>
