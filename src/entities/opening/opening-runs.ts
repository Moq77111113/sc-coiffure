import { slotOn, weekFromMonday, type Slot, type Weekday } from './hours'

export type OpeningRun = { days: Weekday[]; opens: string; closes: string }

export function openingRuns(): OpeningRun[] {
  const runs: OpeningRun[] = []
  for (const weekday of weekFromMonday) {
    const slot = slotOn(weekday)
    if (!slot) {
      continue
    }
    const previous = runs[runs.length - 1]
    if (previous && continues(previous, slot, weekday)) {
      previous.days.push(weekday)
    } else {
      runs.push({ days: [weekday], ...slot })
    }
  }
  return runs
}

function continues(run: OpeningRun, slot: Slot, weekday: Weekday): boolean {
  const last = run.days[run.days.length - 1]
  return (
    run.opens === slot.opens &&
    run.closes === slot.closes &&
    last !== undefined &&
    weekFromMonday.indexOf(weekday) === weekFromMonday.indexOf(last) + 1
  )
}
