import { expect, test } from 'vitest'
import { forcedMoment } from './forced-moment'

const now = new Date('2026-11-29T10:00:00Z')

test('ForcedMomentReadsParisTime', () => {
  expect(forcedMoment('?heure=20:30', now).toISOString()).toBe('2026-11-29T19:30:00.000Z')
})

test('ForcedMomentFollowsSummerOffset', () => {
  expect(forcedMoment('?heure=20:30', new Date('2026-06-21T10:00:00Z')).toISOString()).toBe('2026-06-21T18:30:00.000Z')
})

test('ForcedMomentKeepsParisDayNearMidnight', () => {
  expect(forcedMoment('?heure=00:30', new Date('2026-11-29T23:30:00Z')).toISOString()).toBe('2026-11-29T23:30:00.000Z')
})

test('ForcedMomentIsNowWithoutValidHour', () => {
  expect(forcedMoment('', now)).toEqual(now)
  expect(forcedMoment('?heure=soir', now)).toEqual(now)
  expect(forcedMoment('?heure=25:00', now)).toEqual(now)
})

test('ForcedMomentUsesTheOffsetOfTheForcedHour', () => {
  expect(forcedMoment('?heure=20:30', new Date('2027-03-28T00:30:00Z')).toISOString()).toBe('2027-03-28T18:30:00.000Z')
  expect(forcedMoment('?heure=20:30', new Date('2026-10-25T00:30:00Z')).toISOString()).toBe('2026-10-25T19:30:00.000Z')
})
