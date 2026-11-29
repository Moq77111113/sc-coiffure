export type Point = [number, number, number]

export type View = { position: Point; target: Point }

type Keyframe = { distance: number; height: number; bearing: number }

/** Metres from the salon, bearing in degrees from north; three.js axes: x east, y up, z south. */
const bay: Keyframe = { distance: 900, height: 450, bearing: 35 }
const salon: Keyframe = { distance: 120, height: 60, bearing: 15 }

export function flyIn(progress: number): View {
  const share = ease(Math.min(1, Math.max(0, progress)))
  const distance = mix(bay.distance, salon.distance, share)
  const bearing = (mix(bay.bearing, salon.bearing, share) * Math.PI) / 180
  return {
    position: [distance * Math.sin(bearing), mix(bay.height, salon.height, share), -distance * Math.cos(bearing)],
    target: [0, 0, 0],
  }
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function ease(share: number): number {
  return share * share * (3 - 2 * share)
}
