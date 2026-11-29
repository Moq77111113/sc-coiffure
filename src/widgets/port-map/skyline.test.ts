import { expect, test } from 'vitest'
import { buildingTint, skylineHeight } from './skyline'

test('MeasuredHeightsStay', () => {
  expect(skylineHeight(12.8, 0.9)).toBe(12.8)
  expect(skylineHeight(32, 0.1)).toBe(32)
})

test('DefaultHeightSpreadsOverTwoToFourStoreys', () => {
  expect([0.1, 0.5, 0.9].map((tint) => skylineHeight(9, tint))).toEqual([6, 9, 12])
})

test('BuildingTintStaysInRangeAndVaries', () => {
  const tints = Array.from({ length: 200 }, (_, number) => buildingTint(number))
  tints.forEach((tint) => {
    expect(tint).toBeGreaterThanOrEqual(0)
    expect(tint).toBeLessThan(1)
  })
  expect(Math.min(...tints)).toBeLessThan(0.1)
  expect(Math.max(...tints)).toBeGreaterThan(0.9)
  expect(buildingTint(7)).toBe(buildingTint(7))
})
