import { long } from './cloth'
import { at } from './pose'

/** Bone lengths in world units; they match the authored artwork. */
export const bones = { hip: 38, thigh: 19.4, shin: 18.4, waist: 3.5, chest: 19.5, neck: 22.5, upper: 13.6, fore: 13 }
const RAD = Math.PI / 180
/** How far a full turn of the pelvis carries each hip, in world units. */
export const YAW = 2.6
/** A limb slows down over the last part of its reach instead of snapping straight, so a knee never pops. */
const SOFT = 0.955
export const LEG = bones.thigh + bones.shin

/** Joints in the fighter's own space: x forward, y down, origin on the ground. Reused every frame, never reallocated. */
export class Skeleton {
  hipX = 0; hipY = 0; waistX = 0; waistY = 0; neckX = 0; neckY = 0
  torso = 0; chest = 0; head = 0; turn = 0; twist = 0; stretch = 0
  /** shoulder, elbow, wrist; hip, knee, ankle. Six numbers a limb. */
  readonly armN = new Float32Array(6); readonly armF = new Float32Array(6)
  readonly legN = new Float32Array(6); readonly legF = new Float32Array(6)
  footN = 0; footF = 0

  solve(p: Float32Array, wide: number): void {
    const rot = p[at.rot]! * RAD, cr = Math.cos(rot), sr = Math.sin(rot)
    this.turn = rot; this.twist = p[at.sh]!; this.stretch = p[at.sq]!
    const hx = p[at.x]!, hy = -bones.hip + p[at.y]!
    this.hipX = hx; this.hipY = hy
    this.torso = p[at.t]! * RAD + rot
    this.chest = this.torso + p[at.c]! * RAD
    this.head = this.chest * 0.55 + rot * 0.45 + p[at.h]! * RAD
    this.waistX = hx + Math.sin(this.torso) * bones.waist
    this.waistY = hy - Math.cos(this.torso) * bones.waist
    const sx = Math.sin(this.chest), sy = -Math.cos(this.chest)
    this.neckX = this.waistX + sx * bones.neck; this.neckY = this.waistY + sy * bones.neck
    const ux = this.waistX + sx * bones.chest, uy = this.waistY + sy * bones.chest
    const cx = Math.cos(this.chest), cy = Math.sin(this.chest)
    const near = (-1.6 + this.twist * 4.6) * wide, far = (2 - this.twist * 4.6) * wide
    this.limb(this.armN, ux + cx * near, uy + cy * near, p[at.ax]!, p[at.ay]!, cr, sr, bones.upper, bones.fore, p[at.ae]! >= 0 ? 1 : -1)
    this.limb(this.armF, ux + cx * far, uy + cy * far, p[at.bx]!, p[at.by]!, cr, sr, bones.upper, bones.fore, p[at.be]! >= 0 ? 1 : -1)
    const tx = Math.cos(this.torso), ty = Math.sin(this.torso)
    const yaw = p[at.pv]! * YAW
    this.leg(this.legN, hx + tx * (2.2 + yaw) * wide, hy + ty * (2.2 + yaw) * wide, p[at.nx]!, p[at.ny]!, cr, sr)
    this.leg(this.legF, hx - tx * (2.4 + yaw) * wide, hy - ty * (2.4 + yaw) * wide, p[at.fx]!, p[at.fy]!, cr, sr)
    this.footN = p[at.na]! * RAD + rot; this.footF = p[at.fa]! * RAD + rot
  }
  private leg(o: Float32Array, x: number, y: number, fx: number, fy: number, cr: number, sr: number): void {
    // Feet are drawn 3.4 above the sole and turn with the body about the hips.
    const dx = fx - this.hipX, dy = fy - 3.4 - this.hipY
    this.bend(o, x, y, this.hipX + dx * cr - dy * sr, this.hipY + dx * sr + dy * cr, bones.thigh, bones.shin, -1)
  }
  private limb(o: Float32Array, x: number, y: number, dx: number, dy: number, cr: number, sr: number, a: number, b: number, side: number): void {
    this.bend(o, x, y, x + dx * cr - dy * sr, y + dx * sr + dy * cr, a, b, side)
  }
  /** Two-bone IK. `side` 1 drops the joint below the line for a forward reach (elbow), -1 lifts it forward (knee). */
  private bend(o: Float32Array, x: number, y: number, tx: number, ty: number, a: number, b: number, side: number): void {
    let dx = tx - x, dy = ty - y, d = long(dx, dy) || 0.001
    const full = a + b, near = full * SOFT, rest = full * 0.997 - near
    if (d > near) { const to = near + rest * (1 - Math.exp((near - d) / rest)); dx *= to / d; dy *= to / d; d = to }
    const min = Math.abs(a - b) + 1.5
    if (d < min) { dx *= min / d; dy *= min / d; d = min }
    const along = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(0, a * a - along * along)) * side
    const ex = dx / d, ey = dy / d
    o[0] = x; o[1] = y; o[2] = x + ex * along - ey * out; o[3] = y + ey * along + ex * out; o[4] = x + dx; o[5] = y + dy
  }
}
