import { expect, test } from 'vitest'
import { morphAt, retarget, still } from './morph'

test('MorphHoldsItsLookUntilTheStepChanges', () => {
  const morph = still(2, 10)
  expect(morphAt(morph, 10)).toBe(2)
  expect(morphAt(morph, 99)).toBe(2)
  expect(retarget(morph, 2, 12)).toBe(morph)
})

test('MorphTurnsIntoTheNextLookInEightTenthsOfASecond', () => {
  const morph = retarget(still(1, 0), 2, 5)
  expect(morphAt(morph, 5)).toBe(1)
  expect(morphAt(morph, 5.4)).toBeCloseTo(1.5)
  expect(morphAt(morph, 5.8)).toBe(2)
})

test('MorphStartsFromWhereTheLockIsWhenRetargetedMidway', () => {
  const halfway = retarget(still(1, 0), 2, 0)
  const back = retarget(halfway, 1, 0.4)
  expect(morphAt(back, 0.4)).toBeCloseTo(1.5)
  expect(morphAt(back, 1.2)).toBe(1)
})
