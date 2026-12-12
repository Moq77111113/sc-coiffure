import { expect, test } from 'vitest'
import { strandAttributes } from './strands'

function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

test('StrandAttributesSizeFollowsCounts', () => {
  const strands = strandAttributes(10, 64, seeded(7))
  expect(strands.side.length).toBe(10 * 65 * 2)
  expect(strands.along.length).toBe(10 * 65 * 2)
  expect(strands.strand.length).toBe(10 * 65 * 2 * 4)
  expect(strands.extra.length).toBe(10 * 65 * 2 * 3)
  expect(strands.index.length).toBe(10 * 64 * 6)
})

test('StrandOffsetsStayInsideLock', () => {
  const strands = strandAttributes(500, 8, seeded(11))
  for (let vertex = 0; vertex < strands.side.length; vertex++) {
    expect(Math.abs(strands.strand[vertex * 4] as number)).toBeLessThanOrEqual(1.5)
    expect(Math.abs(strands.strand[vertex * 4 + 1] as number)).toBeLessThanOrEqual(1.5)
  }
})

test('StrandIndexStaysInsideVertices', () => {
  const strands = strandAttributes(10, 64, seeded(3))
  expect(Math.max(...strands.index)).toBe(strands.side.length - 1)
})

test('StrandRunsFromRootToTip', () => {
  const strands = strandAttributes(2, 4, seeded(5))
  expect([...strands.along.slice(0, 10)]).toEqual([0, 0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75, 1, 1])
  expect([...strands.side.slice(0, 4)]).toEqual([-1, 1, -1, 1])
})
