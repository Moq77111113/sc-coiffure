import { expect, test } from 'vitest'
import { canDraw } from './can-draw'

const shown = { hidden: false }
const onScreen = { isIntersecting: true }
const offScreen = { isIntersecting: false }

test('CanDrawWhenLatestEntryIsOnScreen', () => {
  expect(canDraw([offScreen, onScreen], shown)).toBe(true)
})

test('CannotDrawWhenLatestEntryLeftScreen', () => {
  expect(canDraw([onScreen, offScreen], shown)).toBe(false)
})

test('CannotDrawOnHiddenPage', () => {
  expect(canDraw([onScreen], { hidden: true })).toBe(false)
})

test('CannotDrawBeforeAnyEntry', () => {
  expect(canDraw([], shown)).toBe(false)
})
