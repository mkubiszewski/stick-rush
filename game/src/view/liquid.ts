import { Geometry, GlProgram, Mesh, Shader, UniformGroup } from 'pixi.js'

const vertex = `#version 300 es
in vec2 aPosition; out vec2 vAt;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
uniform vec4 uBox;
void main(){ vec2 p = uBox.xy + aPosition * uBox.zw; vAt = p; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(p, 1.0)).xy, 0.0, 1.0); }`
const fragment = `#version 300 es
precision highp float; precision highp int;
in vec2 vAt; out vec4 color;
uniform vec4 uBox; uniform float uTime;
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1.0, vec2(127.1, 311.7)))) * 43758.5);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main(){
  float wave = sin(vAt.x * 0.032 + uTime * 1.3) * 3.0 + sin(vAt.x * 0.071 - uTime * 1.9) * 1.8;
  float d = vAt.y - uBox.y - 8.0 - wave;
  if (d < 0.0) discard;
  // Inked, flat bands like the rest of the artwork: skin, crust plates drifting over the melt, depth.
  float flow = n1(vec2(vAt.x * 0.022 + uTime * 0.12, d * 0.05 - uTime * 0.08)) * 0.65 + n1(vec2(vAt.x * 0.06 - uTime * 0.2, d * 0.11)) * 0.35;
  vec3 deep = vec3(0.45, 0.07, 0.10), melt = vec3(0.96, 0.33, 0.10), hot = vec3(1.0, 0.78, 0.30);
  vec3 c = mix(melt, deep, smoothstep(6.0, 70.0, d));
  c = mix(c, hot, smoothstep(0.60, 0.64, flow) * (1.0 - smoothstep(20.0, 90.0, d)));
  c = mix(c, vec3(0.16, 0.05, 0.12), smoothstep(0.40, 0.36, flow) * 0.75);
  c = mix(vec3(1.0, 0.94, 0.62), c, smoothstep(3.0, 6.5, d));
  color = vec4(c, 1.0);
}`
/** Molten metal. One quad; the surface is drawn by the shader, so it costs nothing on the processor. */
export class Liquid {
  readonly mesh: Mesh<Geometry, Shader>
  private readonly u: UniformGroup
  constructor(x: number, y: number, w: number, h: number) {
    this.u = new UniformGroup({ uBox: { value: new Float32Array([x, y - 10, w, h + 10]), type: 'vec4<f32>' }, uTime: { value: 0, type: 'f32' } })
    this.mesh = new Mesh({
      geometry: new Geometry({ attributes: { aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: 'float32x2' } }, indexBuffer: new Uint16Array([0, 1, 2, 0, 2, 3]) }),
      shader: new Shader({ glProgram: GlProgram.from({ vertex, fragment, name: 'liquid' }), resources: { liquid: this.u } }),
    })
  }
  update(time: number, y?: number): void {
    const q = this.u.uniforms as { uBox: Float32Array; uTime: number }
    q.uTime = time; if (y !== undefined) q.uBox[1] = y - 10
  }
}
