const hold = 0.25

export function stepPosition(articleTops: number[], viewportMiddle: number): number {
  const last = articleTops.length - 1
  if (last <= 0) {
    return 0
  }
  const raw = rawPosition(articleTops, viewportMiddle)
  const step = Math.floor(raw)
  if (step >= last) {
    return last
  }
  return step + ease(clamp((raw - step - hold) / (1 - 2 * hold)))
}

function rawPosition(articleTops: number[], viewportMiddle: number): number {
  const last = articleTops.length - 1
  const before = articleTops.filter((top) => top <= viewportMiddle).length - 1
  const step = Math.min(last - 1, Math.max(0, before))
  const from = articleTops[step] as number
  const to = articleTops[step + 1] as number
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
