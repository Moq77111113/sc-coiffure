import { expect, test } from 'vitest'
import { sunDirection } from './sun-direction'

test('NoonSunShinesFromTheSouth', () => {
  const [x, y, z] = sunDirection({ elevation: 30, azimuth: 180 })
  expect(x).toBeCloseTo(0)
  expect(y).toBeCloseTo(0.5)
  expect(z).toBeCloseTo(Math.cos(Math.PI / 6))
})

test('EveningSunShinesFromTheWestLow', () => {
  const [x, y, z] = sunDirection({ elevation: 5, azimuth: 270 })
  expect(x).toBeLessThan(-0.99)
  expect(y).toBeCloseTo(Math.sin((5 * Math.PI) / 180))
  expect(z).toBeCloseTo(0)
})
