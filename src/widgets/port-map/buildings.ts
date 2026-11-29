import { Mesh, ShaderMaterial } from 'three'
import type { Footprint } from '~/entities/port/port'
import { buildingGeometry } from './building-geometry'
import { castLayer } from './depth-view'
import type { PortLight } from './port-light'
import { surfaceEdge } from './surface'

const vertexShader = `
  attribute float aAlong, aTint;
  varying vec3 vWorld, vNormal;
  varying float vAlong, vTint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vAlong = aAlong;
    vTint = aTint;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`

/** GLSL: one window per 3.2 m bay and 3 m floor, three in ten lit, filling its bay toward 700 m, none edge-on. */
const windows = `
  float chance(vec2 cell) {
    vec3 q = fract(mod(cell, 1024.0).xyx * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float windows(float along, vec3 world, vec3 normal) {
    vec2 grid = vec2(along / 3.2, (world.y - 0.6) / 3.0);
    float far = smoothstep(200.0, 700.0, distance(cameraPosition, world));
    vec2 margin = mix(vec2(0.35, 0.3), vec2(0.12), far);
    vec2 pane = step(margin, fract(grid)) * step(fract(grid), 1.0 - margin);
    float on = step(0.7, chance(floor(grid)));
    float facing = smoothstep(0.15, 0.45, abs(dot(normal, normalize(cameraPosition - world))));
    return pane.x * pane.y * on * facing;
  }`

/** GLSL: Provence colours, tiled roofs over limewashed walls, each building its own shade. */
const palette = `
  vec3 roof(float tint) {
    return mix(vec3(0.72, 0.33, 0.2), vec3(0.84, 0.5, 0.33), tint);
  }
  vec3 wall(float tint) {
    vec3 cream = vec3(0.96, 0.9, 0.79);
    vec3 ochre = vec3(0.95, 0.8, 0.6);
    vec3 rose = vec3(0.95, 0.83, 0.76);
    return mix(mix(cream, ochre, smoothstep(0.55, 0.85, tint)), rose, smoothstep(0.1, 0.0, tint) * 0.8);
  }`

export function createBuildings(footprints: Footprint[], size: number, light: PortLight, shading: string): Mesh {
  const fragmentShader = `
    ${shading}
    ${windows}
    ${palette}
    ${surfaceEdge(size)}
    varying vec3 vWorld, vNormal;
    varying float vAlong, vTint;
    void main() {
      float isWall = 1.0 - step(0.5, abs(vNormal.y));
      vec3 base = mix(roof(vTint), wall(vTint), isWall);
      float sky = mix(openSky(vWorld), mix(0.5, 1.0, smoothstep(0.0, 7.0, vWorld.y)), isWall);
      vec3 color = lit(base, vNormal, vWorld, sky);
      color += vec3(1.0, 0.84, 0.62) * windows(vAlong, vWorld, vNormal) * isWall * uDark * 0.4;
      gl_FragColor = vec4(color, edge(vWorld));
    }`
  const material = new ShaderMaterial({ transparent: true, uniforms: { ...light }, vertexShader, fragmentShader })
  const mesh = new Mesh(buildingGeometry(footprints), material)
  mesh.renderOrder = 2
  mesh.layers.enable(castLayer)
  return mesh
}
