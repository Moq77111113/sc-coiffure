import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three'
import { caustic } from './caustic'

export type Sky = { mesh: Mesh; uniforms: ReturnType<typeof skyUniforms> }

export type Light = { tone: [number, number, number]; golden: number; dark: number; time: number }

/** Screen shares from the top left, where the sky glows behind the subject. */
export type Glow = { x: number; y: number }

const sunset = new Vector3(1.0, 0.62, 0.38)
const sunsetShare = 0.8

const vertexShader = `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`

const fragmentShader = `
  uniform float uTime, uDark;
  uniform vec3 uTone;
  uniform vec2 uRes, uGlow;
  ${caustic}
  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 p = uv * vec2(uRes.x / uRes.y, 1.0);
    float ripple = caustic(p * 2.2, uTime * 0.3);
    float glow = max(0.0, 1.0 - length((uv - uGlow) * vec2(1.0, 0.8)) * 1.5);
    vec3 day = uTone * mix(0.86, 1.06, uv.y) + vec3(1.0, 0.96, 0.88) * ripple * 0.22 * smoothstep(-0.1, 1.0, uv.y) + 0.1 * glow;
    vec3 night = vec3(0.075, 0.05, 0.05) + uTone * 0.42 * pow(glow, 1.4) + uTone * ripple * 0.035 * glow;
    night += (fract(sin(dot(uv * 900.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
    gl_FragColor = vec4(mix(day, night, uDark), 1.0);
  }`

export function createSky(): Sky {
  const uniforms = skyUniforms()
  const material = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader, fragmentShader })
  const mesh = new Mesh(new PlaneGeometry(2, 2), material)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, uniforms }
}

export function fitSky(sky: Sky, width: number, height: number, glow: Glow): void {
  sky.uniforms.uRes.value.set(width, height)
  sky.uniforms.uGlow.value.set(glow.x, 1 - glow.y)
}

export function paintSky(sky: Sky, light: Light): void {
  sky.uniforms.uTone.value.set(...light.tone).lerp(sunset, light.golden * sunsetShare)
  sky.uniforms.uDark.value = light.dark
  sky.uniforms.uTime.value = light.time
}

function skyUniforms() {
  return {
    uTime: { value: 0 },
    uDark: { value: 0 },
    uTone: { value: new Vector3(0.87, 0.83, 0.77) },
    uRes: { value: new Vector2(1, 1) },
    uGlow: { value: new Vector2(0.5, 0.52) },
  }
}
