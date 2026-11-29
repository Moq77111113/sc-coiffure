import { publicHolidays } from './holidays'
import { slotOn, weekdays, type Weekday } from './hours'

export type { Weekday }

export type OpeningStatus =
  | { kind: 'open'; closesAt: string }
  | { kind: 'closed'; opensAt: string; opensIn: number; opensOn: Weekday }

const daysAhead = 8

const clock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

type Paris = { year: number; month: number; day: number; time: string }

export function openingStatus(at: Date): OpeningStatus {
  const now = parisClock(at)
  for (let opensIn = 0; opensIn < daysAhead; opensIn++) {
    const status = statusOnDay(now, opensIn)
    if (status) {
      return status
    }
  }
  throw new Error('no opening day within a week')
}

function statusOnDay(now: Paris, opensIn: number): OpeningStatus | undefined {
  const day = new Date(Date.UTC(now.year, now.month - 1, now.day + opensIn))
  const opensOn = weekdays[day.getUTCDay()]!
  const slot = slotOn(opensOn)
  if (!slot || isHoliday(day)) {
    return undefined
  }
  if (opensIn > 0 || now.time < slot.opens) {
    return { kind: 'closed', opensAt: slot.opens, opensIn, opensOn }
  }
  if (now.time < slot.closes) {
    return { kind: 'open', closesAt: slot.closes }
  }
  return undefined
}

function isHoliday(day: Date): boolean {
  return publicHolidays(day.getUTCFullYear()).includes(day.toISOString().slice(0, 10))
}

function parisClock(at: Date): Paris {
  const parts = Object.fromEntries(clock.formatToParts(at).map((part) => [part.type, part.value]))
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    time: `${parts.hour}:${parts.minute}`,
  }
}
