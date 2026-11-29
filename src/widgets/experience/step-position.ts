const hold = 0.25

export function stepPosition(articleCentres: number[], viewportMiddle: number): number {
  const last = articleCentres.length - 1
  if (last <= 0) {
    return 0
  }
  const raw = rawPosition(articleCentres, viewportMiddle)
  const step = Math.floor(raw)
  if (step >= last) {
    return last
  }
  return step + ease(clamp((raw - step - hold) / (1 - 2 * hold)))
}

function rawPosition(articleCentres: number[], viewportMiddle: number): number {
  const last = articleCentres.length - 1
  const before = articleCentres.filter((centre) => centre <= viewportMiddle).length - 1
  const step = Math.min(last - 1, Math.max(0, before))
  const from = articleCentres[step] as number
  const to = articleCentres[step + 1] as number
  if (to === from) {
    return step
  }
  return Math.min(last, Math.max(0, step + (viewportMiddle - from) / (to - from)))
}

function ease(share: number): number {
  return share * share * (3 - 2 * share)
}

function clamp(share: number): number {
  return Math.min(1, Math.max(0, share))
}
