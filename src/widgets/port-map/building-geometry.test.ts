import { Vector3, type BufferAttribute, type BufferGeometry } from 'three'
import { expect, test } from 'vitest'
import type { Footprint } from '~/entities/port/port'
import { buildingGeometry } from './building-geometry'
import { buildingTint, skylineHeight } from './skyline'
import shapes from './building-geometry.test.json'

type Triangle = { corners: [Vector3, Vector3, Vector3]; normal: Vector3; area: number }

const footprints: Record<string, Footprint> = Object.fromEntries(
  Object.entries(shapes).map(([name, { ring, height }]) => [name, { ring: ring.map(([x, y]) => [x ?? 0, y ?? 0]), height }]),
)

function triangles(geometry: BufferGeometry): Triangle[] {
  const position = geometry.getAttribute('position')
  const index = [...(geometry.getIndex()?.array ?? [])]
  return Array.from({ length: index.length / 3 }, (_, face) => {
    const corners = [0, 1, 2].map((corner) => new Vector3().fromBufferAttribute(position, index[face * 3 + corner] as number))
    const [a, b, c] = corners as [Vector3, Vector3, Vector3]
    const cross = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a))
    return { corners: [a, b, c], normal: cross.clone().normalize(), area: cross.length() / 2 }
  })
}

function contains(ring: [number, number][], [x, y]: [number, number]): boolean {
  const crossings = ring.filter(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length] as [number, number]
    return ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)
  })
  return crossings.length % 2 === 1
}

function ringArea(ring: [number, number][]): number {
  const twice = ring.reduce((sum, [ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length] as [number, number]
    return sum + ax * by - bx * ay
  }, 0)
  return Math.abs(twice) / 2
}

test.each(Object.keys(footprints))('BuildingWallsFaceOutward %s', (name) => {
  const footprint = footprints[name] as Footprint
  const walls = triangles(buildingGeometry([footprint])).filter(({ normal }) => Math.abs(normal.y) < 0.01)
  expect(walls).toHaveLength(footprint.ring.length * 2)
  for (const { corners, normal } of walls) {
    const middle = corners.reduce((sum, corner) => sum.add(corner), new Vector3()).divideScalar(3)
    const outside = middle.addScaledVector(normal, 0.5)
    expect(contains(footprint.ring, [outside.x, -outside.z])).toBe(false)
  }
})

test.each(Object.keys(footprints))('BuildingRoofsCoverFootprintFacingUp %s', (name) => {
  const footprint = footprints[name] as Footprint
  const roofs = triangles(buildingGeometry([footprint])).filter(({ normal }) => Math.abs(normal.y) > 0.99)
  roofs.forEach(({ normal, corners }) => {
    expect(normal.y).toBeCloseTo(1)
    corners.forEach((corner) => expect(corner.y).toBe(skylineHeight(footprint.height, buildingTint(0))))
  })
  expect(roofs.reduce((sum, { area }) => sum + area, 0)).toBeCloseTo(ringArea(footprint.ring))
})

test('BuildingsMergeIntoOneGeometry', () => {
  const all = Object.values(footprints)
  const geometry = buildingGeometry(all)
  const corners = all.reduce((sum, { ring }) => sum + ring.length, 0)
  expect(geometry.getAttribute('position').count).toBe(corners * 5)
  expect(geometry.getAttribute('normal').count).toBe(corners * 5)
  expect(geometry.getAttribute('aTint').count).toBe(corners * 5)
})

test('EachBuildingKeepsOneTint', () => {
  const all = Object.values(footprints)
  const tints = [...(buildingGeometry(all).getAttribute('aTint').array as Float32Array)]
  let start = 0
  all.forEach(({ ring }, number) => {
    const own = tints.slice(start, start + ring.length * 5)
    own.forEach((tint) => expect(tint).toBeCloseTo(buildingTint(number)))
    start += ring.length * 5
  })
})

test('BuildingBoundsSurviveUpload', () => {
  const geometry = buildingGeometry(Object.values(footprints))
  const attributes = ['position', 'normal', 'aAlong', 'aTint'].map((name) => geometry.getAttribute(name) as BufferAttribute)
  for (const attribute of [...attributes, geometry.getIndex()]) {
    attribute?.onUploadCallback()
  }
  expect(geometry.getAttribute('position').array).toHaveLength(0)
  expect(geometry.boundingSphere?.radius).toBeGreaterThan(0)
})
