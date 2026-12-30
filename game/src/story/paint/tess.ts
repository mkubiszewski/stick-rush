import earcut from 'earcut'

/** Growing list of numbers that is reused between calls, so paths cost no garbage. */
export class Points {
  a = new Float32Array(256); n = 0
  push(x: number, y: number): void {
    if (this.n + 2 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b }
    this.a[this.n++] = x; this.a[this.n++] = y
  }
  clear(): void { this.n = 0 }
}
export type Tri = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => void

const area = (p: Float32Array, i: number, n: number): number => {
  let s = 0
  for (let k = 0; k < n; k++) { const a = i + k * 2, b = i + (k + 1) % n * 2; s += p[a]! * p[b + 1]! - p[b]! * p[a + 1]! }
  return s / 2
}
/** True when every corner turns the same way and the outline goes round once. */
function convex(p: Float32Array, i: number, n: number): boolean {
  if (n < 4) return true
  let sign = 0, flips = 0, last = 0
  for (let k = 0; k < n; k++) {
    const a = i + k * 2, b = i + (k + 1) % n * 2, c = i + (k + 2) % n * 2
    const ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, z = ux * (p[c + 1]! - p[b + 1]!) - uy * (p[c]! - p[b]!)
    if (Math.abs(z) > 1e-3) { const s = z > 0 ? 1 : -1; if (sign && s !== sign) return false; sign = s }
    if (Math.abs(ux) > 1e-4) { const d = ux > 0 ? 1 : -1; if (last && d !== last) flips++; last = d }
  }
  return flips <= 2
}
function inside(p: Float32Array, i: number, n: number, x: number, y: number): boolean {
  let odd = false
  for (let k = 0, j = n - 1; k < n; j = k++) {
    const ax = p[i + k * 2]!, ay = p[i + k * 2 + 1]!, bx = p[i + j * 2]!, by = p[i + j * 2 + 1]!
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) odd = !odd
  }
  return odd
}
/** Fills sub-paths. `starts` holds offsets into the points, closed by the end offset. */
export function fill(p: Float32Array, starts: number[], evenodd: boolean, tri: Tri): void {
  const count = starts.length - 1
  if (count === 1) return one(p, starts[0]!, (starts[1]! - starts[0]!) / 2, tri)
  const hole: number[] = []
  for (let s = 0; s < count; s++) {
    const i = starts[s]!, n = (starts[s + 1]! - i) / 2, w = area(p, i, n)
    let into = -1
    for (let q = 0; q < s && into < 0; q++) if (hole[q] === -1) { const j = starts[q]!, m = (starts[q + 1]! - j) / 2, v = area(p, j, m); if ((evenodd || v * w < 0) && Math.abs(v) > Math.abs(w) && inside(p, j, m, p[i]!, p[i + 1]!)) into = q }
    hole[s] = n > 2 ? into : -2
  }
  for (let s = 0; s < count; s++) if (hole[s] === -1) {
    const i = starts[s]!, n = (starts[s + 1]! - i) / 2
    if (!hole.includes(s)) { one(p, i, n, tri); continue }
    const ring: number[] = Array.from(p.subarray(i, i + n * 2)), holes: number[] = []
    for (let q = s + 1; q < count; q++) if (hole[q] === s) { holes.push(ring.length / 2); for (let k = starts[q]!; k < starts[q + 1]!; k++) ring.push(p[k]!) }
    const t = earcut(ring, holes)
    for (let k = 0; k < t.length; k += 3) tri(ring[t[k]! * 2]!, ring[t[k]! * 2 + 1]!, ring[t[k + 1]! * 2]!, ring[t[k + 1]! * 2 + 1]!, ring[t[k + 2]! * 2]!, ring[t[k + 2]! * 2 + 1]!)
  }
}
function one(p: Float32Array, i: number, n: number, tri: Tri): void {
  while (n > 2 && Math.abs(p[i]! - p[i + n * 2 - 2]!) < 1e-3 && Math.abs(p[i + 1]! - p[i + n * 2 - 1]!) < 1e-3) n--
  if (n < 3) return
  if (convex(p, i, n)) { for (let k = 1; k < n - 1; k++) tri(p[i]!, p[i + 1]!, p[i + k * 2]!, p[i + k * 2 + 1]!, p[i + k * 2 + 2]!, p[i + k * 2 + 3]!); return }
  const ring = p.subarray(i, i + n * 2), t = earcut(ring)
  for (let k = 0; k < t.length; k += 3) { const a = t[k]! * 2, b = t[k + 1]! * 2, c = t[k + 2]! * 2; tri(ring[a]!, ring[a + 1]!, ring[b]!, ring[b + 1]!, ring[c]!, ring[c + 1]!) }
}
function fan(x: number, y: number, ax: number, ay: number, sweep: number, tri: Tri): void {
  const r = Math.hypot(ax, ay), n = Math.max(2, Math.min(14, Math.ceil(Math.abs(sweep) * Math.sqrt(r) * 0.8))), c = Math.cos(sweep / n), s = Math.sin(sweep / n)
  for (let i = 0; i < n; i++) { const bx = ax * c - ay * s, by = ax * s + ay * c; tri(x, y, x + ax, y + ay, x + bx, y + by); ax = bx; ay = by }
}
/** One polyline as a band of width 2h. Corners share their points, so a see-through line has no darker joints. */
export function stroke(p: Float32Array, from: number, to: number, closed: boolean, h: number, round: boolean, square: boolean, tri: Tri): void {
  const q = line, n = tidy(p, from, to, closed)
  if (n < 2) { if (n === 1 && round && h > 0.4) fan(q[0]!, q[1]!, h, 0, Math.PI * 2, tri); return }
  const m = closed && n > 2 ? n : n - 1
  let lx = 0, ly = 0, rx = 0, ry = 0
  const nx = (k: number): number => -(q[(k + 1) % n * 2 + 1]! - q[k % n * 2 + 1]!) / len[k % n]!, ny = (k: number): number => (q[(k + 1) % n * 2]! - q[k % n * 2]!) / len[k % n]!
  for (let k = 0; k < n; k++) { const j = (k + 1) % n; len[k] = Math.hypot(q[j * 2]! - q[k * 2]!, q[j * 2 + 1]! - q[k * 2 + 1]!) || 1 }
  if (m === n) { const c = corner(nx(n - 1), ny(n - 1), nx(0), ny(0), h, len[n - 1]!, len[0]!); lx = q[0]! + (c ? mx : nx(0) * h); ly = q[1]! + (c ? my : ny(0) * h); rx = q[0]! - (c ? mx : nx(0) * h); ry = q[1]! - (c ? my : ny(0) * h) }
  else {
    const x = nx(0) * h, y = ny(0) * h, ex = square ? -y : 0, ey = square ? x : 0
    if (round && h > 0.7) fan(q[0]!, q[1]!, x, y, Math.PI, tri)
    lx = q[0]! + x + ex; ly = q[1]! + y + ey; rx = q[0]! - x + ex; ry = q[1]! - y + ey
  }
  for (let k = 0; k < m; k++) {
    const j = (k + 1) % n, x = nx(k) * h, y = ny(k) * h, X = q[j * 2]!, Y = q[j * 2 + 1]!, end = m !== n && k === m - 1
    const joined = !end && corner(nx(k), ny(k), nx(j), ny(j), h, len[k]!, len[j]!)
    const ex = end && square ? y : 0, ey = end && square ? -x : 0
    const ax = X + (joined ? mx : x) + ex, ay = Y + (joined ? my : y) + ey, bx = X - (joined ? mx : x) + ex, by = Y - (joined ? my : y) + ey
    tri(lx, ly, rx, ry, ax, ay); tri(rx, ry, bx, by, ax, ay)
    if (joined) { lx = ax; ly = ay; rx = bx; ry = by }
    else if (end) { if (round && h > 0.7) fan(X, Y, -x, -y, Math.PI, tri) }
    else {
      const u = nx(j) * h, v = ny(j) * h, turn = Math.atan2(x * v - y * u, x * u + y * v)
      if (turn > 0) fan(X, Y, -x, -y, turn, tri); else fan(X, Y, x, y, turn, tri)
      lx = X + u; ly = Y + v; rx = X - u; ry = Y - v
    }
  }
}
let line = new Float32Array(512), len = new Float32Array(256), mx = 0, my = 0
function tidy(p: Float32Array, from: number, to: number, closed: boolean): number {
  if (to - from > line.length) { line = new Float32Array((to - from) * 2); len = new Float32Array(to - from) }
  let n = 0
  for (let i = from; i < to; i += 2) if (!n || Math.abs(p[i]! - line[n * 2 - 2]!) + Math.abs(p[i + 1]! - line[n * 2 - 1]!) > 0.02) { line[n * 2] = p[i]!; line[n * 2 + 1] = p[i + 1]!; n++ }
  if (closed && n > 2 && Math.abs(line[0]! - line[n * 2 - 2]!) + Math.abs(line[1]! - line[n * 2 - 1]!) < 0.02) n--
  return n
}
function corner(ax: number, ay: number, bx: number, by: number, h: number, l0: number, l1: number): boolean {
  const d = ax * bx + ay * by
  if (d < 0.2) return false
  const k = h / (1 + d); mx = (ax + bx) * k; my = (ay + by) * k
  return Math.hypot(mx, my) < Math.min(l0, l1) + h
}

