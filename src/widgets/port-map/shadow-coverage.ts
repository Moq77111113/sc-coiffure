import type { Coverage } from './depth-view'
import type { View } from './fly-in'

/** Metres: the widest square the shadow map may cover, and the narrowest. */
export const widestShadow = 700
const narrowestShadow = 120

/** The ground between the camera's foot and its target, plus a margin for the frame's sides. */
export function shadowCoverage(view: View): Coverage {
  const [px, , pz] = view.position
  const [tx, , tz] = view.target
  const span = Math.hypot(tx - px, tz - pz)
  return {
    centre: [(px + tx) / 2, 0, (pz + tz) / 2],
    reach: Math.min(widestShadow, Math.max(narrowestShadow, span * 0.6 + 60)),
  }
}
