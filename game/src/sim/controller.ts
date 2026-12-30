import type { Mover } from './types'

/**
 * Character controller, version 2.
 *
 * A body has one velocity in the rules, but it comes from two sources that must feel different:
 *  - `own`: what the player asks for. Reaches full speed in five ticks and stops in four, in a straight line,
 *    so there is no exponential tail and therefore no skating.
 *  - the rest of `vx` is momentum: lunges, dashes, scarf releases, knock-back that has just ended.
 *    It bleeds at its own rate, slowly in the air and quickly under planted feet.
 * Knock-back itself (stun), the scarf swing and chases never enter this file; the rules own them.
 */
export const tune = {
  top: 5.35, backpedal: 3.75, airTop: 5.6,
  accel: 1.18, stop: 1.6, turn: 2.35,
  airAccel: 0.62, airTurn: 0.85, airStop: 0.2,
  iceAccel: 0.17, iceStop: 0.06,
  momentumGround: 0.78, momentumFlow: 0.965, momentumAir: 0.988, momentumAgainst: 0.9, momentumIce: 0.985,
  attackStop: 0.62, attackDrive: 0.36,
  jump: 13.4, airJump: 12.3, wallJump: 12.2, wallKick: 8.5,
  cut: 0.8, hang: 0.2, hangWindow: 1.7, heavyFall: 0.17, dive: 0.55, wallSlide: 2.6, maxFall: 17.5,
}
const DOWN = 8, JUMP = 16
const toward = (v: number, to: number, by: number): number => (v < to ? Math.min(to, v + by) : Math.max(to, v - by))

export const controllerV2: Mover = {
  walk(env, s, p, dir, b, tap) {
    const grounded = p.ground >= 0
    const icy = grounded && env.ice(p) || !!p.st.slip
    // Anything that moved the body since the last voluntary step took the steering away.
    if (p.ownAt !== s.time - 1 || p.vx === 0) p.own = 0
    if (p.shove! > s.time) { p.own = 0; p.ownAt = s.time; return }
    let own = p.own ?? 0
    let carry = p.vx - own

    const back = !!p.lock && dir === -p.f
    p.pace = dir && dir === p.f && grounded && !p.act ? p.pace + 1 : 0
    const weight = (p.cold ? 0.7 : 1) * (p.boss ? 0.8 : 1) * p.st.speed! * (env.turbo(s) ? 1.4 : 1)
    const top = (grounded ? (back ? tune.backpedal : tune.top + env.sprint(s, p)) : tune.airTop) * weight

    if (p.act && grounded) {
      // A blow is thrown from planted feet; the stick only leans into it.
      own = dir ? toward(own, dir * top * tune.attackDrive, tune.accel) : own * tune.attackStop
    } else if (!dir) own = toward(own, 0, icy ? tune.iceStop : grounded ? tune.stop : tune.airStop)
    else {
      const turning = own * dir < 0
      const rate = icy ? tune.iceAccel : grounded ? (turning ? tune.turn : tune.accel) : turning ? tune.airTurn : tune.airAccel
      own = toward(own, dir * top, rate)
    }

    const keep = icy ? tune.momentumIce : grounded ? (p.flow && dir * carry > 0 ? tune.momentumFlow : tune.momentumGround) : tune.momentumAir
    carry *= dir * carry < 0 ? Math.min(keep, tune.momentumAgainst) : keep
    if (Math.abs(carry) < 0.12) carry = 0
    // Momentum already going the player's way counts towards the speed they ask for.
    if (own * carry > 0) own = Math.sign(own) * Math.max(0, Math.min(Math.abs(own), top - Math.abs(carry)))

    p.run = dir
    p.own = own
    p.ownAt = s.time
    p.vx = own + carry
    if (tap & DOWN && grounded) p.fall = 9
    if (b & DOWN && !grounded && p.vy > -2 && p.vy < 13) p.vy += tune.dive
  },

  leap(env, s, p, b, dir) {
    const light = env.light(s)
    const boost = light ? 0.8 : 1
    if (p.buf) {
      if (env.vault(s, p, dir)) return
      if (p.wall && (p.y > 60 || env.wide(s)) && p.ground < 0 && !p.coy) {
        const kick = p.bumpT ? Math.max(tune.wallKick, Math.min(13, p.bump)) : tune.wallKick
        p.vx = -p.wall * kick; env.trick(p)
        p.vy = -tune.wallJump * boost
        p.buf = 0; p.jumps = 1; p.f = p.wall > 0 ? -1 : 1
        env.emit(s, 'jump', p.x, p.y, { a: p.id })
      } else if (p.coy || p.jumps < p.st.jumps!) {
        if (!p.coy && !p.jumps) p.jumps = 1
        if (p.jumps < p.st.jumps! || p.coy) {
          const air = !p.coy
          p.vy = -(air ? tune.airJump : tune.jump) * boost
          // A second jump answers the stick at once instead of dragging the old direction along.
          if (air && dir && p.vx * dir < 0) p.vx *= 0.35
          p.jumps++; p.buf = p.coy = 0; p.ground = -1
          env.emit(s, 'jump', p.x, p.y, { a: p.id, n: air ? 2 : 1 })
        }
      }
    }
    if (p.ground >= 0) return
    const held = !!(b & JUMP), free = !p.act && p.calm > 12 && p.tied <= 12
    if (!held && p.vy < -5 && free) p.vy *= tune.cut
    // A breath at the top while the button is held, then a fall with weight. No floating.
    if (!light && free) {
      if (held && Math.abs(p.vy) < tune.hangWindow) p.vy -= tune.hang
      else if (p.vy > tune.hangWindow) p.vy = Math.min(tune.maxFall, p.vy + tune.heavyFall)
    }
    if (p.wall && p.vy > tune.wallSlide && dir === p.wall) p.vy = tune.wallSlide
    if (p.st.glide && held && p.vy > 1.6) p.vy = 1.6
  },
}
