import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('ExperienceOpensItsWebGlContextAtIdleAfterFirstPaint', async () => {
  const frames: (() => void)[] = []
  const idles: (() => void)[] = []
  const box = { top: 0, bottom: 800 }
  const section = {
    dataset: {} as Record<string, string>,
    querySelector: () => ({}),
    querySelectorAll: () => [],
    getBoundingClientRect: () => box,
    addEventListener: () => {},
    dispatchEvent: () => true,
  }
  const probes: string[] = []
  const page = {
    documentElement: { toggleAttribute: () => {} },
    querySelector: () => section,
    dispatchEvent: () => true,
    createElement: (tag: string) => {
      probes.push(tag)
      return { getContext: () => null }
    },
  }
  vi.useFakeTimers()
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }), document: page })
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('scrollY', 0)
  vi.stubGlobal('IntersectionObserver', function () {
    return { observe: () => {} }
  })
  vi.stubGlobal('requestAnimationFrame', (frame: () => void) => frames.push(frame))
  vi.stubGlobal('requestIdleCallback', (idle: () => void) => idles.push(idle))
  await import('./experience')
  frames.shift()?.()
  vi.runAllTimers()
  expect(probes).toEqual([])
  idles.shift()?.()
  expect(probes).toEqual(['canvas'])
  expect(section.dataset['stage']).toBe('still')
})
