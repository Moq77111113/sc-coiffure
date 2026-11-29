export type Point = [number, number, number]

export type View = { position: Point; target: Point }

type Keyframe = { metresOut: number; metresUp: number; degreesFromNorth: number }

const bay: Keyframe = { metresOut: 900, metresUp: 450, degreesFromNorth: 35 }
const salon: Keyframe = { metresOut: 35, metresUp: 60, degreesFromNorth: 15 }

/** three.js axes: x east, y up, z south. */
export function flyIn(progress: number): View {
  const share = ease(Math.min(1, Math.max(0, progress)))
  const out = mix(bay.metresOut, salon.metresOut, share)
  const bearing = (mix(bay.degreesFromNorth, salon.degreesFromNorth, share) * Math.PI) / 180
  return {
    position: [out * Math.sin(bearing), mix(bay.metresUp, salon.metresUp, share), -out * Math.cos(bearing)],
    target: [0, 0, 0],
  }
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function ease(share: number): number {
  return share * share * (3 - 2 * share)
}
