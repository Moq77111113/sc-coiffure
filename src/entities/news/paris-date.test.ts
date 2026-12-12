import { expect, test } from 'vitest'
import { parisDate, secondsToMidnight } from './paris-date'

test('ParisDateFollowsParisNotUtc', () => {
  expect(parisDate(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01')
  expect(parisDate(new Date('2026-07-01T21:59:00Z'))).toBe('2026-07-01')
})

test('SecondsToMidnightCountsToParisMidnight', () => {
  expect(secondsToMidnight(new Date('2026-12-12T22:59:00Z'))).toBe(60)
  expect(secondsToMidnight(new Date('2026-07-01T21:59:30Z'))).toBe(30)
})
