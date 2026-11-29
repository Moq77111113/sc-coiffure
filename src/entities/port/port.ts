import data from './buildings.json'

export type Footprint = { ring: [number, number][]; height: number }

export type Port = {
  footprints: Footprint[]
  coast: [number, number][][]
  bounds: { size: number }
}

export function port(): Port {
  return data as Port
}
