import { expect, test } from 'vitest'
import { salon } from '~/entities/salon/salon'
import { sunElevation } from './sun-elevation'

const seyne = salon().geo

test('NoonSunIsHighAtMidsummer', () => {
  expect(sunElevation(new Date('2026-06-21T11:30:00Z'), seyne)).toBeCloseTo(70.3, 0)
})

test('SunIsBelowHorizonAtMidnight', () => {
  expect(sunElevation(new Date('2026-11-29T23:00:00Z'), seyne)).toBeLessThan(-30)
})
