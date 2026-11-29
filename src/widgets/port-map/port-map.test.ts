import { afterEach, expect, test, vi } from 'vitest'

type Near = (entries: { isIntersecting: boolean }[]) => void

afterEach(() => vi.unstubAllGlobals())

test('PortMapProbesWebGlOnlyNearViewport', async () => {
  const probes: string[] = []
  let near: Near = () => {}
  const page = {
    querySelector: () => ({ querySelector: () => ({}) }),
    createElement: (tag: string) => {
      probes.push(tag)
      return { getContext: () => null }
    },
  }
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }), document: page })
  vi.stubGlobal('IntersectionObserver', function (callback: Near) {
    near = callback
    return { observe: () => {}, disconnect: () => {} }
  })
  await import('./port-map')
  expect(probes).toEqual([])
  near([{ isIntersecting: true }])
  expect(probes).toEqual(['canvas'])
})
