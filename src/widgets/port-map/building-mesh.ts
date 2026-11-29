import { Mesh, ShaderMaterial } from 'three'
import type { Footprint } from '~/entities/port/port'
import { buildingGeometry } from './buildings'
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

/** GLSL: one window per 3.2 m bay and 3 m floor, three in ten lit, a warm haze beyond 150 m. */
const windows = `
  float windows(float along, vec3 world) {
    vec2 grid = vec2(along / 3.2, (world.y - 0.6) / 3.0);
    vec2 cell = floor(grid);
    vec2 pane = step(vec2(0.35, 0.35), fract(grid)) * step(fract(grid), vec2(0.65, 0.7));
    float on = step(0.7, fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453));
    float far = smoothstep(150.0, 450.0, distance(cameraPosition, world));
    return mix(pane.x * pane.y * on, 0.08, far);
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
      color += vec3(1.0, 0.76, 0.42) * windows(vAlong, vWorld) * wall * uDark * 0.7;
      gl_FragColor = vec4(color, edge(vWorld));
    }`
  const material = new ShaderMaterial({ transparent: true, uniforms: { ...light }, vertexShader, fragmentShader })
  const mesh = new Mesh(buildingGeometry(footprints), material)
  mesh.renderOrder = 2
  return mesh
}
