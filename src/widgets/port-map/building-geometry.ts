import { BufferGeometry, ShapeUtils, Vector2 } from 'three'
import type { Footprint } from '~/entities/port/port'
import { gpuAttribute } from '~/widgets/stage/gpu-attribute'
import { buildingTint, skylineHeight } from './skyline'

type Ring = Footprint['ring']

type Buffers = { position: number[]; normal: number[]; along: number[]; tint: number[]; index: number[] }

/** Metres added to the wall distance per building, so each facade lights its own windows. */
const facadeSeed = 97.3

export function buildingGeometry(footprints: Footprint[]): BufferGeometry {
  const buffers: Buffers = { position: [], normal: [], along: [], tint: [], index: [] }
  footprints.forEach(({ ring, height }, number) => {
    const outline = counterClockwise(ring)
    const tint = buildingTint(number)
    const first = buffers.position.length / 3
    addWalls(buffers, outline, skylineHeight(height, tint), number * facadeSeed)
    addRoof(buffers, outline, skylineHeight(height, tint))
    buffers.tint.push(...Array<number>(buffers.position.length / 3 - first).fill(tint))
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', gpuAttribute(new Float32Array(buffers.position), 3))
  geometry.setAttribute('normal', gpuAttribute(new Float32Array(buffers.normal), 3))
  geometry.setAttribute('aAlong', gpuAttribute(new Float32Array(buffers.along), 1))
  geometry.setAttribute('aTint', gpuAttribute(new Float32Array(buffers.tint), 1))
  geometry.setIndex(gpuAttribute(new Uint32Array(buffers.index), 1))
  geometry.computeBoundingSphere()
  return geometry
}

function addWalls(buffers: Buffers, ring: Ring, height: number, seed: number): void {
  let along = seed
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length] as [number, number]
    const length = Math.hypot(bx - ax, by - ay)
    const normal = [(by - ay) / length, 0, (bx - ax) / length]
    const first = buffers.position.length / 3
    buffers.position.push(ax, 0, -ay, bx, 0, -by, bx, height, -by, ax, height, -ay)
    buffers.normal.push(...normal, ...normal, ...normal, ...normal)
    buffers.along.push(along, along + length, along + length, along)
    buffers.index.push(first, first + 1, first + 2, first, first + 2, first + 3)
    along += length
  })
}

function addRoof(buffers: Buffers, ring: Ring, height: number): void {
  const first = buffers.position.length / 3
  ring.forEach(([x, y]) => {
    buffers.position.push(x, height, -y)
    buffers.normal.push(0, 1, 0)
    buffers.along.push(0)
  })
  const faces = ShapeUtils.triangulateShape(
    ring.map(([x, y]) => new Vector2(x, y)),
    [],
  )
  for (const face of faces) {
    const [a, b, c] = upward(ring, face as [number, number, number])
    buffers.index.push(first + a, first + b, first + c)
  }
}

function upward(ring: Ring, [a, b, c]: [number, number, number]): [number, number, number] {
  if (signedArea([ring[a], ring[b], ring[c]] as Ring) < 0) {
    return [a, c, b]
  }
  return [a, b, c]
}

function counterClockwise(ring: Ring): Ring {
  if (signedArea(ring) < 0) {
    return [...ring].reverse()
  }
  return ring
}

function signedArea(ring: Ring): number {
  const twice = ring.reduce((sum, [ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length] as [number, number]
    return sum + ax * by - bx * ay
  }, 0)
  return twice / 2
}
