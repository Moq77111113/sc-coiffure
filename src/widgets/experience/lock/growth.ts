/** Seconds the lock takes to grow from root to tip when it enters. */
const entrance = 1.2

export function growth(time: number): number {
  const share = Math.min(1, Math.max(0, time / entrance))
  return 1 - (1 - share) ** 3
}
