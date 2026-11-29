import { expect, test } from 'vitest'
import { salon } from '~/entities/salon/salon'
import { sunElevation } from './sun-elevation'

const seyne = salon().geo

test('NoonSunIsHighAtMidsummer', () => {
  expect(sunElevation(new Date('2026-06-21T11:30:00Z'), seyne)).toBeCloseTo(70.3, 0)
})

test('SunIsBelowHorizonAtMidnight', () => {
  expect(sunElevation(new Date('2026-11-29T23:00:00Z'), seyne)).toBeLessThan(-30)
})

test('SunElevationIsContinuousAcrossUtcMidnight', () => {
  const before = sunElevation(new Date('2026-09-22T23:59:00Z'), seyne)
  const after = sunElevation(new Date('2026-09-23T00:00:00Z'), seyne)
  expect(Math.abs(after - before)).toBeLessThan(0.1)
})
