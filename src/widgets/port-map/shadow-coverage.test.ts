import { expect, test } from 'vitest'
import { flyIn, type Point } from './fly-in'
import { shadowCoverage } from './shadow-coverage'

function covers(coverage: { centre: Point; reach: number }, [x, , z]: Point): boolean {
  return Math.abs(x - coverage.centre[0]) <= coverage.reach && Math.abs(z - coverage.centre[2]) <= coverage.reach
}

test('ShadowsTightenAroundTheSalonAtTheEnd', () => {
  const view = flyIn(1)
  const coverage = shadowCoverage(view)
  expect(coverage.reach).toBeLessThan(220)
  expect(covers(coverage, [0, 0, 0])).toBe(true)
  expect(covers(coverage, [view.position[0], 0, view.position[2]])).toBe(true)
})

test('ShadowsCoverTheWholePathAtTheStart', () => {
  const view = flyIn(0)
  const coverage = shadowCoverage(view)
  expect(coverage.reach).toBeLessThanOrEqual(700)
  expect(covers(coverage, [0, 0, 0])).toBe(true)
  expect(covers(coverage, [view.position[0], 0, view.position[2]])).toBe(true)
})

test('ShadowCoverageStaysOnTheGround', () => {
  for (const progress of [0, 0.3, 0.7, 1]) {
    expect(shadowCoverage(flyIn(progress)).centre[1]).toBe(0)
  }
})
