/**
 * Trigonometry built only from + - * / and sqrt, which IEEE 754 fixes to the last bit.
 * `Math.sin`, `atan2` and `hypot` may differ between Safari and Chrome, and rollback cannot survive that.
 */
const PI = 3.141592653589793
const HALF = PI / 2
// pi/2 in two parts keeps the reduction accurate for any angle a match can reach.
const P1 = 1.5707963267341256
const P2 = 6.077100506506192e-11

const kSin = (x: number): number => {
  const z = x * x
  return x + x * z * (-0.16666666666666632 + z * (0.00833333333332249 + z * (-0.0001984126982985795 + z * (2.7557313707070068e-6 + z * (-2.5050760253406863e-8 + z * 1.58969099521155e-10)))))
}
const kCos = (x: number): number => {
  const z = x * x
  return 1 - z / 2 + z * z * (0.0416666666666666 + z * (-0.001388888888887411 + z * (2.480158728947673e-5 + z * (-2.7557314351390663e-7 + z * (2.087572321298175e-9 + z * -1.1359647557788195e-11)))))
}
function trig(x: number, shift: number): number {
  const n = Math.round(x / HALF)
  const r = x - n * P1 - n * P2
  switch ((((n + shift) % 4) + 4) % 4) {
    case 0: return kSin(r)
    case 1: return kCos(r)
    case 2: return -kSin(r)
    default: return -kCos(r)
  }
}
function atan(x: number): number {
  if (x < 0) return -atan(-x)
  if (x > 1) return HALF - atan(1 / x)
  // Two half-angle steps bring the argument under 0.2, where the series converges at once.
  let k = 1
  for (let i = 0; i < 2; i++) { x = x / (1 + Math.sqrt(1 + x * x)); k *= 2 }
  const z = x * x
  let sum = 0
  for (let n = 25; n >= 1; n -= 2) sum = 1 / n - z * sum
  return k * x * sum
}

export interface DetMath extends Record<string, unknown> { sin(x: number): number; cos(x: number): number; atan2(y: number, x: number): number; hypot(x: number, y: number): number; powi(x: number, n: number): number; random(): number }

export function detMath(random: () => number = () => 0.5): DetMath {
  const { abs, sign, min, max, ceil, floor, round, sqrt, imul, trunc } = Math
  return {
    PI, abs, sign, min, max, ceil, floor, round, sqrt, imul, trunc, random,
    sin: (x) => trig(x, 0),
    cos: (x) => trig(x, 1),
    tan: (x: number) => trig(x, 0) / trig(x, 1),
    atan2: (y, x) => {
      if (x === 0) return y > 0 ? HALF : y < 0 ? -HALF : 0
      const a = atan(y / x)
      return x > 0 ? a : y >= 0 ? a + PI : a - PI
    },
    hypot: (x, y) => sqrt(x * x + y * y),
    powi: (x, n) => { let r = 1; for (let i = 0; i < n; i++) r *= x; return r },
  }
}
