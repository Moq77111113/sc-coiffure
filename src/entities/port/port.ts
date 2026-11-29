import buildings from './buildings.json'

export type Footprint = { ring: [number, number][]; height: number }

export type Port = {
  footprints: Footprint[]
  water: [number, number][][]
  bounds: { size: number }
}

export function port(): Port {
  return buildings as Port
}
