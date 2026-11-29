/** Look steps over time: from one step to the next, eased, whatever the scroll does meanwhile. */
export type Morph = { from: number; to: number; start: number }

/** Seconds a look takes to turn into the next one. */
const duration = 0.8

export function still(step: number, time: number): Morph {
  return { from: step, to: step, start: time }
}

export function retarget(morph: Morph, to: number, time: number): Morph {
  if (to === morph.to) {
    return morph
  }
  return { from: morphAt(morph, time), to, start: time }
}

export function morphAt(morph: Morph, time: number): number {
  const share = Math.min(1, Math.max(0, (time - morph.start) / duration))
  return morph.from + (morph.to - morph.from) * share * share * (3 - 2 * share)
}