/** Convex pieces in screen space. Everything drawn while a clip is active is cut against them. */
export interface Piece { p: Float32Array; n: number; x0: number; y0: number; x1: number; y1: number; rect: boolean }
export function piece(pts: number[]): Piece | null {
  let s = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  const n = pts.length / 2
  for (let i = 0; i < n; i++) {
    const x = pts[i * 2]!, y = pts[i * 2 + 1]!, j = (i + 1) % n; s += x * pts[j * 2 + 1]! - pts[j * 2]! * y
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
  if (n < 3 || Math.abs(s) < 0.02) return null
  const p = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) { const k = s > 0 ? i : n - 1 - i; p[i * 2] = pts[k * 2]!; p[i * 2 + 1] = pts[k * 2 + 1]! }
  return { p, n, x0, y0, x1, y1, rect: n === 4 && Math.abs(Math.abs(s) / 2 - (x1 - x0) * (y1 - y0)) < 0.05 }
}
let bufA = new Float32Array(256), bufB = new Float32Array(256)
/** Cuts a triangle with one piece. Returns the outline (count of points) in `cutOut`. */
export function cut(c: Piece, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  if (Math.min(ax, bx, cx) >= c.x1 || Math.max(ax, bx, cx) <= c.x0 || Math.min(ay, by, cy) >= c.y1 || Math.max(ay, by, cy) <= c.y0) return 0
  let src = bufA, dst = bufB, n = 3
  src[0] = ax; src[1] = ay; src[2] = bx; src[3] = by; src[4] = cx; src[5] = cy
  for (let e = 0; e < c.n && n; e++) {
    const f = (e + 1) % c.n, x = c.p[e * 2]!, y = c.p[e * 2 + 1]!, dx = c.p[f * 2]! - x, dy = c.p[f * 2 + 1]! - y
    let m = 0, px = src[n * 2 - 2]!, py = src[n * 2 - 1]!, pd = dx * (py - y) - dy * (px - x)
    for (let i = 0; i < n && m < 120; i++) {
      const qx = src[i * 2]!, qy = src[i * 2 + 1]!, qd = dx * (qy - y) - dy * (qx - x)
      if (pd >= 0 !== qd >= 0) { const t = pd / (pd - qd); dst[m * 2] = px + (qx - px) * t; dst[m * 2 + 1] = py + (qy - py) * t; m++ }
      if (qd >= 0) { dst[m * 2] = qx; dst[m * 2 + 1] = qy; m++ }
      px = qx; py = qy; pd = qd
    }
    const s = src; src = dst; dst = s; n = m
  }
  bufA = src; bufB = dst
  return n
}
export const cutOut = (): Float32Array => bufA
