import { expect, test } from 'vitest'
import { longDate } from './long-date'

test('LongDateReadsInFrenchParisTime', () => {
  expect(longDate('2026-01-10')).toBe('10 janvier 2026')
  expect(longDate('2026-12-31')).toBe('31 décembre 2026')
})
