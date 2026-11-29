import { frameRate } from './frame-rate'

/** Rate is the share of the gap closed per 60 Hz frame, the prototype's tuning. */
export function approach(from: number, to: number, rate: number, delta: number): number {
  return from + (to - from) * (1 - (1 - rate) ** (delta * frameRate))
}
