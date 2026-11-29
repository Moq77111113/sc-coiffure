import { Mesh, ShaderMaterial } from 'three'
import type { Footprint } from '~/entities/port/port'
import { buildingGeometry } from './building-geometry'
import { shading, type PortLight } from './port-light'
import { surfaceEdge } from './surface'

const vertexShader = `
  attribute float aAlong;
  varying vec3 vWorld, vNormal;
  varying float vAlong;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vAlong = aAlong;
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

export function createBuildings(footprints: Footprint[], size: number, light: PortLight): Mesh {
  const fragmentShader = `
    ${shading}
    ${windows}
    ${surfaceEdge(size)}
    varying vec3 vWorld, vNormal;
    varying float vAlong;
    void main() {
      vec3 sand = vec3(0.894, 0.839, 0.765);
      float wall = 1.0 - step(0.5, abs(vNormal.y));
      vec3 color = lit(sand * mix(1.08, 1.0, wall), vNormal);
      color += vec3(1.0, 0.84, 0.62) * windows(vAlong, vWorld, vNormal) * wall * uDark * 0.4;
      gl_FragColor = vec4(color, edge(vWorld));
    }`
  const material = new ShaderMaterial({ transparent: true, uniforms: { ...light }, vertexShader, fragmentShader })
  const mesh = new Mesh(buildingGeometry(footprints), material)
  mesh.renderOrder = 2
  return mesh
}
