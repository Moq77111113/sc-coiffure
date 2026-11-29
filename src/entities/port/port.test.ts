import { expect, test } from 'vitest'
import { port, type Footprint } from './port'

type Ring = Footprint['ring']

type Edge = [[number, number], [number, number]]

function edges(ring: Ring): Edge[] {
  return ring.map((start, i) => [start, ring[(i + 1) % ring.length] ?? start])
}

function edgeDistance(ring: Ring): number {
  return Math.min(
    ...edges(ring).map(([[ax, ay], [bx, by]]) => {
      const dx = bx - ax
      const dy = by - ay
      const along = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(ax + along * dx, ay + along * dy)
    }),
  )
}

function contains(ring: Ring, [x, y]: [number, number]): boolean {
  const crossings = edges(ring).filter(([[ax, ay], [bx, by]]) => ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax))
  return crossings.length % 2 === 1
}

function inWater(point: [number, number]): boolean {
  return port().water.some((ring) => contains(ring, point))
}

test('PortHasBuildings', () => {
  expect(port().footprints.length).toBeGreaterThan(100)
})

test('SalonSitsAtOrigin', () => {
  const distances = port().footprints.map(({ ring }) => edgeDistance(ring))
  expect(Math.min(...distances)).toBeLessThan(25)
})

test('HeightsAreBetweenThreeAndEightyMetres', () => {
  for (const { height } of port().footprints) {
    expect(height).toBeGreaterThanOrEqual(3)
    expect(height).toBeLessThanOrEqual(80)
  }
})

test('FootprintsStayInsideBounds', () => {
  const { footprints, bounds } = port()
  for (const { ring } of footprints) {
    const [x, y] = ring.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0])
    expect(Math.abs(x / ring.length)).toBeLessThanOrEqual(bounds.size)
    expect(Math.abs(y / ring.length)).toBeLessThanOrEqual(bounds.size)
  }
})

test('WaterLiesNorthOfTheSalon', () => {
  expect(inWater([0, 500])).toBe(true)
  expect(inWater([0, 0])).toBe(false)
})
