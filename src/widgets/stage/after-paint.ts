/** Milliseconds an idle wait lasts at most, so a busy page still gets its stage. */
const idleDeadline = 2000

export function afterPaint(start: () => void): void {
  requestAnimationFrame(() => setTimeout(() => whenIdle(start)))
}

function whenIdle(start: () => void): void {
  if (typeof requestIdleCallback !== 'function') {
    start()
    return
  }
  requestIdleCallback(() => start(), { timeout: idleDeadline })
}
