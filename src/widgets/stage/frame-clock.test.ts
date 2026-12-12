import { expect, test } from 'vitest'
import { restart, tick } from './frame-clock'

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

test('RestartKeepsTimeAndGivesZeroDelta', () => {
  const clock = restart({ last: 1000, time: 2, delta: 0.016 }, 1000 + 5 * 60_000)
  expect(clock).toEqual({ last: 1000 + 5 * 60_000, time: 2, delta: 0 })
})
