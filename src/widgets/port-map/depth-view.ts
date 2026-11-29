import {
  DepthTexture,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  MeshBasicMaterial,
  OrthographicCamera,
  ShaderMaterial,
  WebGLRenderTarget,
  type Material,
  type Scene,
  type WebGLRenderer,
} from 'three'
import type { Point } from './fly-in'

export type DepthView = { camera: OrthographicCamera; target: WebGLRenderTarget; matrix: Matrix4; caster: Material }

/** Layer of the meshes that cast shade: a depth view renders only them. */
export const castLayer = 1

/** Metres a height map stores at full red, above the tallest building. */
export const heightScale = 64

/** Metres from the salon to the camera of a depth view, past the model's edge. */
const distance = 2000

const heightCaster = new ShaderMaterial({
  vertexShader: `
    varying float vHeight;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vHeight = world.y;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: `
    varying float vHeight;
    void main() { gl_FragColor = vec4(vHeight / ${heightScale.toFixed(1)}, 0.0, 0.0, 1.0); }`,
})

/** Depth seen from the sun: the shadow map, compared and filtered by the GPU. */
export function createSunView(reach: number, texels: number): DepthView {
  const depthTexture = new DepthTexture(texels, texels)
  depthTexture.compareFunction = LessEqualCompare
  depthTexture.minFilter = LinearFilter
  depthTexture.magFilter = LinearFilter
  const target = new WebGLRenderTarget(texels, texels, { depthTexture })
  return { camera: viewCamera(reach), target, matrix: new Matrix4(), caster: new MeshBasicMaterial({ colorWrite: false }) }
}

/** Roof heights seen from above, filtered so occlusion fades smoothly. */
export function createHeightView(reach: number, texels: number): DepthView {
  return { camera: viewCamera(reach), target: new WebGLRenderTarget(texels, texels), matrix: new Matrix4(), caster: heightCaster }
}

/** Square of ground the view covers: centre and half side in metres, within the reach it was created with. */
export type Coverage = { centre: Point; reach: number }

export function bakeDepth(view: DepthView, renderer: WebGLRenderer, scene: Scene, toward: Point, coverage: Coverage): void {
  const [x, y, z] = coverage.centre
  const camera = view.camera
  camera.left = -coverage.reach
  camera.right = coverage.reach
  camera.top = coverage.reach
  camera.bottom = -coverage.reach
  camera.updateProjectionMatrix()
  camera.position.set(x + toward[0] * distance, y + toward[1] * distance, z + toward[2] * distance)
  camera.lookAt(x, y, z)
  camera.updateMatrixWorld()
  view.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  scene.overrideMaterial = view.caster
  renderer.setClearColor(0x000000, 1)
  renderer.setRenderTarget(view.target)
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)
  scene.overrideMaterial = null
}

function viewCamera(reach: number): OrthographicCamera {
  const camera = new OrthographicCamera(-reach, reach, reach, -reach, distance - reach * 1.5, distance + reach * 1.5)
  camera.layers.set(castLayer)
  camera.up.set(0, 0, -1)
  return camera
}
