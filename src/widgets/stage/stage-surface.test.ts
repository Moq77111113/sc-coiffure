import { expect, test } from 'vitest'
import { stageSurface, type Environment } from './stage-surface'

function environment(reduced: boolean, getContext: () => unknown): Environment & { made: number } {
  const page = {
    made: 0,
    matchMedia: (query: string) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }),
    document: {
      createElement: () => {
        page.made++
        return { getContext }
      },
    },
  }
  return page as unknown as Environment & { made: number }
}

const webgl2 = (): unknown => ({ isContextLost: () => false })

test('MotionAndWebGl2GiveTheStageItsContext', () => {
  expect(stageSurface(environment(false, webgl2)).kind).toBe('gpu')
})

test('ReducedMotionUsesStillsWithoutAContext', () => {
  const page = environment(true, webgl2)
  expect(stageSurface(page).kind).toBe('still')
  expect(page.made).toBe(0)
})

test('NoWebGl2UsesStills', () => {
  expect(stageSurface(environment(false, () => null)).kind).toBe('still')
})

test('ThrowingContextUsesStills', () => {
  const throwing = (): unknown => {
    throw new Error('blocked')
  }
  expect(stageSurface(environment(false, throwing)).kind).toBe('still')
})
