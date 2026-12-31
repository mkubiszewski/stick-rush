import { kick } from './kick'
import { people } from './people'
import { clip, type Clip, type Key } from './pose'

/**
 * Authored key poses. Attack clips run on phase time: 0..1 wind-up, 1..2 contact, 2..3 recovery,
 * stretched onto the exact ticks of each move in the rules, so the drawing touches when the blow lands.
 * Everything else runs in ticks.
 */
const guard: Key = { x: 0, y: 5.5, rot: 0, t: 7, c: 5, h: -7, sh: 0.35, nx: 13, ny: 0, na: 0, fx: -13, fy: 0, fa: 8, ax: 15, ay: -3, bx: 12, by: -4, ae: 1, be: 1, sq: 0 }
const air: Key = { ...guard, y: 0, nx: 6, ny: -8, na: 25, fx: -8, fy: -3, fa: 45 }
const g = (k: Key): Key => ({ ...guard, ...k })

export const clips = {
  ...people,
  // ------------------------------------------------------------ standing
  idle: clip(guard, [
    [0, {}], [16, { y: 6.8, c: 7, ax: 15.4, ay: -1.6, bx: 12.4, by: -2.6 }], [34, { y: 5, c: 4, h: -6, ax: 14.6, ay: -3.6, by: -4.6 }],
    [50, { y: 6.6, c: 7, ax: 15.6, ay: -1.8, by: -2.8 }], [68, { y: 5.5, c: 5, h: -7, ax: 15, ay: -3, by: -4 }],
  ], { loop: true, plant: true, flow: true }),
  // The heavy one sways and breathes through the shoulders.
  idleHeavy: clip(g({ y: 7, nx: 16, fx: -16, t: 4, c: 11, ax: 15, ay: 6, bx: 11, by: 5, sh: 0.2 }), [
    [0, {}], [26, { x: 2, y: 8.4, c: 14, ax: 16, ay: 8, bx: 11, by: 7.5 }], [52, { x: -1.5, y: 6.4, c: 8, ax: 14, ay: 4.6, bx: 11, by: 4 }], [78, { x: 0, y: 7, c: 11, ax: 15, ay: 6, bx: 11, by: 5 }],
  ], { loop: true, plant: true, flow: true }),
  tired: clip(g({ y: 8, t: 16, c: 18, h: -14, ax: 10, ay: 14, bx: 9, by: 12 }), [
    [0, {}, 'io', { mood: 'hurt' }], [14, { y: 10, c: 22, h: -18, ay: 17, by: 15 }], [30, { y: 7.4, c: 15, h: -10, ay: 12, by: 10 }], [42, { y: 8, c: 18, h: -14, ay: 14, by: 12 }],
  ], { loop: true, plant: true, flow: true }),
  // ------------------------------------------------------------ running: one full cycle, both feet written out
  // The near leg stands from 0 to 0.36 while the ground passes at exactly its speed; nobody touches the ground around 0.43 and 0.93.
  // The trailing fist passes the waist. Pulling it up behind the shoulder inverts the elbow.
  run: clip({ ...guard, sh: 0, pv: 0 }, [
    // contact: near heel strikes just ahead of the hips, far leg trails
    [0, { x: 1, y: 5.4, t: 16, c: 5, h: -14, sh: -0.75, pv: 0.7, nx: 20, ny: 0, na: -16, fx: -28, fy: -13, fa: 74, ax: -8, ay: 14, bx: 16, by: -6 }],
    // compression: weight drops onto the near leg
    [0.1, { y: 8.6, t: 19, c: 8, h: -16.5, sh: -0.45, pv: 0.4, nx: 8, na: 0, fx: -18.5, fy: -17, fa: 66, ax: -5, ay: 16, bx: 14, by: 2 }],
    // passing: knee drives through
    [0.2, { y: 6, t: 17, c: 6, h: -14, sh: 0, pv: 0, nx: -4, na: 6, fx: -3, fy: -16, fa: 32, ax: 2, ay: 17, bx: 7, by: 14 }],
    // push off: the whole body one line from the toes
    [0.36, { y: 2.6, t: 21, c: 3, h: -14, sh: 0.62, pv: -0.65, nx: -24, na: 50, fx: 20, fy: -13.5, fa: 0, ax: 14, ay: 1, bx: -7, by: 15 }],
    // flight, then the same on the other side
    [0.43, { y: 2.4, sh: 0.78, pv: -0.8, nx: -31, ny: -7, na: 72, fx: 25, fy: -9, fa: -12, ax: 16, ay: -5, bx: -8.5, by: 14 }],
    [0.5, { y: 5.4, t: 16, c: 5, h: -14, sh: 0.75, pv: -0.7, fx: 20, fy: 0, fa: -16, nx: -28, ny: -13, na: 74, bx: -8, by: 14, ax: 16, ay: -6 }],
    [0.6, { y: 8.6, t: 19, c: 8, h: -16.5, sh: 0.45, pv: -0.4, fx: 8, fa: 0, nx: -18.5, ny: -17, na: 66, bx: -5, by: 16, ax: 14, ay: 2 }],
    [0.7, { y: 6, t: 17, c: 6, h: -14, sh: 0, pv: 0, fx: -4, fa: 6, nx: -3, ny: -16, na: 32, bx: 2, by: 17, ax: 7, ay: 14 }],
    [0.86, { y: 2.6, t: 21, c: 3, h: -14, sh: -0.62, pv: 0.65, fx: -24, fa: 50, nx: 20, ny: -13.5, na: 0, bx: 14, by: 1, ax: -7, ay: 15 }],
    [0.93, { y: 2.4, sh: -0.78, pv: 0.8, fx: -31, fy: -7, fa: 72, nx: 25, ny: -9, na: -12, bx: 16, by: -5, ax: -8.5, ay: 14 }],
    [1, { x: 1, y: 5.4, t: 16, c: 5, h: -14, sh: -0.75, pv: 0.7, nx: 20, ny: 0, na: -16, fx: -28, fy: -13, fa: 74, ax: -8, ay: 14, bx: 16, by: -6 }],
  ], { loop: true, flow: true }),
  // Backing off with the guard up: long low steps that never cross. Phase runs backwards when retreating.
  walk: clip(guard, [
    [0, { nx: 22, na: -10, fx: -20, fa: 26, y: 6.6, t: 3, sh: 0.25, pv: 0.3 }], [0.25, { nx: 8, na: 0, fx: -9, fy: -6, fa: 14, y: 5.2 }],
    [0.5, { nx: -6, na: 8, fx: 8, fy: 0, fa: -4, y: 6.6, sh: 0.45, pv: -0.3 }], [0.75, { nx: 9, ny: -6, na: 4, fx: -6, fa: 6, y: 5.2 }], [1, { nx: 22, ny: 0, na: -10, fx: -20, fa: 26, y: 6.6, sh: 0.25, pv: 0.3 }],
  ], { loop: true, flow: true }),
  // Turning back at speed: low, chest already over the way out, the old front foot is the one to push from.
  pivot: clip(g({ x: 3, y: 11, t: 15, c: 10, h: -10, sh: -0.5, pv: 0.4, nx: 13, na: 0, fx: -21, fa: 30, ax: 5, ay: 12, bx: 11, by: 6 }), [[0, {}], [5, { x: 5, y: 9.5, t: 20, sh: -0.7 }, 'out']], { plant: true }),
  // The lead leg takes the speed, the hips sit back behind it, then the body comes up over it.
  skid: clip(g({ x: -5.5, y: 9.5, t: -15, c: 6, h: 9, sh: 0.8, pv: 0.9, nx: 22, na: -12, fx: -15, fa: 24, ax: 17, ay: 3, bx: 4, by: 9 }), [
    [0, {}], [5, { y: 12.2, t: -13, x: -5.5 }, 'out'], [9, { x: 1.5, y: 8, t: 12, c: 7, h: -8, sh: 0.4, pv: 0.2, nx: 17, na: 0, fa: 16, ax: 13, ay: 0, bx: 13, by: -1 }, 'io'], [14, { ...guard }, 'io'],
  ], { plant: true }),
  // ------------------------------------------------------------ air
  rise: clip(air, [
    [0, { y: -2, t: 6, c: -4, h: -8, nx: 5, ny: -1, na: 58, fx: -10, fy: 7, fa: 66, ax: 9, ay: -17, bx: -7, by: 12, sq: 0.1 }],
    [6, { y: -1, t: 9, c: 2, nx: 10, ny: -17, na: 28, fx: -9, fy: 3, fa: 60, ax: 14, ay: -12, bx: -10, by: 9, sq: 0.04 }, 'out'],
    [16, { nx: 12, ny: -20, na: 12, fx: -7, fy: -5, fa: 48, ax: 15, ay: -5, bx: -9, by: 8, sq: 0 }, 'io'],
  ]),
  apex: clip(air, [[0, { t: 10, c: 9, h: -12, nx: 11, ny: -19, na: 14, fx: -6, fy: -12, fa: 44, ax: 16, ay: -3, bx: -8, by: 6 }], [10, { nx: 9, ny: -13, fy: -8 }, 'io']]),
  fall: clip(air, [
    [0, { t: 6, c: 4, h: -4, nx: 9, ny: -12, na: 10, fx: -8, fy: -5, fa: 34, ax: 14, ay: -11, bx: -13, by: -6 }],
    [10, { t: 2, c: 2, h: 2, nx: 7, ny: -3, na: 14, fx: -7, fy: 2, fa: 30, ax: 13, ay: -17, bx: -15, by: -13 }, 'io'],
    [17, { ax: 14, ay: -15, bx: -16, by: -11 }], [24, { ax: 13, ay: -17, bx: -15, by: -13 }],
  ]),
  flip: clip({ ...air, t: 20, c: 34, h: 20, nx: 8, ny: -20, na: 20, fx: 3, fy: -18, fa: 30, ax: 11, ay: 12, bx: 9, by: 14 }, [
    [0, { rot: 0, t: 8, c: 4 }], [4, { rot: 60, t: 20, c: 34 }, 'in'], [13, { rot: 330 }, 'lin'], [18, { rot: 360, t: 10, c: 8, h: -10, nx: 11, ny: -16, fx: -6, fy: -9, ax: 15, ay: -5, bx: -9, by: 6 }, 'out'],
  ]),
  land: clip(g({ y: 17, t: 20, c: 14, h: -20, nx: 15, fx: -14, fa: 18, ax: 11, ay: 15, bx: -5, by: 15, sq: -0.1 }), [[0, {}], [3, { y: 18.5, sq: -0.12 }, 'out'], [11, { ...guard }, 'io']], { plant: true }),
  wall: clip({ ...air, t: -8, c: -4, h: 14, nx: 9, ny: -14, na: -60, fx: 8, fy: 0, fa: -50, ax: 10, ay: -17, bx: -8, by: 8 }, [[0, {}, 'io', { a: 'open' }], [12, { ay: -18, ny: -12 }], [24, { ay: -17, ny: -14 }]], { loop: true }),
  dash: clip(air, [
    [0, { y: 10, t: 34, c: 8, h: -30, nx: 17, ny: -3, na: 0, fx: -30, fy: -2, fa: 52, ax: 12, ay: 9, bx: -16, by: 4, sq: 0.1 }],
    [6, { y: 12, t: 42, nx: 21, ny: -2, fx: -36, fa: 60, sq: 0.18, ax: 8, ay: 12, bx: -21, by: 1 }, 'out'], [10, { y: 9, t: 20, nx: 16, ny: 0, fx: -20, sq: 0 }, 'io'],
  ]),
  backdash: clip(air, [[0, { y: 9, t: -14, c: 14, h: 0, nx: 16, ny: -4, na: -20, fx: -13, fy: 0, fa: 26 }], [6, { y: 6, t: -20, nx: 20, ny: -9, fx: -8, fy: -5, ax: 16, ay: 2, bx: 14, by: -1 }, 'out'], [10, { ...guard, y: 9 }, 'io']]),
  chase: clip({ ...air, rot: 0 }, [[0, { rot: 40, t: 14, c: -4, h: -34, nx: -8, ny: 4, na: 78, fx: -14, fy: -2, fa: 80, ax: 18, ay: -14, bx: -14, by: 8, sq: 0.14 }], [8, { rot: 52, sq: 0.2, ax: 22, ay: -16 }, 'out']]),
  // ------------------------------------------------------------ defence and being hit
  guard: clip(g({ x: -3, y: 9, t: -3, c: 13, h: -4, sh: 0.1, nx: 14, fx: -15, ax: 11, ay: -8, bx: 12, by: -11, ae: 1, be: 1 }), [[0, {}, 'io', { mood: 'fierce' }], [10, { y: 9.8 }], [20, { y: 9 }]], { loop: true, plant: true }),
// A parry sweeps the blow aside with the back of the near arm and leaves the chest open for the answer.
  parry: clip(g({ t: -2, c: -4, sh: 0.8, ax: 17, ay: -11, bx: 6, by: 4 }), [
    [0, {}, 'io', { mood: 'fierce', a: 'open' }], [3, { x: 3, t: 8, c: 10, sh: -0.7, ax: 23, ay: -9, nx: 17 }, 'out'], [7, { ax: 12, ay: -20, sh: -0.9 }, 'out'], [14, guard, 'io', { mood: 'calm', a: 'fist' }],
  ], { plant: true }),
  // A stopped blow goes through the body in order: forearms into the chest, shoulders, trunk, hips, back leg. Then it is given back.
  blocked: clip(g({ x: -5, y: 10, t: -7, c: 17, h: 0, sh: -0.45, pv: -0.3, nx: 14, fx: -15, fa: 12, ax: 5.5, ay: -6, bx: 6.5, by: -8.5 }), [
    [0, {}, 'io', { mood: 'fierce' }], [4, { x: -8.5, y: 12.5, t: -10, c: 20, h: 3, sh: -0.6, na: -7, fa: 16, ax: 6, ay: -5, bx: 7, by: -8 }, 'out'],
    [10, { x: -3, y: 9.4, t: -1, c: 11, h: -5, sh: 0.25, pv: 0, na: 0, fa: 10, ax: 13.5, ay: -8, bx: 13.5, by: -10.5 }], [15, { x: -3, y: 9, t: -3, c: 13, h: -4, sh: 0.1, fa: 8, ax: 11, ay: -8, bx: 12, by: -11 }],
  ], { plant: true }),
  // A heavy one breaks the line of the guard: the back foot has to catch the weight, the front one loses the ground for a moment.
  blockedHeavy: clip(g({ x: -8, y: 11.5, t: -14, c: 19, h: 2, sh: -0.9, pv: -0.7, nx: 14, na: -8, fx: -23, fa: 14, ax: 2.5, ay: -2, bx: 4, by: -6 }), [
    [0, {}, 'io', { mood: 'hurt' }], [6, { x: -15, y: 16.5, t: -17, c: 27, h: 6, sh: -1, na: -20, fa: 6, ax: 4, ay: 1, bx: 5, by: -4 }, 'out'], [11, { x: -14, y: 16, t: -13, c: 26, na: -12, ax: 6, ay: -2, bx: 7, by: -6 }],
    [18, { x: -5, y: 10.5, t: 2, c: 14, h: -7, sh: 0.3, pv: 0.1, na: 0, fx: -19, fa: 14, ax: 13, ay: -7, bx: 13, by: -10 }, 'io', { mood: 'fierce' }], [25, { x: -3, y: 9, t: -3, c: 13, h: -4, sh: 0.1, pv: 0, fx: -15, fa: 8, ax: 11, ay: -8, bx: 12, by: -11 }],
  ], { plant: true }),
  hitHead: clip(g({ x: -7, y: 5, t: -13, c: -18, h: -23, sh: -0.6, nx: 15, na: -14, fx: -17, fa: 0, ax: 12, ay: 3, bx: 7, by: -4 }), [
    [0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [5, { x: -10, t: -18, c: -20, h: -26, ax: 17, ay: 1, bx: 4, by: 9 }, 'out'], [16, { x: -5, y: 8, t: -3, c: 8, h: 4, ax: 11, ay: 9, bx: 4, by: 12 }], [28, guard],
  ], { plant: true }),
  // Struck from behind: the chest is thrown over the front foot and the head comes after it.
  hitBack: clip(g({ x: 7, y: 7, t: 24, c: -12, h: -26, sh: 0.4, nx: 17, na: 0, fx: -14, fa: 34, ax: 13, ay: -4, bx: -12, by: 0 }), [
    [0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [6, { x: 10, y: 10, t: 30, c: 4, h: -4, ax: 17, ay: 6 }, 'out'], [18, { x: 5, y: 9, t: 16, c: 14, h: -8 }], [28, guard],
  ], { plant: true }),
  hitGut: clip(g({ x: -8, y: 11, t: 24, c: 30, h: 10, sh: 0.2, nx: 16, fx: -14, fa: 12, ax: 4, ay: 16, bx: 6, by: 15 }), [
    [0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [6, { x: -11, y: 13, t: 29, c: 36, h: 18 }, 'out'], [19, { x: -6, y: 10, t: 18, c: 24, h: 2 }], [30, guard],
  ], { plant: true }),
  hitLeg: clip(g({ x: 2, y: 15, t: 22, c: -6, h: -16, nx: 5, ny: -6, na: 30, fx: -18, ax: 16, ay: -10, bx: -14, by: -8 }), [[0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [8, { y: 18, t: 28, nx: 2 }, 'out'], [24, guard]], { plant: true }),
  // Knocked off the feet: the hips lead, limbs trail behind. The rotation follows the flight in the animator.
  thrown: clip({ ...air, t: -10, c: -20, h: -26, nx: 17, ny: -9, na: -8, fx: 12, fy: 3, fa: 10, ax: 15, ay: -15, bx: -9, by: -19 }, [[0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [9, { c: -27, nx: 20, ny: -15, fx: 9, fy: 6, ax: 19, ay: -8, bx: -14, by: -15 }], [18, { c: -20, nx: 17, ny: -9, fx: 12, fy: 3, ax: 15, ay: -15, bx: -9, by: -19 }]], { loop: true }),
  // On the back, feet ahead. Drawn without turning the body as a whole, so both soles know where the floor is.
  // 0..14 bounce and settle; then up the way people get up: sit, one foot under, weight over it, the other leg swings back, stand.
  lying: clip({ ...guard, x: 0, y: 31.5, t: -86, c: -3, h: -34, sh: 0.1, nx: 23, ny: 0, na: 0, fx: 33, fy: 0, fa: -70, ax: 14, ay: -7, bx: 16, by: 4 }, [
    [0, { y: 29, t: -74, nx: 25, ny: -13, na: -50, fx: 30, fy: -8, fa: -62, ax: -6, ay: -14, bx: 10, by: -12 }, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [5, { y: 32, t: -89, nx: 27, ny: -4, na: -34, fx: 33, fy: -2, fa: -66, ax: 10, ay: -11, bx: 15, by: 0 }, 'in'],
    [9, { y: 30.6, t: -84, nx: 25, ny: -1.5, na: -12, fy: -1 }, 'out'], [13, { y: 31.5, t: -86, nx: 23, ny: 0, na: 0, fy: 0, ax: 14, ay: -7, by: 4 }], [18, {}],
    [25, { x: 1, y: 30, t: -46, c: 20, h: -4, nx: 18, fx: 27, fa: -30, ax: 17, ay: 6, bx: -11, by: 14 }, 'io', { mood: 'fierce' }],
    [31, { x: 6, y: 20.5, t: 14, c: 24, h: -16, nx: 17, fx: 5, fy: -5, fa: 34, ax: 9, ay: 14, bx: -2, by: 19 }],
    [36, { x: 5, y: 15.5, t: 22, c: 17, h: -18, fx: -11, fy: 0, fa: 40, ax: 10, ay: 10, bx: 7, by: 12 }], [44, { ...guard }, 'io', { a: 'fist', b: 'fist' }],
  ], { plant: true }),
  splat: clip({ ...air, t: -6, c: -8, h: -10, nx: 13, ny: -8, na: -10, fx: -6, fy: -4, fa: 10, ax: 17, ay: -14, bx: -17, by: -12 }, [[0, { sq: -0.14 }, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [5, { sq: 0.03, ax: 15, ay: -6, bx: -14, by: -4 }, 'out'], [16, { c: 14, h: 22, ax: 7, ay: 14, bx: -5, by: 16 }]]),
  held: clip({ ...air, t: -4, c: -10, h: -14, nx: 9, ny: 2, na: 40, fx: -5, fy: 4, fa: 50, ax: 6, ay: -13, bx: 4, by: -14 }, [[0, {}, 'io', { mood: 'hurt' }], [7, { nx: 3, ny: -4, fx: 3, fy: 5, c: -4 }], [14, { nx: 9, ny: 2, fx: -5, fy: 4, c: -10 }]], { loop: true }),
  dizzy: clip(g({ y: 9, t: 4, c: 14, h: 14, ax: 7, ay: 18, bx: 5, by: 18 }), [[0, {}, 'io', { mood: 'hurt', a: 'open', b: 'open' }], [16, { x: 4, t: 9, c: 8, h: -4 }], [32, { x: -3, t: -2, c: 16, h: 18 }], [46, { x: 0, t: 4, c: 14, h: 14 }]], { loop: true, plant: true }),
  // ------------------------------------------------------------ blows
  // Every blow starts in the hips: `pv` turns the pelvis against the blow, then drives it over the standing foot.
  jab1: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.7, { pv: -0.45, x: -2, y: 7, t: 3, sh: -0.3, ax: 7, ay: -1, bx: 12, by: -6 }, 'out'],
    [1.05, { pv: 0.7, x: 5, y: 8, t: 14, c: 7, h: -14, sh: 1, nx: 19, fa: 30, ax: 27, ay: -4, bx: 9, by: -5, sq: 0.03 }, 'snap'], [2, { x: 5.5, ax: 26, ay: -3 }], [3, { ...guard, sq: 0 }],
  ], { plant: true }),
  jab2: clip(g({ sh: 0.5 }), [
    [0, {}, 'io', { mood: 'fierce' }], [0.7, { pv: 0.55, x: 1, y: 8, t: 6, c: 0, sh: 0.9, ax: 11, ay: -4, bx: 3, by: 2 }, 'out'],
    [1.05, { pv: -0.85, x: 9, y: 9.5, t: 20, c: 10, h: -22, sh: -1, nx: 20, fx: -17, fa: 46, ax: 6, ay: -5, bx: 27, by: -4, sq: 0.04 }, 'snap'], [2, { x: 9.5, bx: 26 }], [3, { ...guard, sq: 0 }],
  ], { plant: true }),
  hook: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.75, { pv: -0.95, x: -5, y: 11, t: -9, c: -4, h: 2, sh: -1, nx: 15, fx: -16, ax: -17, ay: 0, ae: -1, bx: 13, by: -5 }, 'out'],
    [1.05, { pv: 1, x: 9, y: 9, t: 20, c: 12, h: -20, sh: 1, nx: 21, fx: -18, fa: 52, ax: 23, ay: -10, bx: -6, by: 7, sq: 0.05 }, 'snap'],
    [1.5, { x: 11, t: 25, c: 17, ax: 17, ay: -13 }, 'out'], [2.2, { ax: 6, ay: -6, sq: 0 }], [3, { ...guard }],
  ], { plant: true }),
  // A turning heel kick: the hips wind, the back leg folds past the standing one and opens with the turn.
  spin: kick('f', guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.36, { pv: 0.9, x: 2, y: 10, t: 9, c: 12, sh: -0.8, h: 12, nx: 8, ax: 4, ay: 9, bx: 10, by: 7 }],
    [0.68, { pv: 0.2, x: 2.5, y: 6, t: -8, c: 4, sh: 0.4, h: 16, nx: 3, thigh: 58, knee: 104, point: 12 }],
    [1.05, { pv: -1, x: 2.5, y: 2, t: -29, c: -4, h: 20, sh: -0.6, nx: 1, na: 4, thigh: 118, knee: 20, point: 30, ax: -14, ay: 6, bx: 9, by: 12, sq: 0.04 }],
    [1.7, { t: -26, thigh: 117, knee: 23, point: 28 }], [2.3, { x: 2, y: 5, t: -6, sh: 0, h: 2, thigh: 78, knee: 82, point: 12, sq: 0 }], [2.58, { x: 1, y: 7, t: 6, c: 5, thigh: 14, knee: 78, point: 14, ax: 8, ay: 2, bx: 11, by: 2 }], [2.8, { ...guard, nx: 6 }], [3, { nx: 9 }],
  ]),
  body: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.7, { pv: -0.8, x: -1, y: 14, t: 10, c: 16, sh: -0.9, ax: -8, ay: 12 }, 'out'], [1.05, { pv: 1, x: 9, y: 16, t: 26, c: 14, h: -30, sh: 1, nx: 21, fx: -18, fa: 44, ax: 25, ay: 5, bx: 8, by: -5 }, 'snap'], [2, { ax: 23, ay: 4 }], [3, { ...guard }],
  ], { plant: true }),
  knee: kick('f', guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.4, { pv: 0.6, x: -1, y: 9, t: 12, c: 8, ax: 18, ay: -8, bx: 17, by: -9, fa: 30 }, 'io', { a: 'open', b: 'open' }],
    [0.72, { x: 4, y: 5, t: 4, thigh: 34, knee: 98, point: 30 }],
    [1.05, { pv: -1, x: 9, y: 0, t: -10, c: 14, h: -4, nx: 8, na: 18, thigh: 104, knee: 118, point: 44, ax: 12, ay: 9, bx: 13, by: 8, sq: 0.05 }], [2, { y: 1, thigh: 100, knee: 116 }],
    [2.45, { x: 5, y: 5, t: 4, na: 4, thigh: 40, knee: 82, point: 14, sq: 0 }], [2.8, { ...guard, fx: -10 }, 'io', { a: 'fist', b: 'fist' }], [3, {}],
  ]),
  // The fist only finishes it: hips rise from the lowest point through both legs, the back foot ends on its toes.
  upper: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.42, { pv: -0.8, x: 1, y: 16, t: 20, c: 17, h: -28, sh: -1, nx: 14, fx: -13, ax: -1, ay: 18, bx: 12, by: 0 }], [0.72, { pv: 0, x: 5, y: 10, t: 10, c: 6, sh: -0.2, ax: 7, ay: 9 }, 'lin'],
    [1.05, { pv: 1, x: 8, y: 0, t: -5, c: -11, h: -10, sh: 1, nx: 12, na: 14, fx: -10, fy: 0, fa: 52, ax: 13, ay: -25, bx: -8, by: 11, sq: 0.1 }, 'lin'], [2, { y: -1, ay: -26 }, 'out'], [3, { ...guard, sq: 0 }],
  ]),
  // Up in front of the chest and over, then the heel falls with the whole body behind it.
  axe: kick('n', guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.2, { x: 0, y: 8, t: 9, c: 8, fx: -9, fy: -2.5 }], [0.36, { pv: -0.3, x: -1, y: 7, t: 2, fx: -6, fy: 0, thigh: 42, knee: 76, point: 14 }],
    [0.76, { pv: 0.2, x: -1, y: 2, t: -20, c: -5, h: 16, sh: 0.5, thigh: 148, knee: 24, point: 6, ax: -10, ay: 7, bx: -12, by: 3, sq: 0.05 }],
    [1.05, { pv: 0.8, x: 4, y: 6, t: 4, c: 9, h: -10, thigh: 84, knee: 16, point: 12, sq: -0.02 }], [1.5, { x: 6, y: 10, t: 14, c: 12, h: -14, thigh: 62, knee: 26, point: 10 }],
    [1.9, { x: 6, y: 12, t: 15, nx: 24, ny: 0, na: 0 }], [2.3, { y: 11 }], [3, { ...guard, sq: 0, nx: 15, fx: -9 }],
  ]),
  // The back foot steps in under the body, the knee comes up in front of the chest, only then the leg opens; it folds again before it comes down.
  launch: kick('n', guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.06, { fx: -13, fy: -3, fa: 16 }, 'out'], [0.2, { x: 1, y: 9, t: 12, c: 9, fx: -10, fy: -7, fa: 14 }, 'io'], [0.4, { pv: -0.6, x: 2, y: 12.5, t: 15, c: 12, h: -20, sh: -0.4, fx: -5, fy: 0, fa: 4, ax: 9, ay: 6, bx: 13, by: 2 }],
    [0.7, { pv: 0.3, x: 0, y: 8.5, t: 2, c: 8, h: -8, thigh: 88, knee: 112, point: 10, ax: 12, ay: 2, bx: 9, by: 0 }],
    [1.05, { pv: 0.9, x: 1.5, y: 1.5, t: -23, c: -7, h: 14, sh: 0.6, fa: 10, thigh: 146, knee: 26, point: 48, ax: -13, ay: 7, bx: -13, by: -1, sq: 0.06 }],
    [2, { x: 2, y: 2, t: -20, thigh: 143, knee: 30, point: 44 }], [2.3, { x: 3, y: 5, t: -6, c: 2, h: 0, sh: 0.4, thigh: 98, knee: 98, point: 16, ax: 4, ay: 6, bx: 2, by: 0, sq: 0 }],
    [2.58, { x: 3, y: 8, t: 6, c: 7, thigh: 52, knee: 74, point: 6, ax: 13, ay: 1, bx: 10, by: -1 }], [2.76, { x: 2, y: 9, t: 9, nx: 15, ny: 0, na: 0 }], [3, { ...guard, fx: -9 }],
  ]),
  sweep: kick('n', guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.45, { pv: -0.6, x: -2, y: 16, t: 18, c: 14, h: -20, nx: 9, fx: -11, ax: 2, ay: 14, bx: -8, by: 16 }, 'io', { b: 'open' }],
    [0.72, { pv: 0, x: -4, y: 20, t: 4, c: 16, h: -8, thigh: 110, knee: 108, point: 6 }],
    [1.05, { pv: 0.9, x: -4, y: 23, t: -16, c: 18, h: 4, sh: 0.4, thigh: 90, knee: 24, point: 28, fx: -9, fa: 24, ax: 6, ay: 11, bx: -14, by: 19 }], [2, { thigh: 89, knee: 26 }],
    [2.4, { x: -2, y: 17, t: 4, c: 14, h: -8, thigh: 86, knee: 92, point: 6 }], [2.75, { x: 0, y: 9, t: 8, c: 8, nx: 13, ny: 0, na: 0 }], [3, { ...guard }, 'io', { b: 'fist' }],
  ]),
  flash: clip({ ...guard }, [
    [0, { y: 16, t: 18, c: 14 }, 'io', { mood: 'fierce' }], [0.5, { rot: -14, y: 5, t: -8, c: -14, h: -20, nx: 14, ny: -3, fx: -8, ax: 10, ay: -20, bx: 6, by: -22 }, 'out'],
    [1.1, { rot: -95, y: -10, nx: 30, ny: -16, na: 20, fx: 8, fy: -8, sq: 0.05 }, 'io'], [2, { rot: -255, y: -4, nx: 20, ny: -12 }, 'lin'], [2.6, { rot: -360, y: 12, t: 16, c: 10, h: -10, nx: 13, ny: 0, na: 0, fx: -13, fy: 0, fa: 8, ax: 12, ay: 10, bx: 8, by: 12, sq: 0 }, 'io'], [3, { ...guard, rot: -360 }],
  ]),
  drop: clip(air, [
    [0, { y: 6, t: 14 }, 'io', { mood: 'fierce' }], [0.4, { y: 0, rot: -28, t: 10, c: 24, nx: 11, ny: -23, na: -40, fx: 8, fy: -21, fa: -40, ax: 9, ay: 10, bx: 7, by: 11 }, 'out'],
    [1.1, { rot: -72, t: -4, c: 2, h: 30, nx: 8, ny: 4, na: 4, fx: 2, fy: 4, fa: 4, ax: -13, ay: 9, bx: -15, by: 3, sq: 0.09 }, 'lin'], [2, { rot: -76 }], [2.5, { rot: -40, t: 14, c: 18, h: 0, nx: 12, ny: -14, fx: -4, fy: -8, sq: 0 }], [3, { ...guard }],
  ]),
  back: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.6, { pv: -0.9, x: 2, y: 9, t: 2, c: 8, h: 34, sh: -1, nx: 8, fx: -9, ax: -13, ay: 0, bx: 7, by: 8 }, 'out'],
    [1.05, { pv: 1, x: 9, y: 8, t: 4, c: 0, h: -10, sh: 1, nx: 19, fx: -17, fa: 38, ax: 26, ay: -8, ae: -1, bx: -17, by: 1, sq: 0.04 }, 'snap'], [2, { x: 10, ax: 22, ay: -15 }], [3, { ...guard, sq: 0 }],
  ], { plant: true }),
  air: kick('n', air, [
    [0, { t: 10, thigh: 58, knee: 92, point: 20, fx: -6, fy: -14 }, 'io', { mood: 'fierce' }], [0.35, { t: 9, c: 11, thigh: 74, knee: 92, point: 20, fx: -3, fy: -17 }],
    [1.05, { t: -14, c: 6, h: 6, thigh: 104, knee: 22, point: 34, fx: -9, fy: -17, fa: 70, ax: -9, ay: 9, bx: 13, by: -3, sq: 0.04 }], [2, { thigh: 102 }],
    [2.5, { t: 0, thigh: 70, knee: 72, point: 20, sq: 0 }], [3, { t: 6, c: 4, h: -4, thigh: 40, knee: 62, point: 24, fx: -8, fy: -4, fa: 34, ax: 14, ay: -9, bx: -11, by: -4 }],
  ]),
  air2: kick('f', air, [
    [0, { t: 2, sh: 0.4, thigh: 20, knee: 92, point: 24 }, 'io', { mood: 'fierce' }], [0.4, { t: -6, sh: 0.8, thigh: 48, knee: 96, point: 20, nx: 6, ny: -12 }],
    [1.05, { t: -27, c: 0, h: 20, sh: -0.8, thigh: 122, knee: 22, point: 34, nx: -4, ny: -13, na: 60, ax: -15, ay: 5, bx: 10, by: 8, sq: 0.04 }], [2, { thigh: 124 }],
    [2.5, { t: -6, thigh: 76, knee: 76, point: 20, sq: 0 }], [3, { t: 6, c: 4, h: -4, sh: 0, nx: 9, ny: -10, na: 10, thigh: 14, knee: 66, point: 24, ax: 14, ay: -9, bx: -11, by: -4 }],
  ]),
  // Meteor: a curl at the top, then one straight line into the floor. Ticks.
  slam: clip(air, [
    [0, { rot: 0, t: 18, c: 30, nx: 9, ny: -24, fx: 5, fy: -22, ax: 9, ay: -20, bx: 7, by: -22 }, 'io', { mood: 'fierce' }], [9, { rot: 330, c: 30 }, 'io'],
    [13, { rot: 360, t: -4, c: 2, h: 14, nx: 7, ny: 6, na: 20, fx: -5, fy: -19, fa: 50, ax: 12, ay: -23, bx: -13, by: -18, sq: 0.18 }, 'snap'], [40, { sq: 0.2 }],
  ]),
  slamLand: clip(g({ y: 25, t: 28, c: 20, h: -34, nx: 19, fx: -17, fa: 20, ax: 10, ay: 22, bx: -14, by: 3, sq: -0.16 }), [[0, {}, 'io', { mood: 'fierce' }], [6, { y: 23, sq: -0.04 }, 'out'], [22, guard]], { plant: true }),
  katana: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.7, { x: -3, y: 9, t: -8, sh: -0.8, ax: -10, ay: -16, bx: -4, by: -14 }, 'out'], [1.05, { x: 9, y: 10, t: 22, c: 12, h: -20, sh: 1, nx: 21, fx: -18, fa: 44, ax: 23, ay: 4, bx: 21, by: 6 }, 'snap'], [2, { ax: 14, ay: 16, bx: 13, by: 16 }, 'out'], [3, guard],
  ], { plant: true }),
  hammer: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.78, { x: -4, y: 6, t: -18, c: -10, h: 10, sh: -0.6, ax: -9, ay: -22, bx: -7, by: -22, sq: 0.06 }, 'out'], [1.05, { x: 9, y: 17, t: 34, c: 20, h: -32, sh: 0.6, nx: 21, fx: -18, fa: 46, ax: 20, ay: 13, bx: 19, by: 13, sq: -0.05 }, 'snap'], [2.2, { y: 18 }], [3, { ...guard, sq: 0 }],
  ], { plant: true }),
  grab: clip(guard, [
    [0, {}, 'io', { mood: 'fierce', a: 'open', b: 'open' }], [0.7, { x: -2, y: 9, t: 6, ax: 7, ay: 3, bx: 7, by: 2 }, 'out'], [1.05, { x: 9, y: 10, t: 24, c: 10, h: -22, nx: 20, fx: -17, fa: 40, ax: 24, ay: -2, bx: 23, by: -4 }, 'snap'], [2, {}], [3, guard],
  ], { plant: true }),
  // Throw over the hip. Ticks, matches `carry` in the rules.
  hold: clip(guard, [
    [0, { x: 4, y: 11, t: 12, ax: 22, ay: 0, bx: 21, by: -2 }, 'io', { mood: 'fierce' }], [12, { x: 1, y: 14, t: -4, c: 2, ax: 21, ay: 0, bx: 20, by: -2 }], [22, { x: -2, y: 3, t: -14, c: -12, h: 0, ax: 13, ay: -23, bx: 9, by: -24, sq: 0.05 }, 'out'], [32, { x: 8, y: 13, t: 32, c: 20, h: -26, nx: 20, ax: 20, ay: 12, bx: 18, by: 13, sq: 0 }, 'in'],
  ], { plant: true }),
  // ------------------------------------------------------------ scarf
  scarf: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.8, { x: -6, y: 10, t: -14, c: -4, h: 6, sh: -1, ax: -15, ay: -11, bx: 14, by: -2, fa: 0 }, 'out'], [1.1, { x: 8, y: 9, t: 19, c: 9, h: -20, sh: 1, nx: 20, fa: 44, ax: 26, ay: -5, bx: -10, by: 8 }, 'snap', { a: 'open' }], [2, {}], [3, { x: 1, t: 6, ax: 16, ay: 0, bx: 10, by: 2 }, 'io', { a: 'fist' }],
  ], { plant: true }),
  leash: clip(g({ x: -6, y: 12, t: -16, c: -2, h: 2, nx: 18, na: -8, fx: -16, ax: 21, ay: 0, bx: 13, by: 4 }), [[0, {}, 'io', { mood: 'fierce' }], [7, { x: -10, y: 15, t: -23, ax: 17, ay: 2, bx: 9, by: 5 }, 'out']], { plant: true }),
  reel: clip(g({ x: -8, y: 12, t: -22, c: -4, sh: -0.9, nx: 18, ax: 4, ay: 5, bx: 12, by: 0 }), [[0, {}, 'io', { mood: 'fierce' }], [5, { x: -11, y: 14, t: -28, ax: -9, ay: 3 }, 'out'], [14, guard]], { plant: true }),
  whirl: clip(g({ y: 8, t: -4, c: -8, h: -12, nx: 14, fx: -14, ax: 9, ay: -24, bx: 13, by: 2 }), [[0, {}, 'io', { mood: 'fierce' }], [6, { x: 3, t: 3, c: -12, ax: 13, ay: -23 }], [12, { x: 0, y: 10, t: -2, ax: 0, ay: -26 }], [18, { x: -4, y: 8, t: -10, c: -4, ax: -10, ay: -24 }], [24, { x: 0, y: 8, t: -4, c: -8, ax: 9, ay: -24 }]], { loop: true, plant: true }),
  // Hanging from a ring: the animator turns the body with the rope, these keys only trail the legs.
  swingF: clip({ ...air, t: -6, c: -6, h: 4, nx: 15, ny: -11, na: 34, fx: 9, fy: -5, fa: 46, ax: 3, ay: -26, bx: 5, by: -25 }, [[0, {}, 'io', { mood: 'smile' }]]),
  swingB: clip({ ...air, t: 8, c: 8, h: -8, nx: -5, ny: -9, na: 74, fx: -14, fy: -14, fa: 80, ax: 3, ay: -26, bx: 5, by: -25 }, [[0, {}, 'io', { mood: 'calm' }]]),
  fury: clip(guard, [
    [0, {}, 'io', { mood: 'fierce' }], [0.8, { x: -4, y: 15, t: 12, c: 18, h: -20, ax: -10, ay: 13, bx: -8, by: 14 }, 'out'], [1.1, { x: 9, y: 9, t: 27, c: 4, h: -28, nx: 22, fx: -24, fa: 58, ax: 25, ay: -4, bx: 24, by: -7, sq: 0.13 }, 'snap', { a: 'open', b: 'open' }], [2, {}], [3, { ...guard, sq: 0 }, 'io', { a: 'fist', b: 'fist' }],
  ]),
  // ------------------------------------------------------------ character moments
  intro: clip(g({ y: 1, t: -2, c: -2, h: 2, nx: 5, fx: -5, fa: 0, ax: -2, ay: 25, bx: 3, by: 25, sh: 0 }), [
    [0, {}, 'io', { a: 'open', b: 'open' }], [26, { c: 1, h: 6 }], [40, { t: -5, h: -6, ax: 7, ay: -9, bx: 5, by: 23 }, 'out', { a: 'fist' }], [58, { t: -8, h: -10, ax: -9, ay: -14 }, 'io', { mood: 'smile' }], [70, { ax: -11, ay: -12 }], [92, { ...guard, y: 9 }, 'over', { mood: 'fierce', b: 'fist' }], [104, guard, 'io', { mood: 'calm' }],
  ], { plant: true }),
  win: clip(g({ y: 1, t: -4, c: -6, h: -4, nx: 8, fx: -7, fa: 0, ax: 3, ay: 24, bx: -3, by: 24, sh: 0 }), [
    [0, { ...guard }, 'io', { mood: 'smile' }], [14, { y: 11, t: 14, c: 10, ax: 7, ay: 13 }], [24, { y: -1, t: -9, c: -11, h: -9, nx: 9, fx: -8, ax: 7, ay: -26, bx: -11, by: 10, sq: 0.05 }, 'over'], [70, { sq: 0 }], [92, { y: 1, t: -4, c: -5, h: -3, ax: 8, ay: 14, bx: -10, by: 13 }], [130, { c: -2 }], [170, { c: -5 }],
  ], { plant: true }),
  taunt: clip(guard, [[0, { y: 2, t: -6, h: -6 }, 'io', { mood: 'smile', a: 'open' }], [12, { ax: 20, ay: -5 }, 'out'], [20, { ax: 14, ay: -11 }], [28, { ax: 20, ay: -5 }], [36, { ax: 14, ay: -11 }], [52, guard]], { plant: true }),
} satisfies Record<string, Clip>
export type ClipName = keyof typeof clips

