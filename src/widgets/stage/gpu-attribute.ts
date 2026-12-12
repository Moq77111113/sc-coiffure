import { BufferAttribute, type TypedArray } from 'three'

export function gpuAttribute(array: TypedArray, size: number): BufferAttribute {
  const attribute = new BufferAttribute(array, size)
  return attribute.onUpload(() => {
    attribute.array = attribute.array.slice(0, 0)
  })
}
