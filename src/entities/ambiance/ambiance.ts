import { salon } from '~/entities/salon/salon'
import { sunPosition, type Sun } from './sun-position'

export type Ambiance = { night: number; golden: number; sun: Sun }

export function ambiance(sun: Sun): Ambiance {
  return {
    night: smooth(4, -7, sun.elevation),
    golden: smooth(-4, 1, sun.elevation) * smooth(14, 3, sun.elevation),
    sun,
  }
}

/** The page turns to its night palette once night passes halfway. */
export function isDark(ambiance: Ambiance): boolean {
  return ambiance.night > 0.5
}

export function ambianceAt(moment: Date): Ambiance {
  return ambiance(sunPosition(moment, salon().geo))
}

function smooth(from: number, to: number, x: number): number {
  const step = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return step * step * (3 - 2 * step)
}
