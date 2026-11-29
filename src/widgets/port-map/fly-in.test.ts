import { expect, test } from 'vitest'
import { flyIn } from './fly-in'

const steps = Array.from({ length: 11 }, (_, index) => index / 10)

function pitch(progress: number): number {
  const [x, y, z] = flyIn(progress).position
  return Math.atan2(y, Math.hypot(x, z))
}

test('FlyInStartsAboveTheBay', () => {
  const [x, y, z] = flyIn(0).position
  expect(y).toBeGreaterThanOrEqual(400)
  expect(Math.hypot(x, z)).toBeCloseTo(900)
  expect(x).toBeGreaterThan(0)
  expect(z).toBeLessThan(0)
})

test('FlyInEndsAboveTheSalon', () => {
  const { position, target } = flyIn(1)
  const [x, y, z] = position
  target.forEach((axis) => expect(axis).toBeCloseTo(0))
  expect(y).toBeCloseTo(60)
  expect(Math.hypot(x, z)).toBeCloseTo(35)
})

test('FlyInSteepensTowardTheSalon', () => {
  const pitches = steps.map(pitch)
  pitches.slice(1).forEach((angle, index) => expect(angle).toBeGreaterThan(pitches[index] as number))
  expect((pitch(1) * 180) / Math.PI).toBeGreaterThan(55)
})

test('FlyInIsMonotonicInHeight', () => {
  const heights = steps.map((progress) => flyIn(progress).position[1])
  heights.slice(1).forEach((height, index) => expect(height).toBeLessThan(heights[index] as number))
})

test('FlyInHoldsBeyondTheEnds', () => {
  expect(flyIn(-0.5)).toEqual(flyIn(0))
  expect(flyIn(1.5)).toEqual(flyIn(1))
})
