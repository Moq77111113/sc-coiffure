export type Point = [number, number, number]

export type View = { position: Point; target: Point }

type Keyframe = { degreesFromNorth: number; metresOut: number; metresUp: number; lookUp: number }

/** Low over the outer harbour north of the salon, the basin and the waterfront ahead. */
const sea: Keyframe = { degreesFromNorth: 2, metresOut: 450, metresUp: 60, lookUp: 12 }

/** Close on the salon, the pin framed large. */
const salon: Keyframe = { degreesFromNorth: -8, metresOut: 28, metresUp: 22, lookUp: 2 }

/** Travelling along the basin, distance and height shrinking by a constant ratio. three.js axes: x east, y up, z south. */
export function flyIn(progress: number): View {
  const share = ease(Math.min(1, Math.max(0, progress)))
  const bearing = (mix(sea.degreesFromNorth, salon.degreesFromNorth, share) * Math.PI) / 180
  const out = glide(sea.metresOut, salon.metresOut, share)
  return {
    position: [out * Math.sin(bearing), glide(sea.metresUp, salon.metresUp, share), -out * Math.cos(bearing)],
    target: [0, mix(sea.lookUp, salon.lookUp, share), 0],
  }
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function glide(from: number, to: number, share: number): number {
  return from * (to / from) ** share
}

/** Smootherstep: a slow start, a glide, a gentle settle. */
function ease(share: number): number {
  return share * share * share * (share * (share * 6 - 15) + 10)
}
