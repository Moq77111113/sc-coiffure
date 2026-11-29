export type Pointer = 'coarse' | 'fine'

const strands: Record<Pointer, number> = { coarse: 2000, fine: 3200 }
const fewCores = 4

export function strandCount(pointer: Pointer, cores: number): number {
  if (cores <= fewCores) {
    return strands[pointer] / 2
  }
  return strands[pointer]
}
