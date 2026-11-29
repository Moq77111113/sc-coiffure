export type StrandAttributes = {
  side: Float32Array
  along: Float32Array
  strand: Float32Array
  extra: Float32Array
  index: Uint32Array
}

const clumps = 34
const goldenAngle = 2.39996
const clumpSpread = 0.16
const flyawayShare = 0.025

export function strandAttributes(count: number, segments: number, random: () => number): StrandAttributes {
  const vertices = count * (segments + 1) * 2
  const attributes: StrandAttributes = {
    side: new Float32Array(vertices),
    along: new Float32Array(vertices),
    strand: new Float32Array(vertices * 4),
    extra: new Float32Array(vertices * 3),
    index: new Uint32Array(count * segments * 6),
  }
  for (let hair = 0; hair < count; hair++) {
    writeStrand(attributes, hair, segments, random)
    writeIndex(attributes.index, hair, segments)
  }
  return attributes
}

function writeStrand(attributes: StrandAttributes, hair: number, segments: number, random: () => number): void {
  const [x, y] = clumpCentre(hair % clumps)
  const strand = [x + gauss(random) * clumpSpread, y + gauss(random) * clumpSpread, random() * 6.28, random()]
  const extra = [0.78 + random() * 0.22, Number(random() < flyawayShare), (hair % clumps) / clumps]
  const first = hair * (segments + 1) * 2
  for (let step = 0; step <= segments; step++) {
    for (const [offset, side] of [[0, -1], [1, 1]] as const) {
      const vertex = first + step * 2 + offset
      attributes.along[vertex] = step / segments
      attributes.side[vertex] = side
      attributes.strand.set(strand, vertex * 4)
      attributes.extra.set(extra, vertex * 3)
    }
  }
}

function writeIndex(index: Uint32Array, hair: number, segments: number): void {
  for (let step = 0; step < segments; step++) {
    const corner = (hair * (segments + 1) + step) * 2
    index.set([corner, corner + 1, corner + 2, corner + 1, corner + 3, corner + 2], (hair * segments + step) * 6)
  }
}

function clumpCentre(clump: number): [number, number] {
  const angle = clump * goldenAngle
  const distance = Math.sqrt((clump + 0.5) / clumps)
  return [Math.cos(angle) * distance, Math.sin(angle) * distance]
}

function gauss(random: () => number): number {
  return (random() + random() + random() - 1.5) / 1.5
}
