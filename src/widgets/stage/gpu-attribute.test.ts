import { expect, test } from 'vitest'
import { gpuAttribute } from './gpu-attribute'

test('GpuAttributeDropsItsArrayOnUploadAndKeepsItsCount', () => {
  const attribute = gpuAttribute(new Uint32Array([0, 1, 2, 3, 4, 5]), 3)
  attribute.onUploadCallback()
  expect(attribute.array).toEqual(new Uint32Array(0))
  expect(attribute.count).toBe(2)
})
