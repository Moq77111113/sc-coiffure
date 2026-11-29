import { afterEach, expect, test, vi } from 'vitest'
import { stageSettled } from '~/widgets/stage/stage-settled'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('PortMapOpensItsWebGlContextOnceTheLockSettlesAndScrollRests', async () => {
  const listeners: Record<string, () => void> = {}
  const frames: (() => void)[] = []
  const section: { dataset: Record<string, string>; querySelector: () => object } = { dataset: {}, querySelector: () => ({}) }
  const probes: string[] = []
  const page = {
    querySelector: () => section,
    createElement: (tag: string) => {
      probes.push(tag)
      return { getContext: () => null }
    },
    addEventListener: (name: string, listener: () => void) => {
      listeners[name] = listener
    },
  }
  vi.useFakeTimers()
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }), document: page })
  vi.stubGlobal('requestAnimationFrame', (frame: () => void) => frames.push(frame))
  vi.stubGlobal('IntersectionObserver', function () {
    return { observe: () => {} }
  })
  vi.stubGlobal('requestIdleCallback', (idle: () => void) => idle())
  let scrolled = () => {}
  vi.stubGlobal('addEventListener', (name: string, listener: () => void) => {
    if (name === 'scroll') {
      scrolled = listener
    }
  })
  vi.stubGlobal('removeEventListener', () => {})
  await import('./port-map')
  frames.shift()?.()
  vi.runAllTimers()
  expect(probes).toEqual([])
  listeners[stageSettled]?.()
  vi.advanceTimersByTime(500)
  scrolled()
  vi.advanceTimersByTime(600)
  expect(frames).toHaveLength(0)
  vi.advanceTimersByTime(100)
  expect(frames).toHaveLength(1)
  frames.shift()?.()
  vi.runAllTimers()
  expect(probes).toEqual(['canvas'])
  expect(section.dataset['stage']).toBe('still')
})
