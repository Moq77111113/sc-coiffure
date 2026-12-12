import { expect, test } from 'vitest'
import { ambiance, ambianceAt } from './ambiance'

const south = 180

test('AmbianceIsDayAtNoon', () => {
  const sun = { elevation: 40, azimuth: south }
  expect(ambiance(sun)).toEqual({ night: 0, golden: 0, sun })
})

test('AmbianceIsGoldenAtSunset', () => {
  expect(ambiance({ elevation: -1, azimuth: 240 }).golden).toBeGreaterThan(0.6)
})

test('AmbianceIsNightBelowSevenDegrees', () => {
  expect(ambiance({ elevation: -8, azimuth: 250 }).night).toBe(1)
})

test('AmbianceAtFollowsTheSunOverLaSeyne', () => {
  expect(ambianceAt(new Date('2026-11-29T11:00:00Z')).night).toBe(0)
  expect(ambianceAt(new Date('2026-11-29T11:00:00Z')).sun.azimuth).toBeCloseTo(173.5, 0)
  expect(ambianceAt(new Date('2026-11-29T22:30:00Z')).night).toBe(1)
})
