export type Span = { top: number; bottom: number }

/** Pixels: the frame inset above the experience, and a snap's rounding. */
const tolerance = 16
const aligned = 2

/** Snapping holds only while the experience covers the whole screen, so the rest of the page scrolls freely. */
export function insideSteps(experience: Span, screen: number): boolean {
  return experience.top <= tolerance && experience.bottom > screen + tolerance
}

/** A gesture steps when it starts inside, or heads back up from the last step where snapping has just let go. */
export function stepsAhead(experience: Span, screen: number, direction: 1 | -1): boolean {
  if (insideSteps(experience, screen)) {
    return true
  }
  return direction < 0 && Math.abs(experience.bottom - screen) <= tolerance
}

export function restingIndex(tops: number[]): number {
  return tops.findIndex((top) => Math.abs(top) <= aligned)
}

/** The stop a swipe heads to: the next one past where it started, the same one at either end. */
export function neighbour(stops: number[], from: number, direction: 1 | -1): number {
  const ahead = stops.filter((stop) => (stop - from) * direction > aligned)
  return ahead.sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0] ?? from
}
