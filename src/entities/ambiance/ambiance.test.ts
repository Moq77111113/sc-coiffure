import { expect, test } from 'vitest'
import { ambiance, ambianceAt } from './ambiance'

test('AmbianceIsDayAtNoon', () => {
  expect(ambiance(40)).toEqual({ night: 0, golden: 0 })
})

test('AmbianceIsGoldenAtSunset', () => {
  expect(ambiance(-1).golden).toBeGreaterThan(0.6)
})

test('AmbianceIsNightBelowSevenDegrees', () => {
  expect(ambiance(-8).night).toBe(1)
})

test('AmbianceAtFollowsTheSunOverLaSeyne', () => {
  expect(ambianceAt(new Date('2026-11-29T11:00:00Z')).night).toBe(0)
  expect(ambianceAt(new Date('2026-11-29T22:30:00Z')).night).toBe(1)
})
