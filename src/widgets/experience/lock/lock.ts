import { BufferGeometry, DataTexture, FloatType, Group, Mesh, RGBAFormat } from 'three'
import type { Blend } from '~/entities/look/look'
import { gpuAttribute } from '~/widgets/stage/gpu-attribute'
import { centreFrames } from './centre-frames'
import { lockMaterial, lockUniforms, type LockUniforms } from './lock-material'
import { strandCount, type Pointer } from './strand-count'
import { strandAttributes } from './strands'

export type Lock = { pivot: Group; uniforms: LockUniforms; frames: Float32Array; texture: DataTexture }

export type Pose = { time: number; velocity: number; rim: number; grow: number }

const segments = 64
const widths: Record<Pointer, number> = { coarse: 0.0042, fine: 0.0036 }

export function createLock(pointer: Pointer, cores: number): Lock {
  const frames = new Float32Array((segments + 1) * 3 * 4)
  const texture = new DataTexture(frames, segments + 1, 3, RGBAFormat, FloatType)
  texture.needsUpdate = true
  const uniforms = lockUniforms(texture, segments, widths[pointer])
  const mesh = new Mesh(strandGeometry(strandCount(pointer, cores)), lockMaterial(uniforms))
  mesh.frustumCulled = false
  const pivot = new Group()
  pivot.add(mesh)
  return { pivot, uniforms, frames, texture }
}

export function poseLock(lock: Lock, blend: Blend, pose: Pose): void {
  const uniforms = lock.uniforms
  uniforms.uRoot.value.set(...blend.hair.root)
  uniforms.uTip.value.set(...blend.hair.tip)
  uniforms.uBalayage.value = blend.hair.balayage
  uniforms.uSpread.value = blend.shape.spread
  uniforms.uFrizz.value = blend.shape.frizz
  uniforms.uCut.value = blend.shape.cut
  uniforms.uGloss.value = blend.gloss
  uniforms.uTime.value = pose.time
  uniforms.uVel.value = pose.velocity
  uniforms.uRimStrength.value = pose.rim
  uniforms.uGrow.value = pose.grow
  centreFrames(blend.shape, segments, pose.time, lock.frames)
  lock.texture.needsUpdate = true
}

function strandGeometry(count: number): BufferGeometry {
  const strands = strandAttributes(count, segments, Math.random)
  const geometry = new BufferGeometry()
  geometry.setAttribute('aAlong', gpuAttribute(strands.along, 1))
  geometry.setAttribute('aSide', gpuAttribute(strands.side, 1))
  geometry.setAttribute('aStrand', gpuAttribute(strands.strand, 4))
  geometry.setAttribute('aExtra', gpuAttribute(strands.extra, 3))
  geometry.setIndex(gpuAttribute(strands.index, 1))
  return geometry
}
