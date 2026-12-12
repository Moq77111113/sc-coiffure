import { expect, test } from 'vitest'
import { cueDive, diveProgress } from './dive'

test('DiveTravelsFromTheSeaToTheSalonInUnderFourSeconds', () => {
  expect(diveProgress(0)).toBe(0)
  expect(diveProgress(1.9)).toBeCloseTo(0.5)
  expect(diveProgress(3.8)).toBe(1)
  expect(diveProgress(9)).toBe(1)
})

test('DiveStartsOnceTheMapIsMostlyInView', () => {
  expect(cueDive('ready', 0.3)).toBe('ready')
  expect(cueDive('ready', 0.6)).toBe('play')
  expect(cueDive('done', 0.9)).toBe('done')
})

test('DiveReplaysOnlyAfterTheMapLeftTheScreen', () => {
  expect(cueDive('done', 0.2)).toBe('done')
  expect(cueDive('done', 0)).toBe('ready')
  expect(cueDive('play', 0)).toBe('ready')
})
