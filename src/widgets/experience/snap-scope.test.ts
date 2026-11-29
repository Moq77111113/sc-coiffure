import { expect, test } from 'vitest'
import { insideSteps, neighbour, restingIndex, stepsAhead } from './snap-scope'

const screen = 844

test('StepsSnapWhileTheExperienceFillsTheScreen', () => {
  expect(insideSteps({ top: 8, bottom: 8000 }, screen)).toBe(true)
  expect(insideSteps({ top: -3000, bottom: 5000 }, screen)).toBe(true)
})

test('PageScrollsFreelyAboveAndBelowTheExperience', () => {
  expect(insideSteps({ top: 300, bottom: 8000 }, screen)).toBe(false)
  expect(insideSteps({ top: -7000, bottom: screen }, screen)).toBe(false)
  expect(insideSteps({ top: -7400, bottom: 400 }, screen)).toBe(false)
})

test('RestingIndexIsTheTargetAlignedWithTheTop', () => {
  expect(restingIndex([-844, 0.6, 844])).toBe(1)
  expect(restingIndex([-120, 724])).toBe(-1)
})

test('NeighbourIsTheNextStopInTheSwipeDirection', () => {
  const stops = [8, 852, 1696, 2540]
  expect(neighbour(stops, 852, 1)).toBe(1696)
  expect(neighbour(stops, 852, -1)).toBe(8)
  expect(neighbour(stops, 1000, -1)).toBe(852)
  expect(neighbour(stops, 2540, 1)).toBe(2540)
  expect(neighbour(stops, 8, -1)).toBe(8)
})

test('LastStepLetsTheNextSwipeLeaveAndTheOneBackReturn', () => {
  const last = { top: -5064, bottom: screen }
  expect(stepsAhead(last, screen, -1)).toBe(true)
  expect(stepsAhead(last, screen, 1)).toBe(false)
  expect(stepsAhead({ top: -6000, bottom: 300 }, screen, -1)).toBe(false)
  expect(stepsAhead({ top: -3000, bottom: 5000 }, screen, 1)).toBe(true)
})
