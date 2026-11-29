import { Mesh, ShaderMaterial, Shape, ShapeGeometry, Vector2 } from 'three'
import { caustic } from '~/widgets/stage/caustic'
import { shading, type PortLight } from './port-light'
import { surfaceEdge, surfaceVertex } from './surface'

/** Metres the sea sits above the ground plane, enough for the depth buffer at 1 km. */
const seaLevel = 0.3

export function createSea(water: [number, number][][], size: number, light: PortLight): Mesh {
  const shapes = water.map((ring) => new Shape(ring.map(([x, y]) => new Vector2(x, y))))
  const geometry = new ShapeGeometry(shapes).rotateX(-Math.PI / 2).translate(0, seaLevel, 0)
  const fragmentShader = `
    ${shading}
    ${caustic}
    ${surfaceEdge(size)}
    varying vec3 vWorld, vNormal;
    void main() {
      vec3 sea = vec3(0.29, 0.55, 0.58);
      float ripple = caustic(vWorld.xz / 38.0, uTime * 0.3);
      vec3 day = (sea + vec3(0.9, 1.0, 0.96) * ripple * 0.2) * sunTint();
      vec3 night = vec3(0.035, 0.06, 0.075) + sea * ripple * 0.07;
      gl_FragColor = vec4(mix(day, night, uDark), edge(vWorld));
    }`
  const mesh = new Mesh(geometry, new ShaderMaterial({ transparent: true, uniforms: { ...light }, vertexShader: surfaceVertex, fragmentShader }))
  mesh.renderOrder = 1
  return mesh
}
