// What the camera films, tick by tick. Runs inside the page of a build opened with ?probe, the old one and the new one alike.
// Buttons: L 1, R 2, UP 4, DOWN 8, JUMP 16, HIT 32, GUARD 64, HEAVY 512. `gap` is the distance to the rival, `me` and `foe` are inputs by tick.
const situations = {
  idle: { gap: 150, ticks: 150 },
  start: { gap: 640, ticks: 24, me: `t => 2` },
  run: { gap: 700, ticks: 72, me: `t => 2`, lead: 20 },
  brake: { gap: 640, ticks: 50, me: `t => t < 24 ? 2 : 0` },
  reverse: { gap: 700, ticks: 72, me: `t => t < 24 ? 2 : t < 48 ? 1 : 2` },
  pass: { gap: 330, ticks: 60, me: `t => t < 21 ? 1 : 0` },
  jump: { gap: 500, ticks: 34, me: `t => t > 3 && t < 18 ? 16 : 0` },
  land: { gap: 500, ticks: 34, me: `t => t > 3 && t < 18 ? 16 : 0`, skip: 30 },
  scarfCast: { gap: 175, ticks: 64, me: `t => t > 3 && t < 8 ? 128 : 0` },
  miss: { gap: 230, ticks: 40, me: `t => t > 3 && t < 7 ? 32 : 0` },
  light: { gap: 62, ticks: 44, me: `t => t > 3 && t < 7 ? 32 : 0` },
  combo: { gap: 62, ticks: 100, me: `t => t > 2 && t < 34 && t % 6 < 2 ? 32 : 0` },
  heavy: { gap: 62, ticks: 90, me: `t => t > 3 && t < 7 ? 512 : 0` },
  heavyMiss: { gap: 300, ticks: 60, me: `t => t > 3 && t < 7 ? 512 : 0` },
  blocked: { gap: 62, ticks: 50, me: `t => t > 15 && t < 19 ? 32 : 0`, foe: `t => 64` },
  blockedHeavy: { gap: 62, ticks: 70, me: `t => t > 15 && t < 19 ? 512 : 0`, foe: `t => 64` },
  blockedCombo: { gap: 62, ticks: 80, me: `t => t > 15 && t < 47 && t % 6 < 2 ? 32 : 0`, foe: `t => 64` },
  hurt: { gap: 62, ticks: 50, foe: `t => t > 3 && t < 7 ? 32 : 0` },
  hurtHeavy: { gap: 62, ticks: 110, foe: `t => t > 2 && t < 34 && t % 6 < 2 ? 32 : 0` },
  getUp: { gap: 62, ticks: 66, foe: `t => t > 2 && t < 34 && t % 6 < 2 ? 32 : 0`, skip: 72 },
  turns: { gap: 420, ticks: 84, me: `t => t % 28 < 14 ? 2 : 1` },
  dodge: { gap: 120, ticks: 44, me: `t => t > 3 && t < 7 ? 1 | 64 : 0` },
}

/** In the page: a real duel with known fighters, arena and seed, stepped by hand. Throws when it is not a fight one can play. */
async function open([mine, foe, clean]) {
  const g = window.game, sim = g.sim, arena = sim.arenas.findIndex(a => a.name === 'Dojo')
  const state = sim.create({ roster: [{ name: 'A', fighter: mine }, { name: 'B', fighter: foe }], mode: 'duel', goal: 3, seed: 5, arena })
  state.drop = 1e9
  const pad = [0, 0], session = { sim, state, mine: [0], canPause: true, advance() { sim.step(state, { 0: { b: pad[0] }, 1: { b: pad[1] } }); return true }, close() {} }
  g.loop.paused = true
  await g.fight(session, () => undefined, null)
  g.loop.paused = true
  const step = (a = 0, b = 0) => { pad[0] = a; pad[1] = b; session.advance(); g.loop.view.tick(sim, state); g.loop.onTick(session) }
  for (let i = 0; i < 900 && state.phase !== 'fight'; i++) step()
  for (let i = 0; i < 60; i++) step()
  const [p, q] = state.players, wrong = []
  if (g.peek().scene !== 'match') wrong.push('scene is ' + g.peek().scene)
  if (g.peek().state !== state || state.phase !== 'fight') wrong.push('phase is ' + state.phase)
  if (p.ground < 0) wrong.push('the player is not on the ground')
  if (p.stun || p.down || p.dead || p.held >= 0 || p.act) wrong.push('the player cannot act')
  const x = p.x, dir = x < 640 ? 2 : 1
  for (let i = 0; i < 8; i++) step(dir)
  if (Math.abs(p.x - x) < 12 || p.run !== (dir === 2 ? 1 : -1)) wrong.push('input does not move the player')
  if (wrong.length) throw Error('not a fight: ' + wrong.join(', '))
  // From here every picture is asked for by hand.
  g.app.ticker.stop()
  if (clean) { g.view.bits.node.visible = false; g.view.ribbons.mesh.renderable = false; g.view.camera.motion = 0 }
  document.querySelectorAll('#ui *').forEach(e => { e.style.visibility = 'hidden' })
  const floor = p.y, full = [p.max, q.max]
  window.drill = { state, step, reset(gap) { for (let i = 0; i < 70; i++) step(); const x0 = 640 - gap / 2; for (const [b, x, f, hp] of [[p, x0, 1, full[0]], [q, x0 + gap, -1, full[1]]]) Object.assign(b, { x, y: floor, vx: 0, vy: 0, act: null, stun: 0, down: 0, kd: 0, dash: 0, dashCd: 0, stam: 100, inv: 0, f, hp, rage: 0, ground: 0, burn: 0, chase: -1, gun: null }); state.time = 0; for (let i = 0; i < 40; i++) step(); for (const b of [p, q]) b.stam = 100 } }
  return { arena: sim.arenas[arena].name, seed: 5, fighters: [mine, foe], phase: state.phase, scene: g.peek().scene, moved: Math.round(Math.abs(p.x - x)) }
}
/** In the page: plays one situation and returns every tick as a picture, with what the rules say about it. */
function play([o, size]) {
  const g = window.game, d = window.drill, me = o.me ? (0, eval)(o.me) : () => 0, foe = o.foe ? (0, eval)(o.foe) : () => 0
  d.reset(o.gap)
  for (let i = 0; i < (o.lead ?? 0); i++) d.step(me(i), 0)
  for (let i = 0; i < (o.skip ?? 0); i++) d.step(me(i), foe(i))
  const out = [], c = document.createElement('canvas'), x = c.getContext('2d'); [c.width, c.height] = size
  for (let i = 0; i < o.ticks; i++) {
    const t = i + (o.skip ?? 0); d.step(me(t), foe(t))
    g.loop.view.render(1, 1, d.state); g.app.render()
    x.drawImage(g.app.canvas, 0, 0, ...size)
    const [p, q] = d.state.players, r = size[0] / innerWidth, at = b => g.view.toScreen(b.x, b.y).map(v => Math.round(v * r)), k = g.view.toScreen(p.x + 100, p.y)[0] - g.view.toScreen(p.x, p.y)[0]
    out.push({ jpg: c.toDataURL('image/jpeg', 0.92).split(',')[1], tick: t, me: at(p), foe: at(q), scale: k * r / 100, x: +p.x.toFixed(2), vx: +p.vx.toFixed(2), act: p.act?.k ?? '', age: p.act?.age ?? 0, stun: p.stun, hit: q.stun, freeze: d.state.freeze })
  }
  return out
}
module.exports = { situations, open, play }
