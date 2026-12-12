import type { Sun } from '~/entities/ambiance/sun-position'
import type { Point } from './fly-in'

const radians = Math.PI / 180

/** Unit vector toward the sun, three.js axes: x east, y up, z south. */
export function sunDirection(sun: Sun): Point {
  const elevation = sun.elevation * radians
  const azimuth = sun.azimuth * radians
  return [Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation)]
}
