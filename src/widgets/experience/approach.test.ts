import { expect, test } from 'vitest'
import { approach } from './approach'

const frame = 1 / 60

test('ApproachMovesByRateInOneFrame', () => expect(approach(0, 1, 0.06, frame)).toBeCloseTo(0.06))

test('ApproachIgnoresFrameRate', () =>
  expect(approach(approach(0, 1, 0.06, frame / 2), 1, 0.06, frame / 2)).toBeCloseTo(approach(0, 1, 0.06, frame)))

test('ApproachStaysWithoutTime', () => expect(approach(0.3, 1, 0.06, 0)).toBe(0.3))
