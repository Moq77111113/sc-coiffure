import { expect, test } from 'vitest'
import { salon } from '~/entities/salon/salon'
import { sunPosition } from './sun-position'

const seyne = salon().geo

test('NoonSunIsHighAtMidsummer', () => {
  expect(sunPosition(new Date('2026-06-21T11:30:00Z'), seyne).elevation).toBeCloseTo(70.3, 0)
})

test('SunIsBelowHorizonAtMidnight', () => {
  expect(sunPosition(new Date('2026-11-29T23:00:00Z'), seyne).elevation).toBeLessThan(-30)
})

test('SunElevationIsContinuousAcrossUtcMidnight', () => {
  const before = sunPosition(new Date('2026-09-22T23:59:00Z'), seyne).elevation
  const after = sunPosition(new Date('2026-09-23T00:00:00Z'), seyne).elevation
  expect(Math.abs(after - before)).toBeLessThan(0.1)
})

test('SunStandsSouthAtSolarNoon', () => {
  expect(sunPosition(new Date('2026-11-29T11:25:00Z'), seyne).azimuth).toBeCloseTo(180, 0)
})

test('SunSetsSouthWestInWinter', () => {
  const sunset = sunPosition(new Date('2026-11-29T16:00:00Z'), seyne)
  expect(sunset.elevation).toBeLessThan(2)
  expect(sunset.azimuth).toBeGreaterThan(232)
  expect(sunset.azimuth).toBeLessThan(242)
})

test('SunRisesEastInSummer', () => {
  const sunrise = sunPosition(new Date('2026-06-21T04:10:00Z'), seyne)
  expect(sunrise.azimuth).toBeGreaterThan(50)
  expect(sunrise.azimuth).toBeLessThan(65)
})
