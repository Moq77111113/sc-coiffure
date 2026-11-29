import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { PortLight } from './port-light'
import { surfaceEdge, surfaceVertex } from './surface'

export function createGround(size: number, light: PortLight, shading: string): Mesh {
  const geometry = new PlaneGeometry(size * 2, size * 2).rotateX(-Math.PI / 2)
  const fragmentShader = `
    ${shading}
    ${surfaceEdge(size)}
    varying vec3 vWorld, vNormal;
    void main() {
      vec3 street = vec3(0.6, 0.57, 0.53);
      gl_FragColor = vec4(lit(street, vNormal, vWorld, openSky(vWorld)), edge(vWorld));
    }`
  const mesh = new Mesh(geometry, new ShaderMaterial({ transparent: true, uniforms: { ...light }, vertexShader: surfaceVertex, fragmentShader }))
  mesh.renderOrder = 0
  return mesh
}
