import { expect, test } from 'vitest'
import { growth } from './growth'

test('LockStartsWithoutLength', () => expect(growth(0)).toBe(0))

test('LockGrowsFasterAtFirst', () => expect(growth(0.3)).toBeGreaterThan(0.5))

test('LockReachesFullLengthAfterEntrance', () => {
  expect(growth(1.2)).toBe(1)
  expect(growth(30)).toBe(1)
})
