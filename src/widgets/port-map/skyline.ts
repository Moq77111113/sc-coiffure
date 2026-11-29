/** Metres the OSM extract gives a building without a height tag. */
const unknownHeight = 9
const storey = 3

/** Unknown heights spread over two to four storeys, the old town's range. */
export function skylineHeight(height: number, tint: number): number {
  if (height !== unknownHeight) {
    return height
  }
  return storey * storeys(tint)
}

export function buildingTint(number: number): number {
  const wave = Math.sin(number * 12.9898 + 78.233) * 43758.5453
  return wave - Math.floor(wave)
}

function storeys(tint: number): number {
  if (tint < 0.25) {
    return 2
  }
  if (tint < 0.75) {
    return 3
  }
  return 4
}
