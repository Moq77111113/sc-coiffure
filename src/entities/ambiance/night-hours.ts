import { ambianceAt, isDark } from './ambiance'

export type Theme = 'night' | 'day'

/** Per UTC day of the year: the minute the day theme starts and the minute night returns. */
export type NightHours = [number, number][]

const leapYearDays = 366
const noon = 720
const dayMinutes = 1440

export function nightHours(year: number): NightHours {
  return Array.from({ length: leapYearDays }, (_, day) => [
    firstMinute(year, day, 0, noon, (at) => !isDark(ambianceAt(at))),
    firstMinute(year, day, noon, dayMinutes, (at) => isDark(ambianceAt(at))),
  ])
}

/** Self-contained: the page inlines its source in a blocking head script. */
export function themeAt(hours: NightHours, at: Date): Theme {
  const day = Math.floor((at.getTime() - Date.UTC(at.getUTCFullYear(), 0, 1)) / 86_400_000)
  const minute = at.getUTCHours() * 60 + at.getUTCMinutes()
  const [morning, evening] = hours[Math.min(day, hours.length - 1)] ?? [0, 0]
  if (minute < morning || minute >= evening) {
    return 'night'
  }
  return 'day'
}

function firstMinute(year: number, day: number, from: number, to: number, reached: (at: Date) => boolean): number {
  let low = from
  let high = to
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2)
    if (reached(new Date(Date.UTC(year, 0, 1 + day, 0, middle)))) {
      high = middle
      continue
    }
    low = middle
  }
  return high
}
