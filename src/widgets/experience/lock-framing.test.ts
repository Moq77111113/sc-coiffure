import { expect, test } from 'vitest'
import { lockFraming } from './lock-framing'

const fov = 34
const tangent = Math.tan((fov * Math.PI) / 360)

function lockPixels(distance: number, screenHeight: number, units: number): number {
  return (units / (2 * distance * tangent)) * screenHeight
}

test('LockFillsTheZoneAboveThePhoneCaption', () => {
  const phone = { width: 390, height: 844 }
  const framing = lockFraming({ left: 0, top: 96, right: 390, bottom: 590 }, phone, fov)
  expect(lockPixels(framing.distance, phone.height, 4.3)).toBeCloseTo(494 * 0.92, 0)
  expect(framing.offset.x).toBeCloseTo(0)
  expect(framing.offset.y).toBeCloseTo(0.5 - 343 / 844)
})

test('LockMovesRightOfTheDesktopCaption', () => {
  const desktop = { width: 1440, height: 900 }
  const framing = lockFraming({ left: 640, top: 96, right: 1440, bottom: 796 }, desktop, fov)
  expect(framing.offset.x).toBeCloseTo(0.5 - 1040 / 1440)
  expect(lockPixels(framing.distance, desktop.height, 4.3)).toBeCloseTo(700 * 0.92, 0)
})

test('NarrowZoneFramesTheLockByItsWidth', () => {
  const narrow = { width: 320, height: 900 }
  const framing = lockFraming({ left: 0, top: 0, right: 200, bottom: 900 }, narrow, fov)
  expect(lockPixels(framing.distance, narrow.height, 2.6)).toBeCloseTo(200 * 0.92, 0)
})

test('EmptyZoneFramesTheWholeScreen', () => {
  const size = { width: 400, height: 400 }
  const empty = lockFraming({ left: 0, top: 300, right: 400, bottom: 200 }, size, fov)
  expect(empty).toEqual(lockFraming({ left: 0, top: 0, right: 400, bottom: 400 }, size, fov))
})
