import { expect, test } from 'vitest'
import { looks, type Look } from '~/entities/look/look'
import { centreFrames } from './centre-frames'

const segments = 64
const rows = segments + 1
const [coupe, couleur] = looks() as [Look, Look]

function frames(shape: Look['shape'], time: number): Float32Array {
  const out = new Float32Array(rows * 3 * 4)
  centreFrames(shape, segments, time, out)
  return out
}

function texel(out: Float32Array, row: number, step: number): [number, number, number] {
  const at = (row * rows + step) * 4
  return [out[at] as number, out[at + 1] as number, out[at + 2] as number]
}

function length(vector: [number, number, number]): number {
  return Math.hypot(...vector)
}

function dot(a: [number, number, number], b: [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

test('CentreFramesAreUnitAndOrthogonal', () => {
  for (const shape of [coupe.shape, couleur.shape]) {
    const out = frames(shape, 1.3)
    for (let step = 0; step < rows; step++) {
      const normal = texel(out, 1, step)
      const binormal = texel(out, 2, step)
      expect(length(normal)).toBeCloseTo(1, 5)
      expect(length(binormal)).toBeCloseTo(1, 5)
      expect(dot(normal, binormal)).toBeCloseTo(0, 5)
    }
  }
})

test('CentreFramesSpanTheLockLength', () => {
  const shape = { ...coupe.shape, turns: 0 }
  const out = frames(shape, 0)
  expect(texel(out, 0, 0)[1]).toBeCloseTo(shape.length / 2, 5)
  expect(texel(out, 0, segments)[1]).toBeCloseTo(-shape.length / 2, 5)
})

test('CentreFramesWindByTheTurns', () => {
  const shape = { ...couleur.shape, wave: 0 }
  const [x, , z] = texel(frames(shape, 0), 0, segments / 2)
  const angle = 0.5 * shape.turns * Math.PI * 2
  const radius = shape.radius * 0.85
  expect(x).toBeCloseTo(Math.cos(angle) * radius, 5)
  expect(z).toBeCloseTo(Math.sin(angle) * radius, 5)
})
