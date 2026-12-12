import type { Box } from '~/widgets/stage/clear-zone'

export type Size = { width: number; height: number }

export type Framing = { distance: number; offset: { x: number; y: number } }

/** World units the longest look spans, float and tilt included. */
const lockSize = { width: 2.6, height: 4.3 }

/** Share of the clear zone the lock fills. */
const fill = 0.92

export function lockFraming(zone: Box, size: Size, fov: number): Framing {
  const width = zone.right - zone.left
  const height = zone.bottom - zone.top
  if (width <= 0 || height <= 0) {
    return lockFraming({ left: 0, top: 0, right: size.width, bottom: size.height }, size, fov)
  }
  const visible = Math.max(lockSize.height / height, lockSize.width / width) * (size.height / fill)
  return {
    distance: visible / (2 * Math.tan((fov * Math.PI) / 360)),
    offset: { x: 0.5 - (zone.left + zone.right) / (2 * size.width), y: 0.5 - (zone.top + zone.bottom) / (2 * size.height) },
  }
}
