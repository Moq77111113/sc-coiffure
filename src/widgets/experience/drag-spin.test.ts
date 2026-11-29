import { expect, test } from 'vitest'
import { push, turn } from './drag-spin'

const frame = 1 / 60

test('HorizontalDragPushesSpin', () => expect(push({ x: 0, y: 0 }, { x: 100, y: 10 })).toBeCloseTo(0.15))

test('LeftwardDragPushesBack', () => expect(push({ x: 100, y: 0 }, { x: 0, y: 0 })).toBeCloseTo(-0.15))

test('SteepDragLeavesSpin', () => expect(push({ x: 0, y: 0 }, { x: 30, y: 20 })).toBe(0))

test('SpinLosesTenthOfSpeedPerFrame', () => {
  const spin = turn({ angle: 0, speed: 0.1 }, frame)
  expect(spin.speed).toBeCloseTo(0.09)
  expect(spin.angle).toBeCloseTo(0.09)
})
