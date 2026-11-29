import { expect, test } from 'vitest'
import { strandCount } from './strand-count'

test('FinePointerGets3200Strands', () => expect(strandCount('fine', 8)).toBe(3200))

test('CoarsePointerGets2000Strands', () => expect(strandCount('coarse', 8)).toBe(2000))

test('FourCoresOrFewerHalveStrands', () => {
  expect(strandCount('fine', 4)).toBe(1600)
  expect(strandCount('coarse', 2)).toBe(1000)
})

test('FiveCoresKeepAllStrands', () => expect(strandCount('coarse', 5)).toBe(2000))
