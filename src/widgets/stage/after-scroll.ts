import { afterPaint } from './after-paint'

/** Milliseconds without a scroll event before heavy work may start, longer than a fling's tail. */
const rest = 700

export function afterScroll(start: () => void): void {
  let timer = setTimeout(done, rest)
  function done(): void {
    removeEventListener('scroll', wait)
    afterPaint(start)
  }
  function wait(): void {
    clearTimeout(timer)
    timer = setTimeout(done, rest)
  }
  addEventListener('scroll', wait, { passive: true })
}
