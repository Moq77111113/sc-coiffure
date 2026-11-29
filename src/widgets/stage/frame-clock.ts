export type Clock = { last: number; time: number; delta: number }

/** Seconds, bounds the first step after a hidden tab or an off-screen pause. */
const deltaCap = 0.05

export function tick(clock: Clock, now: number): Clock {
  const delta = Math.min(deltaCap, (now - clock.last) / 1000)
  return { last: now, time: clock.time + delta, delta }
}

export function restart(clock: Clock, now: number): Clock {
  return { last: now, time: clock.time, delta: 0 }
}
