import { salon } from '~/entities/salon/salon'
import { forcedMoment } from './forced-moment'
import { sunElevation } from './sun-elevation'

export type Ambiance = { night: number; golden: number }

export function ambiance(elevation: number): Ambiance {
  return {
    night: smooth(4, -7, elevation),
    golden: smooth(-4, 1, elevation) * smooth(14, 3, elevation),
  }
}

export function ambianceAt(search: string, now: Date): Ambiance {
  return ambiance(sunElevation(forcedMoment(search, now), salon().geo))
}

function smooth(from: number, to: number, x: number): number {
  const step = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return step * step * (3 - 2 * step)
}
