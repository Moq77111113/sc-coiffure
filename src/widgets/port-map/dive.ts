/** What the map is cued to do: wait over the sea, travel to the salon, or hold on the salon with the card shown. */
export type Cue = 'ready' | 'play' | 'done'

/** Seconds the camera takes from the sea to the salon. */
const diveLength = 3.8

/** Share of the map in view that starts the dive. */
const mostly = 0.6

export function diveProgress(elapsed: number): number {
  return Math.min(1, Math.max(0, elapsed / diveLength))
}

export function cueDive(cue: Cue, inView: number): Cue {
  if (inView <= 0) {
    return 'ready'
  }
  if (cue === 'ready' && inView >= mostly) {
    return 'play'
  }
  return cue
}
