import { expect, test } from 'vitest'
import { canAnimate, type Environment } from './can-animate'

function environment(reduced: boolean, getContext: () => unknown): Environment {
  return {
    matchMedia: (query) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }),
    document: { createElement: () => ({ getContext }) },
  } as Environment
}

const webgl2 = (): unknown => ({ getExtension: () => null })

test('MotionAndWebGl2Animate', () => {
  expect(canAnimate(environment(false, webgl2))).toBe(true)
})

test('ReducedMotionUsesStills', () => {
  expect(canAnimate(environment(true, webgl2))).toBe(false)
})

test('NoWebGl2UsesStills', () => {
  expect(canAnimate(environment(false, () => null))).toBe(false)
})

test('ThrowingContextUsesStills', () => {
  const throwing = (): unknown => {
    throw new Error('blocked')
  }
  expect(canAnimate(environment(false, throwing))).toBe(false)
})

test('ProbeContextIsReleased', () => {
  let lost = 0
  const probe = (): unknown => ({ getExtension: () => ({ loseContext: () => lost++ }) })
  canAnimate(environment(false, probe))
  expect(lost).toBe(1)
})
