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

test('AmbianceAtFollowsForcedHour', () => {
  const now = new Date('2026-11-29T10:00:00Z')
  expect(ambianceAt('?heure=12:00', now).night).toBe(0)
  expect(ambianceAt('?heure=23:30', now).night).toBe(1)
})

test('AmbianceAtFollowsNowWithoutHour', () => {
  expect(ambianceAt('', new Date('2026-11-29T23:00:00Z')).night).toBe(1)
})