/**
 * What stays true of a fighter in every clip. `add` lies on top of each pose; the rest is how the body moves:
 * `mass` slows what follows a blow, `cadence` is the breath, `sway` how much it shifts on its feet, `stride`, `lift` and `bob` the run
 * (length of the step, height of the knees, rise and fall), `roll` how much shoulders and hips turn against each other, `foot` the size of the sole.
 */
export interface Temper { idle: ClipName; add: Key; mass: number; cadence: number; sway: number; stride: number; lift: number; bob: number; roll: number; foot: number }
const even = { idle: 'idle' as ClipName, add: {}, mass: 1, cadence: 1, sway: 1, stride: 1, lift: 1, bob: 1, roll: 1, foot: 1 }
const big = { idle: 'idleHeavy' as ClipName, mass: 1.8, foot: 1.2, lift: 0.72, bob: 1.18, roll: 1.35 }
export const manner: Record<string, Temper> = {
  scarf: { ...even, lift: 1.08 },
  pal: { ...even, add: { y: 1, c: 2, t: -1 }, mass: 1.1, cadence: 0.94, sway: 1.15, bob: 1.1 },
  bull: { ...even, ...big, lift: 0.79, add: { c: 4, h: -3, ax: 1.5, ay: 2 }, cadence: 0.86, sway: 1.2, stride: 0.94 },
  fox: { ...even, add: { y: 2.5, t: 4, h: -3 }, mass: 0.75, cadence: 1.24, sway: 0.8, stride: 1.06, lift: 0.9, bob: 0.75 },
  crane: { ...even, add: { y: -2.5, t: -4, c: -2, h: 3 }, mass: 0.9, cadence: 0.84, sway: 0.7, stride: 1.08, lift: 1.12, bob: 0.8, roll: 0.8 },
  spark: { ...even, add: { c: -3, h: -2, ay: 1.5 }, mass: 0.85, cadence: 1.16, sway: 1.25, lift: 1.1, bob: 1.1 },
  wall: { ...even, ...big, add: { y: 1.5, t: -2, c: 2, ay: -3, by: -3 }, mass: 2.1, cadence: 0.8, sway: 0.85, stride: 0.9 },
  // People: somebody slight, somebody large, somebody who has carried a lot, a child.
  folk: even, big: { ...even, ...big, add: { c: 3, ax: 2 }, foot: 1, cadence: 0.86 }, old: { ...even, idle: 'tired', add: { c: 5, h: -5 }, mass: 1.1, cadence: 0.9, stride: 0.85, lift: 0.7 }, kid: { ...even, add: { c: -2, h: -4 }, mass: 0.6, cadence: 1.2 },
}
