import { Geometry, GlProgram, Mesh, Shader, UniformGroup } from 'pixi.js'
import type { SimState } from '../sim/types'

const MAX = 8
const vertex = `#version 300 es
in vec2 aPosition; out vec2 vAt; uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(){ vAt = vec2(-900.0, -500.0) + aPosition * vec2(3080.0, 1720.0); gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(vAt, 1.0)).xy, 0.0, 1.0); }`
const fragment = `#version 300 es
precision highp float; precision highp int;
in vec2 vAt; out vec4 color; uniform vec4 uLights[${MAX}];
void main(){ float l = 0.0; for (int i = 0; i < ${MAX}; i++) l = max(l, uLights[i].z * (1.0 - smoothstep(60.0, 190.0, distance(vAt, uLights[i].xy)))); float a = 0.94 * (1.0 - l); color = vec4(vec3(0.03, 0.02, 0.07) * a, a); }`
/** The power cut: darkness with a pool of light around every fighter. */
export class Dark {
  readonly mesh: Mesh<Geometry, Shader>; private readonly u: UniformGroup
  constructor() {
    this.u = new UniformGroup({ uLights: { value: new Float32Array(MAX * 4), type: 'vec4<f32>', size: MAX } })
    this.mesh = new Mesh({
      geometry: new Geometry({ attributes: { aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: 'float32x2' } }, indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3]) }),
      shader: new Shader({ glProgram: GlProgram.from({ vertex, fragment, name: 'dark' }), resources: { dark: this.u } }),
    })
    this.mesh.visible = false
  }
  render(s: SimState): void {
    this.mesh.visible = s.twist === 'dark'
    if (!this.mesh.visible) return
    const l = (this.u.uniforms as { uLights: Float32Array }).uLights
    l.fill(0); s.players.slice(0, MAX).forEach((p, i) => { l[i * 4] = p.x; l[i * 4 + 1] = p.y - 36; l[i * 4 + 2] = 1 })
  }
}
