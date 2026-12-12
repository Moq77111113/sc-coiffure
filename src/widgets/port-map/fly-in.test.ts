import { expect, test } from 'vitest'
import { port } from '~/entities/port/port'
import { flyIn, type View } from './fly-in'
import { buildingTint, skylineHeight } from './skyline'

const steps = Array.from({ length: 201 }, (_, index) => index / 200)
const { footprints, water } = port()

/** Metres the camera keeps above any roof it passes over. */
const clearance = 6

function inside(ring: [number, number][], x: number, y: number): boolean {
  const crossings = ring.filter(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length] as [number, number]
    return ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)
  })
  return crossings.length % 2 === 1
}

function ground(view: View): [number, number] {
  return [view.position[0], -view.position[2]]
}

function out(view: View): number {
  return Math.hypot(view.position[0] - view.target[0], view.position[2] - view.target[2])
}

function pitch(view: View): number {
  return (Math.atan2(view.position[1] - view.target[1], out(view)) * 180) / Math.PI
}

test('FlyInStartsLowOverTheHarbourWater', () => {
  const start = flyIn(0)
  const [x, y] = ground(start)
  expect(water.some((ring) => inside(ring, x, y))).toBe(true)
  expect(start.position[1]).toBeGreaterThanOrEqual(40)
  expect(start.position[1]).toBeLessThanOrEqual(70)
  expect(Math.hypot(x, y)).toBeGreaterThan(300)
  expect(y).toBeGreaterThan(0)
})

test('FlyInEndsCloseOnTheSalon', () => {
  const end = flyIn(1)
  expect(Math.hypot(end.target[0], end.target[2])).toBeCloseTo(0)
  expect(end.target[1]).toBeLessThanOrEqual(4)
  expect(out(end)).toBeGreaterThanOrEqual(20)
  expect(out(end)).toBeLessThanOrEqual(30)
  expect(end.position[1]).toBeGreaterThanOrEqual(15)
  expect(end.position[1]).toBeLessThanOrEqual(25)
  expect(pitch(end)).toBeGreaterThanOrEqual(30)
  expect(pitch(end)).toBeLessThanOrEqual(45)
})

test('FlyInApproachesAndDescendsSteadily', () => {
  const views = steps.map(flyIn)
  views.slice(1).forEach((view, index) => {
    const before = views[index] as View
    expect(Math.hypot(...ground(view))).toBeLessThan(Math.hypot(...ground(before)))
    expect(view.position[1]).toBeLessThan(before.position[1])
  })
})

test('FlyInClearsEveryRoofItPassesOver', () => {
  for (const view of steps.map(flyIn)) {
    const [x, y] = ground(view)
    footprints.forEach(({ ring, height }, number) => {
      if (inside(ring, x, y)) {
        expect(view.position[1]).toBeGreaterThan(skylineHeight(height, buildingTint(number)) + clearance)
      }
    })
  }
})

test('FlyInHoldsBeyondTheEnds', () => {
  expect(flyIn(-0.5)).toEqual(flyIn(0))
  expect(flyIn(1.5)).toEqual(flyIn(1))
})
