import { expect, test } from 'vitest'
import { canAnimate, type Environment } from './can-animate'

function environment(reduced: boolean, webgl2: boolean): Environment {
  return {
    matchMedia: (query) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }),
    document: { createElement: () => ({ getContext: () => (webgl2 ? {} : null) }) },
  }
}

test('MotionAndWebGl2Animate', () => {
  expect(canAnimate(environment(false, true))).toBe(true)
})

test('ReducedMotionUsesStills', () => {
  expect(canAnimate(environment(true, true))).toBe(false)
})

test('NoWebGl2UsesStills', () => {
  expect(canAnimate(environment(false, false))).toBe(false)
})
