import { expect, test } from 'vitest'
import { longDate } from './long-date'

test('LongDateReadsInFrenchParisTime', () => {
  expect(longDate('2026-01-10T09:00:00+00:00')).toBe('10 janvier 2026')
  expect(longDate('2026-12-31T23:30:00+00:00')).toBe('1 janvier 2027')
})
