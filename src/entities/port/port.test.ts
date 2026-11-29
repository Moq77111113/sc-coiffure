import { expect, test } from 'vitest'
import { port, type Footprint } from './port'

function centroid(ring: Footprint['ring']): [number, number] {
  const sum = ring.reduce((total, [x, y]) => [total[0] + x, total[1] + y], [0, 0])
  return [sum[0] / ring.length, sum[1] / ring.length]
}

test('PortHasBuildings', () => {
  expect(port().footprints.length).toBeGreaterThan(100)
})

test('SalonSitsAtOrigin', () => {
  const distances = port().footprints.map(({ ring }) => Math.hypot(...centroid(ring)))
  expect(Math.min(...distances)).toBeLessThan(25)
})

test('HeightsAreBetweenThreeAndEightyMetres', () => {
  for (const { height } of port().footprints) {
    expect(height).toBeGreaterThanOrEqual(3)
    expect(height).toBeLessThanOrEqual(80)
  }
})

test('CoastIsPresent', () => {
  expect(port().coast.length).toBeGreaterThan(0)
})
