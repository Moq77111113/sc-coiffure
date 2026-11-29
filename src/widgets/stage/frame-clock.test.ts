import { expect, test } from 'vitest'
import { tick } from './frame-clock'

test('TickFollowsFrameTime', () => {
  const clock = tick({ last: 1000, time: 2, delta: 0 }, 1016)
  expect(clock.delta).toBeCloseTo(0.016)
  expect(clock.time).toBeCloseTo(2.016)
  expect(clock.last).toBe(1016)
})

test('TickCapsDeltaAfterHiddenTab', () => {
  const clock = tick({ last: 1000, time: 2, delta: 0 }, 1000 + 5 * 60_000)
  expect(clock.delta).toBe(0.05)
  expect(clock.time).toBeCloseTo(2.05)
})
